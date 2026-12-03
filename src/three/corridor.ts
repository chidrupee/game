/**
 * The Corridor of Figures, built rather than loaded.
 *
 * Every mesh here is procedural. No .glb, no scan, no download — which is not
 * a compromise: this room is a *drawing*, and a drawing of a corridor is a
 * handful of planes, some boxes and a figure made of six primitives. Loading a
 * photoreal corridor and then flattening it would cost megabytes to arrive at
 * a worse version of this.
 *
 * It is also the honest first test of `dress.ts`. The dresser strips every
 * material it finds and re-dresses the subtree in the room's look, and the
 * only way to know that works is to hand it a tree it did not make. So this
 * builds everything with throwaway materials and never sets a final one.
 *
 * Returned as a plain Object3D for `<primitive />`. Nothing in here is React,
 * so no re-render can undo the dressing.
 */

import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
  type BufferGeometry,
} from 'three';
import type { ObjectId } from '@/game/mystery';

/** Anything the player can click carries this. The scene reads it on hit. */
export interface Pickable {
  readonly pick: ObjectId | 'leak' | 'figure';
  readonly label: string;
  readonly leakId?: string;
}

const LENGTH = 34;
const WIDTH = 4.4;
const HEIGHT = 3.4;

/**
 * A throwaway material. The dresser disposes every one of these on contact —
 * but it blends the room's tint *toward* the base colour rather than replacing
 * it, so the 15% that survives is what keeps a wall from reading as the same
 * surface as a floor. Build in tonal values, not colours.
 */
function scratch(value: number): MeshBasicMaterial {
  return new MeshBasicMaterial({ color: value });
}

function mesh(geometry: BufferGeometry, name: string, value = 0xffffff): Mesh {
  const m = new Mesh(geometry, scratch(value));
  m.name = name;
  return m;
}

/** The corridor's tonal scale, lightest to darkest. */
const TONE = {
  ceiling: 0xffffff,
  wall: 0xe6e0d2,
  panel: 0xd5cdbb,
  floor: 0xc6bda8,
  stone: 0xb9af98,
  figure: 0x8d8574,
} as const;

/**
 * A figure: a body, a head with no face, two arms, and whatever it is
 * carrying. Six primitives, because the corridor is painted and a painted
 * person is a silhouette.
 */
function figure(carrying: 'tray' | 'linen' | 'nothing'): Group {
  const g = new Group();

  const body = mesh(new CylinderGeometry(0.17, 0.3, 1.15, 10), 'body', TONE.figure);
  body.position.y = 0.58;
  g.add(body);

  const head = mesh(new SphereGeometry(0.17, 12, 10), 'head', TONE.figure);
  head.position.y = 1.32;
  g.add(head);

  for (const side of [-1, 1]) {
    const arm = mesh(new CylinderGeometry(0.055, 0.055, 0.62, 7), 'arm', TONE.figure);
    arm.position.set(side * 0.235, 0.92, carrying === 'nothing' ? 0 : 0.17);
    arm.rotation.x = carrying === 'nothing' ? 0 : -Math.PI / 2.6;
    g.add(arm);
  }

  if (carrying === 'tray') {
    const tray = mesh(new BoxGeometry(0.52, 0.035, 0.34), 'tray', TONE.panel);
    tray.position.set(0, 0.86, 0.38);
    g.add(tray);
  }
  if (carrying === 'linen') {
    const linen = mesh(new BoxGeometry(0.38, 0.26, 0.3), 'linen', TONE.ceiling);
    linen.position.set(0, 0.95, 0.34);
    g.add(linen);
  }

  return g;
}

/** A line of marks under a panel. Austra's notation, as geometry. */
function glyphLine(count: number, seed: number): Group {
  const g = new Group();
  for (let i = 0; i < count; i += 1) {
    // Deterministic, so the walls do not reshuffle on every mount.
    const r = Math.abs(Math.sin((seed + 1) * (i + 1) * 12.9898)) % 1;
    const tall = r > 0.62;
    const mark = mesh(new BoxGeometry(0.035, tall ? 0.13 : 0.07, 0.012), 'glyph', TONE.figure);
    mark.position.set(i * 0.075, tall ? 0 : -0.02, 0);
    g.add(mark);
  }
  g.position.x = -(count * 0.075) / 2;
  return g;
}

/**
 * One wall panel: the painted frame, the figures in it, and the notation
 * running beneath. The panel itself is the pickable object.
 */
function panel(entry: Pickable, index: number, side: -1 | 1): Group {
  const g = new Group();

  const face = mesh(new PlaneGeometry(2.3, 2.0), `panel:${entry.pick}`, TONE.panel);
  face.position.y = 1.55;
  face.userData = { ...entry };
  g.add(face);

  const frame = mesh(new BoxGeometry(2.42, 2.12, 0.04), 'frame', TONE.stone);
  frame.position.set(0, 1.55, -0.03);
  g.add(frame);

  const carrying = (['tray', 'linen', 'nothing'] as const)[index % 3]!;
  const who = figure(carrying!);
  who.position.set(-0.45, 0.42, 0.06);
  who.scale.setScalar(0.92);
  g.add(who);

  if (index % 2 === 0) {
    const second = figure(index % 4 === 0 ? 'nothing' : 'tray');
    second.position.set(0.5, 0.42, 0.06);
    second.scale.setScalar(0.86);
    second.rotation.y = Math.PI * 0.08 * side;
    g.add(second);
  }

  const marks = glyphLine(7 + (index % 5), index);
  marks.position.set(0, 0.3, 0.07);
  g.add(marks);

  return g;
}

export interface CorridorBuild {
  readonly root: Object3D;
  /** Walk the length of it. The camera rides this. */
  readonly length: number;
}

/**
 * Build the corridor. `entries` are laid along the walls in order, alternating
 * sides, so the room's contents come from the game rather than from here.
 */
export function buildCorridor(entries: readonly Pickable[]): CorridorBuild {
  const root = new Group();
  root.name = 'corridor';

  const floor = mesh(new PlaneGeometry(WIDTH, LENGTH), 'floor', TONE.floor);
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);

  const ceiling = mesh(new PlaneGeometry(WIDTH, LENGTH), 'ceiling', TONE.ceiling);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = HEIGHT;
  root.add(ceiling);

  for (const side of [-1, 1] as const) {
    const wall = mesh(new PlaneGeometry(LENGTH, HEIGHT), 'wall', TONE.wall);
    wall.rotation.y = side * (Math.PI / 2) * -1;
    wall.position.set((side * WIDTH) / 2, HEIGHT / 2, 0);
    root.add(wall);
  }

  // Both ends. Without these the corridor opens onto the page, and the whole
  // illusion of being inside somebody's account goes with it.
  for (const end of [-1, 1] as const) {
    const cap = mesh(new PlaneGeometry(WIDTH, HEIGHT), 'end', TONE.wall);
    cap.position.set(0, HEIGHT / 2, (end * LENGTH) / 2);
    cap.rotation.y = end === 1 ? Math.PI : 0;
    root.add(cap);

    // A doorway painted shut on each cap, which is where the token lies.
    const door = mesh(new PlaneGeometry(1.1, 2.1), 'doorway', TONE.panel);
    door.position.set(0, 1.05, (end * (LENGTH / 2 - 0.02)));
    door.rotation.y = end === 1 ? Math.PI : 0;
    root.add(door);
  }

  // Flagstones, so the floor is not one empty plane.
  for (let i = 0; i < Math.floor(LENGTH / 1.6); i += 1) {
    for (const x of [-1.1, 0, 1.1]) {
      const stone = mesh(new BoxGeometry(1.0, 0.02, 1.45), 'flagstone', TONE.stone);
      stone.position.set(x, 0.011, -LENGTH / 2 + 1 + i * 1.6);
      root.add(stone);
    }
  }

  // The panels, alternating walls, evenly down the length.
  const gap = (LENGTH - 4) / Math.max(entries.length - 1, 1);
  entries.forEach((entry, i) => {
    const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
    const p = panel(entry, i, side);
    p.position.set((side * (WIDTH / 2 - 0.08)), 0, -LENGTH / 2 + 2 + i * gap);
    p.rotation.y = side * (Math.PI / 2) * -1;
    root.add(p);
  });

  // Two figures standing in the passage itself, which is what makes it a
  // corridor rather than a gallery of pictures of one.
  // Kept against the walls. Down the middle they stand directly in the
  // camera's path and the corridor becomes a portrait of one of them.
  const standing = figure('nothing');
  standing.position.set(-1.65, 0, -LENGTH / 2 + 9);
  standing.rotation.y = 1.1;
  root.add(standing);

  const walking = figure('tray');
  walking.position.set(1.6, 0, LENGTH / 2 - 11);
  walking.rotation.y = Math.PI + 0.9;
  root.add(walking);

  return { root, length: LENGTH };
}

/** Free everything the build allocated. Materials belong to the dresser. */
export function disposeCorridor(root: Object3D): void {
  root.traverse((node) => {
    if (node instanceof Mesh) node.geometry.dispose();
  });
}
