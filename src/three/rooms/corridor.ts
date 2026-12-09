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

import { BoxGeometry, Group, PlaneGeometry } from 'three';
import { disposeBuild, figure, mesh, rand, type Pickable, type RoomBuild } from '../kit';

const LENGTH = 34;
const WIDTH = 4.4;
const HEIGHT = 3.4;

/** The corridor's tonal scale, lightest to darkest. */
const TONE = {
  ceiling: 0xffffff,
  wall: 0xe6e0d2,
  panel: 0xd5cdbb,
  floor: 0xc6bda8,
  stone: 0xb9af98,
  figure: 0x8d8574,
} as const;

/** A line of marks under a panel. Austra's notation, as geometry. */
function glyphLine(count: number, seed: number): Group {
  const g = new Group();
  for (let i = 0; i < count; i += 1) {
    // Deterministic, so the walls do not reshuffle on every mount.
    const r = rand(seed, i);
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

/**
 * Build the corridor. `entries` are laid along the walls in order, alternating
 * sides, so the room's contents come from the game rather than from here.
 */
export function buildCorridor(entries: readonly Pickable[]): RoomBuild {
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

  return {
    root,
    range: [-LENGTH / 2 + 3, LENGTH / 2 - 3],
    eye: 1.62,
    start: -LENGTH / 2 + 3,
    lookY: 1.5,
    fov: 58,
    sky: 0xe6e0d2,
    // Just enough to step out of the middle of a four-metre corridor without
    // walking through Austra's painted panels.
    span: [-1.2, 1.2],
    /**
     * Flat, unlit, shadowless, and deliberately so. This room is a drawing of
     * a corridor and not a corridor; the moment it gets a key light it starts
     * claiming to be a place, which is the one thing it must not do.
     *
     * It is also the only room with no `tick`. When the other four breathe,
     * sway and flicker, the stillness here stops reading as a missing feature
     * and starts reading as the point.
     */
    lights: { ambient: 0.95, key: { colour: 0xffffff, intensity: 0.1, at: [0, 6, 0] } },
  };
}

/** Kept for the tests, which free what they build. */
export const disposeCorridor = disposeBuild;
