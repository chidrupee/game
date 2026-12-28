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
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  Points,
  PointsMaterial,
  SphereGeometry,
} from 'three';
import { NO_DRESS } from '@/engine/dress';
import type { ObjectId } from '@/game/mystery';

/** Anything the player can click carries this. The stage reads it on hit. */
export interface Pickable {
  readonly pick: ObjectId | 'leak' | 'figure' | 'door' | 'painting';
  readonly label: string;
  readonly leakId?: string;
  /**
   * Paintings only: the file in `public/paintings/`.
   *
   * A hung painting is not one of the twelve canonical objects — it is a
   * thing on a wall — but it is the thing a player most wants to *look* at,
   * and a room full of pictures you cannot get closer to is a room that keeps
   * telling you to look at pictures you cannot see. Clicking one lifts it off
   * the wall and shows it whole.
   */
  readonly painting?: string;
  /** Doors only: the room on the other side of it. */
  readonly doorTo?: string;
  /**
   * Doors only: whether this one is shut against the player.
   *
   * The hall used to say a door was shut only on its label, and leave the
   * leaf standing open behind the words — so the room showed five ways on and
   * the text contradicted it. A shut door has to look shut.
   */
  readonly shut?: boolean;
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
  /**
   * How far across the room the camera may go, as [leftmost, rightmost] in x.
   *
   * The rooms were first built on a rail down the middle, so this is optional:
   * a room that does not say stays on the centre line and only moves in and
   * out, which is exactly how the corridor wants to be walked anyway.
   */
  readonly span?: readonly [number, number];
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
  /**
   * The room's own light.
   *
   * Declared rather than built, so a builder stays a pure function that can be
   * run headless in a test, and so the stage can render the lights as nodes.
   * A room that says nothing gets the flat pair the first five shipped with.
   *
   * Toon materials quantise brightness into bands, so these are small numbers:
   * much past 1.0 of combined intensity and every band pins to white.
   */
  readonly lights?: Lights;
  /**
   * Places that are a way out of this space rather than a thing in it.
   *
   * Only the common room has any. A room with thresholds is one you leave by
   * walking, which is the difference between a house and a menu.
   */
  readonly thresholds?: readonly Threshold[];
  /**
   * Whether the room is photographed or drawn.
   *
   * A room that asks for `glow` gets selective bloom on its brightest pixels
   * and a vignette. The corridor asks for neither: it is a drawing, and a
   * drawing with a lens flare in it is a drawing that has lost its nerve.
   */
  readonly glow?: { readonly strength: number; readonly vignette: number };
  /**
   * Show this room as an elevation rather than a space.
   *
   * The camera becomes orthographic, so there is no vanishing point and no
   * foreshortening: everything is the size it is, wherever it stands. Walking
   * becomes panning along the wall, and looking around is switched off,
   * because there is nothing behind you to look at.
   *
   * `height` is how many metres of the room fill the window vertically.
   *
   * The corridor is the room this exists for. Drawn in perspective it was a
   * tunnel with a vanishing point in it, and the painted panels — the one
   * thing in that room you are meant to read — were slivers on the walls at a
   * grazing angle. A drawing has to be looked at square on.
   */
  readonly flat?: { readonly height: number };
  /**
   * One frame of the room's own motion.
   *
   * Called with the elapsed clock, the frame delta, and where the player's eye
   * is — which the hall needs, because one statue in it turns to follow you.
   * A room closes over whatever it wants to move when it builds it.
   *
   * Anything moved here must be motion only. A room that moves a clue
   * somewhere else has broken the rule that a player who walks out and back
   * in finds the same room, and nothing in it can be evidence after that.
   *
   * `eye` is reused between frames. Read it, do not keep it.
   */
  readonly tick?: (elapsed: number, delta: number, eye: readonly number[]) => void;
}

export interface Threshold {
  readonly x: number;
  readonly z: number;
  /** How near you have to be, in metres. */
  readonly within: number;
  /** Where it goes. A room id, kept loose so the kit need not import them. */
  readonly to: string;
}

export interface Lights {
  readonly ambient: number;
  readonly ambientColour?: number;
  /** The one light that makes the shapes read. */
  readonly key: Lamp;
  /** A second, usually cold and from behind, to lift edges off the dark. */
  readonly rim?: Lamp;
  /** Sky-versus-bounce, for rooms that want colour in the shadows. */
  readonly hemisphere?: { readonly sky: number; readonly ground: number; readonly intensity: number };
}

export interface Lamp {
  readonly colour: number;
  readonly intensity: number;
  readonly at: readonly [number, number, number];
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
    // Points carry their own material, because the dresser is told to leave
    // them alone — so nothing else is going to free it.
    if (node instanceof Points) {
      node.geometry.dispose();
      const material = node.material;
      if (Array.isArray(material)) for (const m of material) m.dispose();
      else material.dispose();
    }
  });
}

/**
 * Dust in the air, or sand in the wind.
 *
 * A `Points` cloud with its own material, marked `NO_DRESS` so the dresser
 * does not replace a point material with a toon material and turn the cloud
 * into nothing. `drift` is metres per second along each axis; the cloud wraps
 * inside its own box, so it never runs out and never needs reseeding.
 */
export function motes(options: {
  count: number;
  box: readonly [number, number, number];
  size: number;
  colour: number;
  opacity?: number;
  seed?: number;
}): { points: Points; drift: (delta: number, by: readonly [number, number, number]) => void } {
  const { count, box, size, colour, opacity = 0.5, seed = 7 } = options;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    for (let axis = 0; axis < 3; axis += 1) {
      positions[i * 3 + axis] = (rand(seed + axis * 31, i) - 0.5) * box[axis]!;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  const points = new Points(
    geometry,
    new PointsMaterial({
      color: colour,
      size,
      transparent: true,
      opacity,
      depthWrite: false,
      // Dust is lit, not luminous. Left bright it sails over the bloom
      // threshold and the room fills with sparkles — which is exactly what
      // the Long Room looked like: a lounge full of fireflies.
      toneMapped: true,
      sizeAttenuation: true,
    }),
  );
  points.name = 'motes';
  points.userData[NO_DRESS] = true;
  /**
   * Dust does not stop a pointer.
   *
   * three.js raycasts a `Points` cloud by testing each vertex against a
   * `threshold` in world units, and the default threshold is **1 metre** — so
   * a cloud of two hundred specks is two hundred invisible one-metre spheres
   * hanging in the air between the player and the room. Whatever is behind
   * one is unclickable, and the player gets no feedback at all, because a
   * mote carries no `pick` and the hit resolves to nothing.
   *
   * That is what made the Long Room's painting and the hall's open door
   * refuse to answer a click while sitting there looking clickable: the ray
   * was landing on dust a metre in front of them. The hall was the clearest
   * case — the one door the player is allowed through was behind the cloud,
   * so the game could not be started by clicking at all.
   *
   * Emptying `raycast` is the whole fix. The cloud still renders; it simply
   * stops being geometry as far as the pointer is concerned, which is what
   * dust is.
   */
  points.raycast = () => {};

  const drift = (delta: number, by: readonly [number, number, number]) => {
    const attribute = geometry.getAttribute('position') as BufferAttribute;
    const array = attribute.array as Float32Array;
    for (let i = 0; i < count; i += 1) {
      for (let axis = 0; axis < 3; axis += 1) {
        const at = i * 3 + axis;
        const half = box[axis]! / 2;
        let value = array[at]! + by[axis]! * delta;
        // Wrap rather than respawn: a mote that vanishes and reappears
        // somewhere else is a flicker, and the eye catches flickers.
        if (value > half) value -= box[axis]!;
        if (value < -half) value += box[axis]!;
        array[at] = value;
      }
    }
    attribute.needsUpdate = true;
  };

  return { points, drift };
}
