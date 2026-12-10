/**
 * The common room: the entrance hall of Veyle House.
 *
 * The one space in the game that is not an account of the evening. It is where
 * you stand when you are not in anybody's version of events, and it exists so
 * that moving between the five rooms is something you *do* rather than
 * something you pick off a menu.
 *
 * Five doors in a horseshoe, one per account, each named on a brass plate.
 * Walk to one and you are in it. There is no clue here, nothing to take, and
 * nothing to cite — which is deliberate: it is the only room in the house
 * where nobody is telling you anything.
 *
 * It wears the Long Room's dress, because it is part of the real house rather
 * than part of anybody's telling of it.
 */

import { BoxGeometry, CylinderGeometry, Group, Object3D, PlaneGeometry } from 'three';
import { NO_OUTLINE } from '@/engine/dress';
import { mesh, motes, pickable, rand, type Pickable, type RoomBuild } from '../kit';

const TONE = {
  floor: 0x3a2e24,
  wall: 0x6b6253,
  stone: 0x8a8171,
  door: 0x4a3827,
  brass: 0xc8a964,
  beyond: 0x14100c,
} as const;

const WIDTH = 16;
const LENGTH = 20;
const HEIGHT = 7.5;

/** Where each door stands, as an angle across the far end of the hall. */
export const DOOR_PLACES: readonly { readonly x: number; readonly z: number; readonly turn: number }[] = [
  { x: -5.2, z: 1.2, turn: 0.62 },
  { x: -2.9, z: 3.6, turn: 0.28 },
  { x: 0, z: 4.4, turn: 0 },
  { x: 2.9, z: 3.6, turn: -0.28 },
  { x: 5.2, z: 1.2, turn: -0.62 },
];

/** How close you have to get before a door opens for you. */
export const THRESHOLD = 1.5;

/**
 * A doorway: an architrave, a dark opening, and the leaf standing ajar.
 *
 * The opening is a plane in near-black rather than a hole in the wall. A real
 * hole needs a room behind it, and there is no room behind it — the room
 * behind it is a different scene entirely.
 */
function doorway(seed: number): Group {
  const g = new Group();

  const opening = mesh(new PlaneGeometry(1.5, 2.9), 'beyond', TONE.beyond);
  opening.position.set(0, 1.45, 0.01);
  opening.userData[NO_OUTLINE] = true;
  g.add(opening);

  for (const side of [-1, 1] as const) {
    const jamb = mesh(new BoxGeometry(0.22, 3.2, 0.28), 'jamb', TONE.stone);
    jamb.position.set(side * 0.86, 1.6, 0);
    g.add(jamb);
  }

  const lintel = mesh(new BoxGeometry(1.94, 0.26, 0.28), 'lintel', TONE.stone);
  lintel.position.set(0, 3.33, 0);
  g.add(lintel);

  // The leaf, standing a little open. How far open is the only thing that
  // distinguishes one door from another before you have read the plate.
  const leaf = mesh(new BoxGeometry(1.42, 2.86, 0.07), 'leaf', TONE.door);
  leaf.position.set(-0.71, 1.43, 0.06);
  leaf.geometry.translate(0.71, 0, 0);
  leaf.rotation.y = -0.5 - rand(seed, 3) * 0.5;
  g.add(leaf);

  const handle = mesh(new CylinderGeometry(0.035, 0.035, 0.16, 8), 'handle', TONE.brass);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(1.2, 1.4, 0.1);
  leaf.add(handle);

  // The plate. The room's name is on the HUD rather than carved here: a label
  // floating in three dimensions would have to be a texture, and a texture of
  // text is the one thing that looks worse the closer you walk to it.
  const plate = mesh(new BoxGeometry(0.42, 0.16, 0.02), 'plate', TONE.brass);
  plate.position.set(0, 2.1, 0.16);
  g.add(plate);

  const step = mesh(new BoxGeometry(2.1, 0.08, 0.6), 'step', TONE.stone);
  step.position.set(0, 0.04, 0.34);
  g.add(step);

  return g;
}

/**
 * Builds the hall.
 *
 * `entries` are the doors, in the order the rooms are listed. Anything beyond
 * the five places is ignored rather than stacked on the fifth door.
 */
export function buildCommon(entries: readonly Pickable[]): RoomBuild {
  const root = new Group();
  root.name = 'common';

  const floor = mesh(new PlaneGeometry(WIDTH, LENGTH), 'floor', TONE.floor);
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);

  // A compass inlaid in the middle of the floor, so the room has a centre and
  // walking across it reads as crossing something.
  for (let i = 0; i < 4; i += 1) {
    const ray = mesh(new BoxGeometry(0.1, 0.01, 4.4), 'inlay', TONE.brass);
    ray.position.y = 0.006;
    ray.rotation.y = (i * Math.PI) / 4;
    root.add(ray);
  }

  for (const side of [-1, 1] as const) {
    const wall = mesh(new PlaneGeometry(LENGTH, HEIGHT), 'wall', TONE.wall);
    wall.rotation.y = -side * (Math.PI / 2);
    wall.position.set((side * WIDTH) / 2, HEIGHT / 2, 0);
    root.add(wall);
  }

  const behind = mesh(new PlaneGeometry(WIDTH, HEIGHT), 'wall', TONE.wall);
  behind.position.set(0, HEIGHT / 2, -LENGTH / 2);
  behind.rotation.y = Math.PI;
  root.add(behind);

  const far = mesh(new PlaneGeometry(WIDTH, HEIGHT), 'wall', TONE.wall);
  far.position.set(0, HEIGHT / 2, LENGTH / 2);
  root.add(far);

  const ceiling = mesh(new PlaneGeometry(WIDTH, LENGTH), 'ceiling', TONE.wall);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = HEIGHT;
  ceiling.userData[NO_OUTLINE] = true;
  root.add(ceiling);

  // The doors.
  const doors: Object3D[] = [];
  for (const [i, entry] of entries.slice(0, DOOR_PLACES.length).entries()) {
    const place = DOOR_PLACES[i]!;
    const door = doorway(i);
    door.position.set(place.x, 0, place.z);
    door.rotation.y = place.turn + Math.PI;
    pickable(door, entry);
    doors.push(door);
    root.add(door);
  }

  const dust = motes({
    count: 90,
    box: [14, 6, 18],
    size: 0.03,
    colour: 0x8c7a5c,
    opacity: 0.22,
    seed: 5,
  });
  dust.points.position.set(0, 3, 0);
  root.add(dust.points);

  return {
    root,
    // A step short of each door, so you arrive at one rather than inside it.
    thresholds: entries.slice(0, DOOR_PLACES.length).map((entry, i) => ({
      x: DOOR_PLACES[i]!.x,
      z: DOOR_PLACES[i]!.z - 0.9,
      within: THRESHOLD,
      to: entry.doorTo ?? '',
    })),
    // Deliberately short. The first version put the doors twelve metres away
    // and crossing the hall became a chore rather than a decision.
    range: [-6, 3.6],
    span: [-5.2, 5.2],
    eye: 1.66,
    // At the near end, with all five doors ahead of you and none behind.
    start: -4.8,
    lookY: 1.7,
    fov: 64,
    sky: TONE.beyond,
    fog: { colour: TONE.beyond, near: 14, far: 40 },
    /**
     * Cold and even. This hall is the one place in the house with no argument
     * to make, so it is the one place that is not lit to make one.
     */
    glow: { strength: 0.4, vignette: 0.5 },
    lights: {
      ambient: 0.46,
      ambientColour: 0xb8c0cc,
      key: { colour: 0xfff0d4, intensity: 0.46, at: [0, 8, -6] },
      rim: { colour: 0x7f93b8, intensity: 0.22, at: [0, 2, 9] },
    },
    tick: (_t, delta) => dust.drift(delta, [0.06, 0.04, 0.02]),
  };
}
