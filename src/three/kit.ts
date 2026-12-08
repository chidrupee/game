/**
 * The building kit.
 *
 * Shared primitives for the five room builders. Everything here makes meshes
 * with *throwaway* materials: the dresser strips and replaces every one of
 * them on contact, so a builder that sets a final material is a builder that
 * has misunderstood the architecture.
 *
 * Base colours still matter, though — `dress()` blends the room's tint toward
 * the base rather than replacing it, so the small fraction that survives is
 * what keeps a wall from reading as the same surface as a floor. Build in
 * tonal values, not colours.
 */

import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  SphereGeometry,
  type BufferGeometry,
} from 'three';
import type { ObjectId } from '@/game/mystery';

/** Anything the player can click carries this. The stage reads it on hit. */
export interface Pickable {
  readonly pick: ObjectId | 'leak' | 'figure';
  readonly label: string;
  readonly leakId?: string;
}

/** What a room builder hands back. */
export interface RoomBuild {
  readonly root: Object3D;
  /**
   * How far along z the camera may go, as [nearest, furthest].
   *
   * Not a symmetric distance from the origin: an interrogation room lets you
   * lean in and back over about two metres on one side of the table, and a
   * symmetric range either clamps the start — which makes the room lurch
   * forward the moment it opens — or lets the player walk through the table.
   */
  readonly range: readonly [number, number];
  /** Eye height. */
  readonly eye: number;
  /** Where the camera starts, along z. */
  readonly start: number;
  /**
   * The height the camera looks at, four metres ahead. A room with a table in
   * it wants the eye cast down; a corridor wants it level. Getting this wrong
   * is how the bulb first rendered as an empty black rectangle.
   */
  readonly lookY: number;
  /** Degrees of field of view. Tight for the bulb, wide for the desert. */
  readonly fov: number;
  /** Background, and fog if the room has distance in it. */
  readonly sky: number;
  readonly fog?: { readonly colour: number; readonly near: number; readonly far: number };
}

export type RoomBuilder = (entries: readonly Pickable[]) => RoomBuild;

/** A throwaway material. The dresser disposes every one of these. */
export function scratch(value: number): MeshBasicMaterial {
  return new MeshBasicMaterial({ color: value });
}

export function mesh(geometry: BufferGeometry, name: string, value = 0xffffff): Mesh {
  const m = new Mesh(geometry, scratch(value));
  m.name = name;
  return m;
}

/** Make a mesh the thing a click resolves to. */
export function pickable(m: Object3D, entry: Pickable): Object3D {
  m.userData = { ...entry };
  return m;
}

/**
 * Deterministic pseudo-random in [0, 1).
 *
 * Rooms must not reshuffle themselves on every mount — a player who walks out
 * and back in has to find the same room, or nothing in it can be evidence.
 */
export function rand(seed: number, i: number): number {
  return Math.abs(Math.sin((seed + 1) * (i + 1) * 12.9898)) % 1;
}

/**
 * A person: body, head with no face, two arms, and whatever they carry.
 *
 * The same figure stands in all five rooms wearing five different materials,
 * which is the morph at its most literal — these are the same people in
 * everybody's account, and only the account changes.
 */
export function figure(
  carrying: 'tray' | 'linen' | 'nothing' | 'glass',
  tone = 0x8d8574,
): Group {
  const g = new Group();

  const body = mesh(new CylinderGeometry(0.17, 0.3, 1.15, 10), 'body', tone);
  body.position.y = 0.58;
  g.add(body);

  const head = mesh(new SphereGeometry(0.17, 12, 10), 'head', tone);
  head.position.y = 1.32;
  g.add(head);

  for (const side of [-1, 1]) {
    const arm = mesh(new CylinderGeometry(0.055, 0.055, 0.62, 7), 'arm', tone);
    arm.position.set(side * 0.235, 0.92, carrying === 'nothing' ? 0 : 0.17);
    arm.rotation.x = carrying === 'nothing' ? 0 : -Math.PI / 2.6;
    g.add(arm);
  }

  if (carrying === 'tray') {
    const tray = mesh(new BoxGeometry(0.52, 0.035, 0.34), 'tray', 0xd5cdbb);
    tray.position.set(0, 0.86, 0.38);
    g.add(tray);
  }
  if (carrying === 'linen') {
    const linen = mesh(new BoxGeometry(0.38, 0.26, 0.3), 'linen', 0xffffff);
    linen.position.set(0, 0.95, 0.34);
    g.add(linen);
  }
  if (carrying === 'glass') {
    const stem = mesh(new CylinderGeometry(0.018, 0.018, 0.1, 6), 'stem', 0xffffff);
    stem.position.set(0.1, 0.92, 0.34);
    g.add(stem);
    const bowl = mesh(new CylinderGeometry(0.045, 0.025, 0.11, 8), 'bowl', 0xffffff);
    bowl.position.set(0.1, 1.02, 0.34);
    g.add(bowl);
  }

  return g;
}

/** A champagne flute on its own. The Long Room needs twenty of them. */
export function flute(tone = 0xffffff): Group {
  const g = new Group();
  const foot = mesh(new CylinderGeometry(0.035, 0.038, 0.008, 10), 'foot', tone);
  const stem = mesh(new CylinderGeometry(0.006, 0.006, 0.085, 6), 'stem', tone);
  stem.position.y = 0.046;
  const bowl = mesh(new CylinderGeometry(0.032, 0.018, 0.12, 10, 1, true), 'bowl', tone);
  bowl.position.y = 0.149;
  g.add(foot, stem, bowl);
  return g;
}

/**
 * A leaked object.
 *
 * Small, odd, and the same shape in every room — because what makes a leak
 * legible is not its silhouette but its *material*: it is dressed in another
 * account's look by `dressAsLeak`, so it stands in this room wearing the
 * shading of somewhere else.
 *
 * It exists because the stage first built leaks by calling the room's own
 * builder at 0.07 scale. That is survivable for a thirty-metre corridor and
 * absurd for a desert four hundred metres across: the desert's leak was a
 * twenty-nine-metre slab of another room parked beside the camera, which is
 * what was greying out the whole view.
 */
export function leakProp(entry: Pickable): Group {
  const g = new Group();

  const plinth = mesh(new BoxGeometry(0.34, 0.06, 0.34), 'leak-plinth', 0xcfc7b4);
  plinth.position.y = 0.03;
  g.add(plinth);

  const body = mesh(new CylinderGeometry(0.11, 0.15, 0.26, 7), 'leak-body', 0xe4dccb);
  body.position.y = 0.19;
  g.add(body);

  const cap = mesh(new SphereGeometry(0.09, 10, 8), 'leak-cap', 0xffffff);
  cap.position.y = 0.36;
  g.add(cap);

  pickable(g, entry);
  for (const child of g.children) pickable(child, entry);
  return g;
}

/** Free every geometry a builder allocated. Materials belong to the dresser. */
export function disposeBuild(root: Object3D): void {
  root.traverse((node) => {
    if (node instanceof Mesh) node.geometry.dispose();
  });
}
