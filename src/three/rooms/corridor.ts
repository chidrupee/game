/**
 * The Corridor of Figures, built rather than loaded, and drawn rather than
 * entered.
 *
 * Every mesh here is procedural. No .glb, no scan, no download — which is not
 * a compromise: this room is a *drawing*, and a drawing of a corridor is a
 * handful of planes, some boxes and a figure made of six primitives.
 *
 * It is also the honest first test of `dress.ts`. The dresser strips every
 * material it finds and re-dresses the subtree in the room's look, and the
 * only way to know that works is to hand it a tree it did not make. So this
 * builds everything with throwaway materials and never sets a final one.
 *
 * ## Why this room is flat
 *
 * It was a perspective corridor first, and it was the wrong shape for what it
 * holds. The panels sat on two side walls, so you saw them edge-on at a
 * grazing angle, squashed into slivers, while the far end of the passage ran
 * away to a vanishing point and the figures at the end of it were a
 * centimetre tall. The one thing the player is asked to do in this room is
 * *read* — the marks under the panels are a notation, and learning to read
 * them is the lesson the rest of the game is gated on. You cannot read
 * something you are looking at edge-on.
 *
 * So the corridor is now an elevation. One wall, square to the viewer, under
 * an orthographic camera: no vanishing point, no foreshortening, every panel
 * exactly the size it is wherever it stands. You pan along it rather than
 * walk into it. The floor and the ceiling are strips at the bottom and the
 * top of the frame rather than surfaces receding away, which is how a corridor
 * is drawn when somebody is drawing one rather than standing in one.
 *
 * This also finally makes the room's own argument. It is the account of a
 * woman who paints; the other four accounts are places and this one is a
 * picture, and it has to look like a picture to say so.
 */

import { BoxGeometry, CylinderGeometry, Group, PlaneGeometry } from 'three';
import { NO_OUTLINE } from '@/engine/dress';
import { disposeBuild, figure, mesh, pickable, rand, type Pickable, type RoomBuild } from '../kit';

/** How tall the drawing is, in metres, and how much of it fills the window. */
const HEIGHT = 4.6;
const FRAME = 4.6;

/** How far apart the panels stand along the wall. */
const PITCH = 3.2;
/** Margin beyond the end panels, so the row does not run off a cut edge. */
const MARGIN = 3.4;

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
    const mark = mesh(new BoxGeometry(0.05, tall ? 0.17 : 0.09, 0.012), 'glyph', TONE.figure);
    mark.position.set(i * 0.1, tall ? 0 : -0.03, 0);
    g.add(mark);
  }
  g.position.x = -(count * 0.1) / 2;
  return g;
}

/**
 * The lantern, painted.
 *
 * This is the one panel in her account that matters, and it is the one she
 * painted without appearing to think about it: a figure up a ladder at a
 * glazed light, reaching into the frame of it. At 23:10 she took a ladder up
 * and picked the putty out of the great lantern over his chair, and here she
 * is doing it, on a wall, in a corridor, in her own account, at the height of
 * a person's eye.
 *
 * Nothing in the game points at this. The player either comes back to it after
 * reading the logbook or they do not.
 */
function lanternScene(): Group {
  const g = new Group();

  // The glazed light itself: a frame of small panes, seen from below.
  const light = mesh(new PlaneGeometry(1.3, 0.78), 'lantern-glass', TONE.ceiling);
  light.position.set(0.1, 2.72, 0.05);
  g.add(light);
  for (let i = 0; i < 5; i += 1) {
    const bar = mesh(new BoxGeometry(0.03, 0.78, 0.012), 'glazing-bar', TONE.stone);
    bar.position.set(-0.42 + i * 0.26, 2.72, 0.06);
    g.add(bar);
  }
  for (let i = 0; i < 2; i += 1) {
    const rail = mesh(new BoxGeometry(1.3, 0.03, 0.012), 'glazing-rail', TONE.stone);
    rail.position.set(0.1, 2.46 + i * 0.52, 0.06);
    g.add(rail);
  }

  // One pane of the five is drawn a shade out of its frame. She painted that
  // too.
  const loose = mesh(new PlaneGeometry(0.24, 0.5), 'loose-pane', TONE.floor);
  loose.position.set(0.36, 2.68, 0.065);
  loose.rotation.z = 0.06;
  g.add(loose);

  // The ladder, leaning up to it.
  for (const side of [-1, 1] as const) {
    const stile = mesh(new CylinderGeometry(0.025, 0.025, 2.0, 6), 'ladder-stile', TONE.figure);
    stile.position.set(-0.62 + side * 0.17, 1.42, 0.05);
    stile.rotation.z = -0.13;
    g.add(stile);
  }
  for (let i = 0; i < 6; i += 1) {
    const rung = mesh(new BoxGeometry(0.34, 0.022, 0.012), 'rung', TONE.figure);
    rung.position.set(-0.56 + i * 0.045, 0.62 + i * 0.32, 0.05);
    g.add(rung);
  }

  // The figure on it, reaching up into the light with both arms.
  const climbing = figure('nothing');
  climbing.scale.setScalar(0.82);
  climbing.position.set(-0.4, 1.46, 0.07);
  climbing.rotation.z = -0.1;
  for (const limb of climbing.children) {
    if (limb.name === 'arm') {
      limb.rotation.x = 0;
      limb.rotation.z = Math.sign(limb.position.x) * -1.9;
      limb.position.y = 1.08;
    }
  }
  g.add(climbing);

  return g;
}

/**
 * One panel: the painted frame, the figures in it, and the notation running
 * beneath. The whole group is the pickable object, so the marks and the
 * figures are part of the target rather than holes in it.
 */
function panel(entry: Pickable, index: number): Group {
  const g = new Group();

  const frame = mesh(new BoxGeometry(2.74, 2.44, 0.04), 'frame', TONE.stone);
  frame.position.set(0, 2.18, -0.03);
  g.add(frame);

  const face = mesh(new PlaneGeometry(2.6, 2.3), `panel:${entry.pick}`, TONE.panel);
  face.position.y = 2.18;
  g.add(face);

  // `ceiling` in this account is the painted sky, and what she has painted
  // over the passage is a glazed lantern with somebody up a ladder at it.
  if (entry.pick === 'ceiling') {
    g.add(lanternScene());
    const marks = glyphLine(7 + (index % 5), index);
    marks.position.set(0, 0.86, 0.07);
    g.add(marks);
    pickable(g, entry);
    return g;
  }

  const carrying = (['tray', 'linen', 'nothing'] as const)[index % 3]!;
  const who = figure(carrying);
  who.position.set(-0.52, 1.18, 0.06);
  who.scale.setScalar(0.95);
  g.add(who);

  if (index % 2 === 0) {
    const second = figure(index % 4 === 0 ? 'nothing' : 'tray');
    second.position.set(0.56, 1.18, 0.06);
    second.scale.setScalar(0.88);
    g.add(second);
  }

  const marks = glyphLine(7 + (index % 5), index);
  marks.position.set(0, 0.86, 0.07);
  g.add(marks);

  // The group, not the painted face: clicking a figure inside a panel is
  // still clicking the panel, which is what a player expects.
  pickable(g, entry);
  return g;
}

/**
 * Build the corridor as one wall, read left to right.
 *
 * `entries` are laid along it in order, so the room's contents come from the
 * game rather than from here.
 */
export function buildCorridor(entries: readonly Pickable[]): RoomBuild {
  const root = new Group();
  root.name = 'corridor';

  const run = Math.max(entries.length - 1, 1) * PITCH;
  const half = run / 2;
  const wide = run + MARGIN * 2;
  const first = -half;

  // The wall itself: the sheet everything is drawn on.
  const wall = mesh(new PlaneGeometry(wide, HEIGHT), 'wall', TONE.wall);
  wall.position.set(0, HEIGHT / 2, -0.12);
  wall.userData[NO_OUTLINE] = true;
  root.add(wall);

  // Floor and ceiling as strips rather than surfaces. Seen square on, a floor
  // has no depth to show, so it is a band along the bottom of the drawing.
  const floor = mesh(new PlaneGeometry(wide, 0.5), 'floor', TONE.floor);
  floor.position.set(0, 0.25, -0.1);
  root.add(floor);

  const ceiling = mesh(new PlaneGeometry(wide, 0.34), 'ceiling', TONE.ceiling);
  ceiling.position.set(0, HEIGHT - 0.17, -0.1);
  root.add(ceiling);

  // Flagstones, as a row of verticals along the floor band: the only mark of
  // distance left, and it belongs to the drawing rather than to a space.
  for (let i = 0; i <= Math.ceil(wide / 1.5); i += 1) {
    const joint = mesh(new BoxGeometry(0.02, 0.44, 0.01), 'flagstone', TONE.stone);
    joint.position.set(-wide / 2 + i * 1.5, 0.24, -0.08);
    root.add(joint);
  }

  // A rail along the wall at waist height, which gives the row of panels a
  // line to sit on and the eye a line to follow.
  const rail = mesh(new BoxGeometry(wide, 0.05, 0.04), 'rail', TONE.stone);
  rail.position.set(0, 0.74, -0.06);
  root.add(rail);

  // The panels, evenly along the wall, every one the same size as every other
  // because nothing here is further away than anything else.
  entries.forEach((entry, i) => {
    const p = panel(entry, i);
    p.position.set(first + i * PITCH, 0, 0);
    root.add(p);
  });

  // Two figures standing in the passage itself, which is what makes it a
  // corridor rather than a gallery of pictures of one. They stand in front of
  // the wall, between panels, so they never cover one.
  const standing = figure('nothing');
  standing.position.set(first + PITCH * 1.5, 0, 0.5);
  standing.scale.setScalar(1.06);
  root.add(standing);

  const walking = figure('tray');
  walking.position.set(first + PITCH * 4.5, 0, 0.5);
  walking.scale.setScalar(1.06);
  root.add(walking);

  // A doorway painted shut at each end of the row.
  for (const end of [-1, 1] as const) {
    const door = mesh(new PlaneGeometry(1.4, 2.9), 'doorway', TONE.panel);
    door.position.set(end * (wide / 2 - 1.2), 1.45, -0.09);
    root.add(door);

    const architrave = mesh(new BoxGeometry(1.58, 3.08, 0.03), 'architrave', TONE.stone);
    architrave.position.set(end * (wide / 2 - 1.2), 1.54, -0.1);
    root.add(architrave);
  }

  return {
    root,
    /**
     * Pan, do not walk. `span` is the length of the wall; `range` is a single
     * point, because the camera never moves toward or away from a drawing.
     */
    span: [-half, half],
    // The camera stands on the side the drawing faces and looks back at it.
    // Everything here is a plane, and a plane is only drawn from the front.
    range: [7, 7],
    start: 7,
    // Centred on the wall, so the drawing fills the frame exactly: the view
    // is `FRAME` metres tall and the wall is the same, with nothing of the
    // background showing above or below it.
    eye: HEIGHT / 2,
    lookY: HEIGHT / 2,
    // Ignored under an orthographic camera, which has no field of view, but
    // the contract asks for one and a wrong number here would be a trap for
    // whoever changes this next.
    fov: 58,
    sky: 0xe6e0d2,
    flat: { height: FRAME },
    /**
     * Flat, unlit, shadowless, and deliberately so. This room is a drawing of
     * a corridor and not a corridor; the moment it gets a key light it starts
     * claiming to be a place, which is the one thing it must not do.
     *
     * It is also the only room with no `tick` and no `glow`. When the other
     * four breathe, sway and flicker, the stillness here stops reading as a
     * missing feature and starts reading as the point.
     */
    lights: { ambient: 0.95, key: { colour: 0xffffff, intensity: 0.1, at: [0, 6, 4] } },
  };
}

/** Kept for the tests, which free what they build. */
export const disposeCorridor = disposeBuild;
