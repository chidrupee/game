/**
 * The dresser.
 *
 * Assets will come from several places — CC0 museum scans, Poly Haven props,
 * low-poly bundles, things modelled later — and they will look like a jumble
 * for exactly one reason: their own materials. So nothing in this game ever
 * renders an imported material. Every mesh is stripped on load and re-dressed
 * in the material of the room it is standing in.
 *
 * That is also, exactly, the leak mechanic. A leaked object is one dressed in
 * a room it is not standing in — `dress(flask, 'desert')` while the flask sits
 * in the hall. Same function, no special case, which is why a leak is
 * guaranteed to read as foreign rather than merely as a different prop.
 */

import {
  BackSide,
  Color,
  DataTexture,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  type Material,
  type Object3D,
  RedFormat,
  SkinnedMesh,
  Texture,
} from 'three';
import type { RoomId } from '@/game/mystery';

/* ------------------------------------------------------------- toon ramps */

const rampCache = new Map<number, DataTexture>();

/** An n-step luminance ramp. Nearest filtering is what makes the bands hard. */
export function toonRamp(steps: number): DataTexture {
  const cached = rampCache.get(steps);
  if (cached) return cached;

  const data = new Uint8Array(steps);
  for (let i = 0; i < steps; i += 1) {
    data[i] = Math.round((i / (steps - 1)) * 255);
  }
  const tex = new DataTexture(data, steps, 1, RedFormat);
  tex.minFilter = NearestFilter;
  tex.magFilter = NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  rampCache.set(steps, tex);
  return tex;
}

/* ------------------------------------------------------------- room looks */

export interface RoomLook {
  /** How many shading bands. Fewer reads as flatter and more graphic. */
  readonly steps: number;
  /** Unlit. The corridor is a drawing, so it takes no light at all. */
  readonly flat: boolean;
  /** Outline thickness in world units, or 0 for none. */
  readonly outline: number;
  readonly outlineColor: number;
  /** Everything in the room is tinted toward this, which is what unifies it. */
  readonly tint: number;
  /** 0 keeps the asset's own colour, 1 replaces it entirely with the tint. */
  readonly tintStrength: number;
}

export const ROOM_LOOKS: Readonly<Record<RoomId, RoomLook>> = {
  soiree: { steps: 4, flat: false, outline: 0.0, outlineColor: 0x1a1310, tint: 0xffe9b0, tintStrength: 0.12 },
  hall: { steps: 3, flat: false, outline: 0.022, outlineColor: 0x0a0806, tint: 0x8e8a7a, tintStrength: 0.45 },
  desert: { steps: 3, flat: false, outline: 0.02, outlineColor: 0x241703, tint: 0xe8c98a, tintStrength: 0.5 },
  corridor: { steps: 2, flat: true, outline: 0.03, outlineColor: 0x2a2622, tint: 0xefe6d2, tintStrength: 0.85 },
  bulb: { steps: 3, flat: false, outline: 0.018, outlineColor: 0x070605, tint: 0x6e6552, tintStrength: 0.35 },
} as const;

/* ---------------------------------------------------------------- dressing */

const OUTLINE_TAG = '__dressOutline';

/**
 * Set `userData[NO_OUTLINE] = true` on a mesh the dresser must not give an
 * inverted hull.
 *
 * Outlines work by drawing a slightly larger copy of the mesh with back faces
 * only. That is exactly wrong for anything the camera is *inside*: a sky dome
 * gets a hull marginally bigger than itself, drawn back-face-only in the
 * outline colour, which is a black sphere wrapped around the player. The
 * desert rendered as a solid black rectangle until this existed.
 */
export const NO_OUTLINE = '__dressNoOutline';

/**
 * Set `userData[NO_DRESS] = true` on a mesh the dresser must leave alone.
 *
 * For the seven paintings in the hall, and nothing else so far. They are
 * photographs of real works in the public domain, and the dresser's whole job
 * is to strip a material and re-tint it in the room's palette — which on a
 * painting means altering the artwork. A Titian does not get recoloured to
 * match the marble.
 */
export const NO_DRESS = '__dressSkip';

interface Dressed {
  readonly created: Material[];
  readonly outlines: Mesh[];
}

const registry = new WeakMap<Object3D, Dressed>();

function blend(base: Color, tint: number, strength: number): Color {
  return base.clone().lerp(new Color(tint), strength);
}

/**
 * Dispose a material *and the textures hanging off it*.
 *
 * `Material.dispose()` frees the program, not the images. A museum scan
 * arrives with map, normalMap, roughnessMap, metalnessMap, aoMap and
 * emissiveMap at 4K apiece — none of which this game ever shows, and all of
 * which stay resident in VRAM if only the material is disposed. At five rooms
 * of swapping that is the difference between a game that runs on a laptop and
 * one that does not.
 *
 * Every texture-valued property is walked rather than a fixed list, because
 * the list differs by material type and a missed one is invisible until the
 * tab runs out of memory.
 */
function disposeWithTextures(material: Material): void {
  for (const value of Object.values(material as unknown as Record<string, unknown>)) {
    if (value instanceof Texture) value.dispose();
  }
  material.dispose();
}

/**
 * Strip every material in the subtree and replace it with the room's look.
 *
 * Imported materials are disposed as they are replaced — a museum scan carries
 * 4K PBR maps this game will never show, and leaving them resident costs real
 * memory in a game that swaps rooms constantly.
 */
export function dress(root: Object3D, room: RoomId): void {
  undress(root);

  const look = ROOM_LOOKS[room];
  const ramp = look.flat ? null : toonRamp(look.steps);
  const created: Material[] = [];
  const outlines: Mesh[] = [];

  root.traverse((node) => {
    if (!(node instanceof Mesh) || node.userData[OUTLINE_TAG]) return;
    if (node.userData[NO_DRESS]) return;

    const previous = Array.isArray(node.material) ? node.material : [node.material];
    const source = previous[0];
    const base =
      source && 'color' in source && source.color instanceof Color
        ? (source.color as Color)
        : new Color(0xffffff);
    const colour = blend(base, look.tint, look.tintStrength);

    const material = look.flat
      ? new MeshBasicMaterial({ color: colour, side: DoubleSide })
      : new MeshToonMaterial({ color: colour, gradientMap: ramp });

    node.material = material;
    created.push(material);

    // Imported maps and materials are not ours to keep.
    for (const old of previous) {
      if (old) disposeWithTextures(old);
    }

    if (look.outline > 0 && !node.userData[NO_OUTLINE] && !(node instanceof SkinnedMesh)) {
      if (!node.geometry.boundingSphere) node.geometry.computeBoundingSphere();
      const radius = node.geometry.boundingSphere?.radius ?? 1;
      const hull = new Mesh(
        node.geometry,
        new MeshBasicMaterial({ color: look.outlineColor, side: BackSide }),
      );
      hull.userData[OUTLINE_TAG] = true;
      hull.scale.setScalar(1 + look.outline / Math.max(radius, 0.04));
      hull.castShadow = false;
      hull.receiveShadow = false;
      node.add(hull);
      outlines.push(hull);
      created.push(hull.material as Material);
    }
  });

  registry.set(root, { created, outlines });
}

/**
 * Remove a previous dressing and release everything it allocated. Geometry is
 * left alone: the outline hull shares the mesh's geometry and never owns it.
 */
export function undress(root: Object3D): void {
  const previous = registry.get(root);
  if (!previous) return;

  for (const hull of previous.outlines) {
    hull.removeFromParent();
  }
  for (const material of previous.created) {
    material.dispose();
  }
  registry.delete(root);
}

/**
 * Clone a loaded GLTF scene before dressing it.
 *
 * `useGLTF` caches by URL and hands every caller the *same* scene. Dressing
 * that scene disposes materials other callers still hold, which corrupts the
 * cache for the rest of the session — the second prop to use a model renders
 * untextured, or black, and nothing in the console says why. Clone first; the
 * clone shares geometry, which is the expensive part, and gets its own
 * materials, which are the part the dresser destroys.
 */
export function forDressing<T extends Object3D>(loaded: T): T {
  return loaded.clone(true) as T;
}

/**
 * A leaked object: standing in `standingIn`, dressed as `belongsTo`.
 *
 * This is the whole of the mechanic. The object keeps the silhouette and the
 * placement the player already knows from four other rooms, and wears the
 * wrong world's shading — which is what makes it legible without a tutorial.
 */
export function dressAsLeak(root: Object3D, belongsTo: RoomId, standingIn: RoomId): void {
  if (belongsTo === standingIn) {
    throw new Error(`A leak cannot belong to the room it stands in (${standingIn}).`);
  }
  dress(root, belongsTo);
}

/** Whether this object currently carries a dressing. For tests and the debug panel. */
export function isDressed(root: Object3D): boolean {
  return registry.has(root);
}
