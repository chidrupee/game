/**
 * One Bulb, One Table — Sunde's account.
 *
 * The room is the size of the light. That is the whole design: a hard pool on
 * a steel table, two chairs, and past the edge of it a room that continues and
 * does not say how far. Sunde's account of the evening is a man being asked
 * questions, and a man being asked questions cannot see the room he is in.
 *
 * He is the only one of the seven whose account is an interrogation, and he
 * is the one telling it. That is the joke the room is built on: the man across
 * the table from you has put you in the chair.
 *
 * So this one is a lighting problem solved geometrically, because the room is
 * toon-shaded and takes almost no light: the pool is *built*, as a bright
 * floor disc fading into a dark floor, and the far geometry is simply absent.
 * Fog does the rest. Nothing here relies on a shadow map.
 */

import { BoxGeometry, CylinderGeometry, Group, Object3D, PlaneGeometry, RingGeometry } from 'three';
import { mesh, pickable, rand, type Pickable, type RoomBuild } from '../kit';

const TONE = {
  bulb: 0xffffff,
  pool: 0xe8e2d2,
  steel: 0xbdb6a6,
  chair: 0x6f6859,
  floor: 0x4a443a,
  dark: 0x1d1a16,
} as const;

/** The table everything in this room is arranged around. */
function steelTable(): Group {
  const g = new Group();
  const top = mesh(new BoxGeometry(2.3, 0.05, 1.15), 'table-top', TONE.steel);
  top.position.y = 0.74;
  g.add(top);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const leg = mesh(new CylinderGeometry(0.028, 0.028, 0.74, 8), 'leg', TONE.steel);
      leg.position.set(x * 1.03, 0.37, z * 0.47);
      g.add(leg);
    }
  }
  return g;
}

function chair(facing: 1 | -1): Group {
  const g = new Group();
  const seat = mesh(new BoxGeometry(0.46, 0.04, 0.44), 'seat', TONE.chair);
  seat.position.y = 0.45;
  g.add(seat);
  const back = mesh(new BoxGeometry(0.46, 0.5, 0.04), 'back', TONE.chair);
  back.position.set(0, 0.7, facing * -0.2);
  g.add(back);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const leg = mesh(new CylinderGeometry(0.018, 0.018, 0.45, 6), 'leg', TONE.chair);
      leg.position.set(x * 0.19, 0.22, z * 0.19);
      g.add(leg);
    }
  }
  return g;
}

export function buildBulb(entries: readonly Pickable[]): RoomBuild {
  const root = new Group();
  root.name = 'bulb';
  const of = (id: string) => entries.find((e) => e.pick === id);

  /** Attach the object with this id to this geometry, if the room has it. */
  const be = (node: Object3D, id: string): Object3D => {
    const entry = of(id);
    if (entry) pickable(node, entry);
    return node;
  };

  // The floor is dark and only the pool under the bulb is not. Built rather
  // than lit: five rings, each a little dimmer, is a hard falloff that reads
  // at any frame rate and costs nothing.
  const floor = mesh(new PlaneGeometry(40, 40), 'floor', TONE.dark);
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);

  // Grouped, so the whole pool can breathe with the bulb that casts it.
  const pool = new Group();
  pool.name = 'pool';
  for (let i = 0; i < 5; i += 1) {
    const inner = i * 0.85;
    const disc = mesh(
      new RingGeometry(inner, inner + 0.85, 36),
      'pool',
      [TONE.pool, 0xd6cfbe, 0xa39c8c, 0x75705f, TONE.floor][i]!,
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.002 + i * 0.0005;
    pool.add(disc);
  }
  root.add(pool);

  // The twelve, as the furniture of the room rather than as props on it. This
  // is the point of the morph: the same object is the piano lid in one account
  // and the steel table in another, so it has to *be* the table here.
  const table = steelTable();
  be(table, 'table');
  root.add(table);

  const mine = chair(1);
  mine.position.set(0, 0, -1.2);
  root.add(mine);

  // Yours is the near one, behind the camera's shoulder; theirs is across the
  // table, facing you. The camera always looks toward +z, so getting these the
  // wrong way round seats the player in the interrogator's chair, which is
  // precisely the opposite of what this room is about.
  const theirs = chair(-1);
  theirs.position.set(0, 0, 1.2);
  theirs.rotation.y = Math.PI;
  be(theirs, 'watchers-chair');
  root.add(theirs);

  // The curtain cord, laid out on the steel under the bulb.
  //
  // In the Long Room this is four metres of red velvet to the floor. Here it
  // is the cord off it, flat on a steel table with a tag on the end, which is
  // the morph doing the one job it exists for: the same object in two
  // accounts, and only the account has changed.
  //
  // It is laid out *flat* because that is how the clue is examined — the lay
  // is crushed in two places about a foot apart, and you cannot see that in a
  // coil. It was a folded sheet on a chair for three builds, which did not
  // match a word of what the player reads when they click it.
  const cordLaid = new Group();
  const lengths: readonly (readonly [number, number, number])[] = [
    [0.62, -0.26, 0.02],
    [0.58, 0.3, -0.03],
    [0.3, 0.02, 0.16],
  ];
  for (const [i, [len, x, z]] of lengths.entries()) {
    const run = mesh(new CylinderGeometry(0.012, 0.012, len, 7), 'cord', TONE.pool);
    run.rotation.z = Math.PI / 2;
    run.rotation.y = i === 2 ? 0.9 : (rand(i, 3) - 0.5) * 0.18;
    run.position.set(x, 0.808, z);
    cordLaid.add(run);
  }
  // The two crushed places, a foot apart, flattened where the load was.
  for (const x of [-0.08, 0.22]) {
    const crushed = mesh(new CylinderGeometry(0.016, 0.016, 0.05, 7), 'crush', TONE.pool);
    crushed.rotation.z = Math.PI / 2;
    crushed.scale.y = 0.55;
    crushed.position.set(x, 0.804, 0.015);
    cordLaid.add(crushed);
  }
  const tag = mesh(new BoxGeometry(0.07, 0.004, 0.045), 'tag', TONE.steel);
  tag.position.set(-0.58, 0.806, 0.02);
  cordLaid.add(tag);
  be(cordLaid, 'drape');
  root.add(cordLaid);

  /**
   * The bulb, its flex, and the shade over it, hung from a pivot at the
   * ceiling rather than placed in the room.
   *
   * The pivot is what makes the swing a swing: rotating the three meshes in
   * place would wobble them around their own centres, which reads as a glitch.
   * Rotating the point they hang from is a pendulum.
   */
  const swing = new Group();
  swing.name = 'swing';
  swing.position.set(0, 3.35, 0.2);
  root.add(swing);

  const flex = mesh(new CylinderGeometry(0.006, 0.006, 1.5, 5), 'flex', TONE.steel);
  flex.position.set(0, -0.75, 0);
  swing.add(flex);

  const shade = mesh(new CylinderGeometry(0.26, 0.1, 0.2, 14, 1, true), 'shade', TONE.steel);
  shade.position.set(0, -1.57, 0);
  be(shade, 'ceiling');
  swing.add(shade);

  const lamp = mesh(new CylinderGeometry(0.055, 0.04, 0.11, 10), 'bulb', TONE.bulb);
  lamp.position.set(0, -1.69, 0);
  be(lamp, 'key-light');
  swing.add(lamp);

  // The drain. Rauch's room keeps one, which is why the hall's iron drain
  // reads as his when it turns up in her account.
  const drain = new Group();
  const rim = mesh(new RingGeometry(0.1, 0.17, 18), 'drain', TONE.chair);
  rim.rotation.x = -Math.PI / 2;
  drain.add(rim);
  for (let i = 0; i < 4; i += 1) {
    const bar = mesh(new BoxGeometry(0.22, 0.012, 0.018), 'drain-bar', TONE.floor);
    bar.position.set(0, 0.006, -0.06 + i * 0.04);
    drain.add(bar);
  }
  drain.position.set(1.45, 0.005, 0.1);
  be(drain, 'ground');
  root.add(drain);

  // The tumbler, untouched, set down by whoever examined him. Water in a
  // glass on a steel table, in the account of the man who had been telling
  // him for a month not to drink anything else.
  const tumbler = new Group();
  const glass = mesh(new CylinderGeometry(0.042, 0.036, 0.11, 14, 1, true), 'tumbler', TONE.pool);
  glass.position.y = 0.82;
  tumbler.add(glass);
  const bottom = mesh(new CylinderGeometry(0.036, 0.036, 0.008, 14), 'tumbler-base', TONE.pool);
  bottom.position.y = 0.769;
  tumbler.add(bottom);
  // The meniscus, two thirds up, which is the only thing that distinguishes a
  // glass with water in it from a glass.
  const surface = mesh(new CylinderGeometry(0.039, 0.039, 0.004, 14), 'water', TONE.bulb);
  surface.position.y = 0.845;
  tumbler.add(surface);
  tumbler.position.set(0.55, 0, 0.12);
  be(tumbler, 'vessel');
  root.add(tumbler);

  // The papers out of the safe, in no order, the way a man leaves them when
  // he is reading standing up.
  const papers = new Group();
  for (let i = 0; i < 5; i += 1) {
    const page = mesh(new PlaneGeometry(0.3, 0.4), 'page', TONE.pool);
    page.rotation.x = -Math.PI / 2;
    page.rotation.z = (rand(i, 3) - 0.5) * 0.9;
    page.position.set(-0.72 + rand(i, 7) * 0.5, 0.771 + i * 0.001, -0.18 + rand(i, 11) * 0.36);
    papers.add(page);
  }
  be(papers, 'record');
  root.add(papers);

  // Two plan sheets, one over the other.
  const plans = new Group();
  for (const [i, tilt] of [0.08, -0.05].entries()) {
    const sheetPlan = mesh(new PlaneGeometry(0.46, 0.34), 'plan', TONE.pool);
    sheetPlan.rotation.x = -Math.PI / 2;
    sheetPlan.rotation.z = tilt;
    sheetPlan.position.set(0.92 + i * 0.02, 0.772 + i * 0.002, -0.24);
    plans.add(sheetPlan);
  }
  be(plans, 'house-model');
  root.add(plans);

  // A count scratched into the table edge.
  const tally = new Group();
  for (let i = 0; i < 9; i += 1) {
    const notch = mesh(new BoxGeometry(0.008, 0.03, 0.01), 'notch', TONE.floor);
    notch.position.set(-1.0 + i * 0.03, 0.735, -0.58);
    tally.add(notch);
  }
  be(tally, 'tally');
  root.add(tally);

  // The dark past the bulb. A real surface, so it can be looked at and so the
  // room has an edge the player can find rather than merely assume.
  const dark = mesh(new PlaneGeometry(9, 3.4), 'dark', TONE.dark);
  dark.position.set(0, 1.7, 5.4);
  be(dark, 'aperture');
  root.add(dark);

  return {
    root,
    // Lean in and sit back. That is the whole of the movement this room has.
    range: [-3.4, -1.5],
    // Over your own shoulder. At seated height the back of your chair fills
    // the frame and the table behind it cannot be read, let alone clicked.
    eye: 1.68,
    // Behind the chair that is yours, looking across the table at the one that
    // is not. Positive z here put the camera behind the table, facing the dark.
    start: -3.1,
    lookY: 0.66,
    fov: 46,
    sky: TONE.dark,
    // The room ends where the light does.
    fog: { colour: TONE.dark, near: 4.2, far: 12 },
    // Barely any. You may shift in the chair; you may not leave it.
    span: [-0.5, 0.5],
    /**
     * Near-black, one hard warm source overhead, and nothing to lift the
     * shadows. The bulb is the only reason anything here is visible, which is
     * the whole proposition of the room.
     */
    glow: { strength: 0.9, vignette: 0.75 },
    lights: {
      ambient: 0.2,
      ambientColour: 0x1b1a18,
      key: { colour: 0xffe9bd, intensity: 0.92, at: [0, 6, 0.4] },
    },
    /**
     * The swing. A pendulum of two centimetres and a slow one, plus a dip in
     * the filament every so often — enough that the dark past the table is
     * never quite settled, nowhere near enough to read as an effect.
     */
    tick: (t) => {
      swing.rotation.z = Math.sin(t * 1.05) * 0.035;
      swing.rotation.x = Math.sin(t * 0.73 + 1.2) * 0.018;
      const dip = Math.sin(t * 0.21) > 0.985 ? 0.86 : 1;
      pool.scale.setScalar(dip * (1 + Math.sin(t * 1.05 + Math.PI / 2) * 0.012));
    },
  };
}
