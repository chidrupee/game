/**
 * The Hundred Mile Table — Maren's account.
 *
 * The tide has gone out a hundred miles and not come back. Wet sand to the
 * horizon on three sides and a wall on the fourth, too far off to walk to and
 * too high to be a building. The light comes from everywhere at once and casts
 * nothing. Everyone here has their face covered.
 *
 * Lying on the bottom, in a line, are **three barge hulls** — opened, settled,
 * and picked down to their frames, so what stands up out of the sand is a run
 * of ribs at eye height. The seabed around them is pegged and plotted for a
 * hundred yards in the surveyor's notation, and this is the room where the
 * player learns to read it.
 *
 * It was a line of palm trees once. A palm is a thing a lawyer dreams when he
 * is dreaming of somewhere else; a ribbed hull on a drained seabed is what a
 * man dreams when he has read the survey and knows the hatch is still down
 * there. The frames do the same job — the nearest objects in the room, at eye
 * height, with marks cut into them — and they are about something.
 *
 * The problem this room solves is *distance*. A corridor can be thirty metres
 * long and honest; a hundred miles has to feel like a hundred miles while
 * fitting in a draw call budget. So: a large low-poly flat with the vertex
 * heights driven by the same deterministic hash as the rest of the game, a
 * wall at the far edge that never gets closer because the camera can only move
 * about ten metres, and haze carrying the far sand into the sky.
 *
 * `ceiling` is the object this account drops. There is no sky in it that is a
 * surface — only a glare, and a glare is not a thing you can be under.
 */

import {
  BoxGeometry,
  BufferAttribute,
  CylinderGeometry,
  Group,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
} from 'three';
import { NO_OUTLINE } from '@/engine/dress';
import { figure, mesh, motes, pickable, rand, type Pickable, type RoomBuild } from '../kit';

const TONE = {
  sky: 0xf0dcb0,
  far: 0xe3c795,
  sand: 0xdcbd87,
  dune: 0xcfae79,
  wall: 0xb08a55,
  /** Timber that has been in salt water for thirty years. */
  timber: 0x6f5329,
  iron: 0x4b3a26,
  cloth: 0xc9a46d,
  cut: 0x5a3c17,
  /** Standing water in the low places. The tide has not taken all of it. */
  pool: 0xb9ad8e,
} as const;

/** The seabed, with ripple in it. One mesh, displaced at the vertices. */
function seabed(): Object3D {
  const geometry = new PlaneGeometry(420, 420, 48, 48);
  const position = geometry.attributes.position as BufferAttribute;
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    // Two frequencies is enough to read as a tidal flat and cheap enough to
    // be free. The high frequency is the ripple the ebb leaves behind.
    const h =
      Math.sin(x * 0.035) * 1.4 +
      Math.cos(y * 0.028) * 1.1 +
      Math.sin((x + y) * 0.09) * 0.4 +
      Math.sin(y * 0.9) * 0.05;
    // Flat where the player stands, so the near ground does not heave.
    const near = Math.min(1, Math.hypot(x, y) / 26);
    position.setZ(i, h * near * near);
  }
  geometry.computeVertexNormals();
  const ground = mesh(geometry, 'seabed', TONE.sand);
  ground.rotation.x = -Math.PI / 2;
  return ground;
}

/**
 * A frame: one rib of a hull, standing up out of the sand.
 *
 * Curved by building it from three segments rather than bending a cylinder,
 * because a rib that is straight is a fence post and a hull made of fence
 * posts is a fence.
 */
function frame(seed: number, height: number, marked: 'none' | 'glyphs' | 'notches'): Group {
  const g = new Group();
  // Enough flare to read as the section of a boat, not enough to bend the rib
  // into a crozier. The first pass compounded a tenth of a radian per segment
  // and the two frames the player stands next to came out as shepherds' crooks.
  const lean = 0.07 + rand(seed, 2) * 0.04;

  for (let s = 0; s < 3; s += 1) {
    const part = height / 3;
    const rib = mesh(new CylinderGeometry(0.09, 0.12, part * 1.06, 7), 'rib', TONE.timber);
    // Each segment stands a little further out than the one below, so the rib
    // flares the way a hull's side does.
    rib.position.set(Math.sin(lean * s) * part * s * 0.5, part * (s + 0.5), 0);
    rib.rotation.z = -lean * s;
    g.add(rib);
  }

  // What is left of the plating, bolted to the inboard face.
  const plate = mesh(new BoxGeometry(0.05, height * 0.44, 0.62), 'plating', TONE.timber);
  plate.position.set(0.04, height * 0.3, 0.1);
  g.add(plate);

  if (marked === 'glyphs') {
    // The notation, cut into the plating. Twelve or fifteen marks, repeating
    // in a different order each time, which is what makes them learnable.
    for (let row = 0; row < 6; row += 1) {
      for (let i = 0; i < 5; i += 1) {
        const tall = rand(seed + row, i) > 0.55;
        const cut = mesh(new BoxGeometry(0.03, tall ? 0.17 : 0.085, 0.055), 'glyph', TONE.cut);
        cut.position.set(0.08, 0.85 + row * 0.3, -0.16 + i * 0.085);
        g.add(cut);
      }
    }
  }
  if (marked === 'notches') {
    // A count, cut by somebody keeping one. Not the notation — just strokes.
    for (let i = 0; i < 11; i += 1) {
      const notch = mesh(new BoxGeometry(0.03, 0.02, 0.055), 'notch', TONE.cut);
      notch.position.set(0.08, 1.35 + Math.floor(i / 6) * 0.14, -0.14 + (i % 6) * 0.06);
      g.add(notch);
    }
  }

  return g;
}

/**
 * A hull: a keel in the sand and a run of frames standing off it.
 *
 * `ribs` is how many are left. The further out the hull, the fewer — the sea
 * has had thirty years and it started at the far end.
 */
function hull(seed: number, length: number, ribs: number, tall: number): Group {
  const g = new Group();

  const keel = mesh(new BoxGeometry(0.42, 0.3, length), 'keel', TONE.timber);
  keel.position.y = 0.12;
  g.add(keel);

  /**
   * Sheer: how tall a rib is, as a fraction, at a given point along the hull.
   *
   * Lowest amidships and rising toward both ends, which is the line that
   * makes a row of uprights read as a boat instead of as a fence. The first
   * pass gave every rib the same height on a dead straight stringer, and the
   * three hulls came out as post-and-rail fencing on a beach.
   */
  const sheer = (t: number): number => 0.78 + Math.pow(Math.abs(t * 2 - 1), 1.8) * 0.72;

  const height = (i: number): number =>
    tall * sheer((i + 0.5) / ribs) * (0.92 + rand(seed, i) * 0.16);

  for (let i = 0; i < ribs; i += 1) {
    const at = -length / 2 + ((i + 0.5) / ribs) * length;
    for (const side of [-1, 1] as const) {
      const rib = frame(seed * 13 + i, height(i), 'none');
      rib.position.set(side * 0.2, 0.1, at);
      rib.scale.x = side;
      g.add(rib);
    }
  }

  // The stringer, in segments from rib head to rib head, so it follows the
  // sheer instead of cutting a straight line through it.
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < ribs - 1; i += 1) {
      const z0 = -length / 2 + ((i + 0.5) / ribs) * length;
      const z1 = -length / 2 + ((i + 1.5) / ribs) * length;
      const y0 = 0.1 + height(i) * 0.86;
      const y1 = 0.1 + height(i + 1) * 0.86;
      const run = Math.hypot(z1 - z0, y1 - y0);
      const seg = mesh(new CylinderGeometry(0.07, 0.07, run, 6), 'stringer', TONE.timber);
      seg.rotation.x = Math.PI / 2 - Math.atan2(y1 - y0, z1 - z0);
      seg.position.set(
        side * (0.3 + ((height(i) + height(i + 1)) / 2) * 0.16),
        (y0 + y1) / 2,
        (z0 + z1) / 2,
      );
      g.add(seg);
    }
  }

  return g;
}

export function buildDesert(entries: readonly Pickable[]): RoomBuild {
  const root = new Group();
  root.name = 'desert';
  const be = (node: Object3D, id: string): Object3D => {
    const entry = entries.find((e) => e.pick === id);
    if (entry) pickable(node, entry);
    return node;
  };

  root.add(seabed());

  // Standing water in the low places, flat and bright, because the eye reads
  // sky in a puddle before it reads anything else.
  for (let i = 0; i < 7; i += 1) {
    const pool = mesh(new PlaneGeometry(2.4 + rand(i, 3) * 5, 1.2 + rand(i, 5) * 3), 'pool', TONE.pool);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(-16 + rand(i, 7) * 32, 0.02, 10 + rand(i, 11) * 44);
    pool.rotation.z = rand(i, 13) * Math.PI;
    pool.userData[NO_OUTLINE] = true;
    root.add(pool);
  }

  // The wall on the fourth side. Far enough that it never resolves into a
  // building, and tall enough that it cannot be anything else.
  const wall = mesh(new BoxGeometry(340, 58, 2), 'wall', TONE.wall);
  wall.position.set(0, 29, 96);
  root.add(wall);

  // The three hulls, in a line going away, each one further gone than the
  // last. The third is the one with the hatch in it.
  const hulls = new Group();
  const first = hull(1, 13, 8, 3.1);
  first.position.set(-9.5, 0, 17);
  first.rotation.y = 0.5;
  hulls.add(first);

  const second = hull(2, 15, 7, 2.7);
  second.position.set(7, 0, 27);
  second.rotation.y = -0.34;
  hulls.add(second);

  const third = hull(3, 16, 5, 2.2);
  third.position.set(-4, 0, 41);
  third.rotation.y = 0.18;
  hulls.add(third);
  root.add(hulls);

  // `record` is the notation cut into the plating, and it is the lesson. It is
  // a frame off the nearest hull, lying where the player walks.
  const inscribed = frame(42, 2.6, 'glyphs');
  inscribed.position.set(-1.5, 0, 1.6);
  be(inscribed, 'record');
  root.add(inscribed);

  // `tally` is a count cut into another frame — strokes, not notation, which
  // is how the player learns the difference between the two.
  const counted = frame(17, 2.4, 'notches');
  counted.position.set(2.2, 0, 2.4);
  be(counted, 'tally');
  root.add(counted);

  // The white sky.
  //
  // Not a dome. A sphere around the camera has to be turned inside out to be
  // seen from within, and an inside-out sphere under a toon material shades
  // from its flipped normals — it rendered as a flat grey shell over the whole
  // room. The scene's background colour and the fog already make the sky; this
  // is only the surface a click can land on, laid flat and high up where it
  // reads as light rather than as a ceiling.
  const sky = mesh(new PlaneGeometry(400, 400), 'sky', TONE.sky);
  sky.rotation.x = Math.PI / 2;
  sky.position.y = 70;
  sky.userData[NO_OUTLINE] = true;
  be(sky, 'key-light');
  root.add(sky);

  // The gap between two frames, which is this room's window: a rectangle of
  // further-off sand, framed by a hull, and the only thing here shaped like a
  // way through.
  const window_ = new Group();
  const gap = mesh(new PlaneGeometry(1.1, 3.5), 'gap', TONE.far);
  gap.position.set(0.3, 1.75, 5.6);
  // Turned to face the camera. A plane seen from behind is culled, and its
  // outline hull is not — so the back of one is a dark slab across the view.
  gap.rotation.y = Math.PI;
  window_.add(gap);
  // The two frames it is the gap between. Without them it is not a gap, it is
  // a pale slab standing in the middle of a beach — which is exactly how it
  // read for three builds.
  for (const [i, x] of [-0.42, 1.02].entries()) {
    const post = frame(60 + i, 3.9, 'none');
    post.position.set(x, 0, 5.75);
    post.scale.x = i === 0 ? -1 : 1;
    window_.add(post);
  }
  be(window_, 'aperture');
  root.add(window_);

  // A flat stone, swept clean. The surveyor's working surface.
  const slab = mesh(new BoxGeometry(1.5, 0.12, 1.0), 'slab', TONE.wall);
  slab.position.set(0.1, 0.06, 4.3);
  be(slab, 'table');
  root.add(slab);

  // The stoppered flask, on the stone.
  const flask = new Group();
  const belly = mesh(new SphereGeometry(0.1, 10, 8), 'flask', TONE.timber);
  belly.scale.set(1, 1.2, 0.6);
  belly.position.y = 0.22;
  const stopper = mesh(new CylinderGeometry(0.03, 0.035, 0.06, 8), 'stopper', TONE.cut);
  stopper.position.y = 0.36;
  flask.add(belly, stopper);
  flask.position.set(-0.35, 0.12, 4.2);
  be(flask, 'vessel');
  root.add(flask);

  // Two mooring bitts, set down together on the bottom where no quay is.
  const bitts = new Group();
  for (const [i, x] of [-0.28, 0.28].entries()) {
    const post = mesh(new CylinderGeometry(0.11, 0.13, 0.62, 10), 'bitt', TONE.iron);
    post.position.set(x, 0.31, i * 0.1);
    bitts.add(post);
    const cap = mesh(new CylinderGeometry(0.16, 0.16, 0.06, 10), 'bitt-cap', TONE.iron);
    cap.position.set(x, 0.63, i * 0.1);
    bitts.add(cap);
  }
  const bed = mesh(new BoxGeometry(0.9, 0.1, 0.6), 'bitt-bed', TONE.timber);
  bed.position.y = 0.05;
  bitts.add(bed);
  bitts.position.set(3.4, 0, 4.8);
  be(bitts, 'seat-for-two');
  root.add(bitts);

  // The covered faces. Everybody here, and the covering is the object.
  const people = new Group();
  for (let i = 0; i < 5; i += 1) {
    const who = figure(i % 2 === 0 ? 'nothing' : 'tray', TONE.cloth);
    // A wound cloth over the head, which is what the room is named for.
    const veil = mesh(new SphereGeometry(0.21, 10, 8), 'veil', TONE.cloth);
    veil.scale.set(1, 1.25, 1);
    veil.position.y = 1.33;
    who.add(veil);
    who.position.set(-7 + i * 3.4 + rand(i, 8) * 1.4, 0, 5 + rand(i, 2) * 5);
    who.rotation.y = rand(i, 12) * Math.PI * 2;
    people.add(who);
  }
  be(people, 'drape');
  root.add(people);

  // A watcher on the ridge, apart from the rest and facing the wrong way —
  // out to where the water used to be.
  const watcher = figure('nothing', TONE.cloth);
  watcher.position.set(9.5, 1.1, 16);
  watcher.rotation.y = 2.4;
  watcher.scale.setScalar(1.05);
  be(watcher, 'watchers-chair');
  root.add(watcher);

  // The bottom, and what the ebb has not taken.
  //
  // This one object carries both the survey and the hatch, so it has to be
  // both: the plots pegged out in the notation, and — lying flush in the sand
  // among them — a cargo hatch, dogged shut, with the dogs on the outside.
  const bottom = new Group();
  for (let i = 0; i < 14; i += 1) {
    const shard = mesh(new BoxGeometry(0.1, 0.02, 0.07), 'debris', TONE.dune);
    shard.position.set(-1.4 + rand(i, 21) * 2.8, 0.01, 2.2 + rand(i, 31) * 1.4);
    shard.rotation.y = rand(i, 41) * Math.PI;
    bottom.add(shard);
  }
  // The pegs, in rows, with line run between them.
  for (let i = 0; i < 12; i += 1) {
    const peg = mesh(new CylinderGeometry(0.018, 0.018, 0.36, 5), 'peg', TONE.timber);
    peg.position.set(-1.6 + (i % 4) * 1.05, 0.18, 2.1 + Math.floor(i / 4) * 0.72);
    bottom.add(peg);
    const flag = mesh(new BoxGeometry(0.09, 0.05, 0.01), 'peg-flag', TONE.cut);
    flag.position.set(peg.position.x + 0.05, 0.33, peg.position.z);
    bottom.add(flag);
  }
  for (let i = 0; i < 3; i += 1) {
    const line = mesh(new BoxGeometry(3.2, 0.004, 0.012), 'survey-line', TONE.cut);
    line.position.set(-0.05, 0.03, 2.1 + i * 0.72);
    bottom.add(line);
  }
  // The hatch. Flush, square, and dogged from the deck side — which is the
  // whole of what it has to say, and it says it by having its dogs on top.
  const hatch = new Group();
  const lid = mesh(new BoxGeometry(1.15, 0.09, 1.15), 'hatch', TONE.iron);
  lid.position.y = 0.045;
  hatch.add(lid);
  const coaming = mesh(new BoxGeometry(1.34, 0.12, 1.34), 'coaming', TONE.timber);
  coaming.position.y = 0.03;
  hatch.add(coaming);
  for (const [dx, dz] of [
    [-0.46, 0],
    [0.46, 0],
    [0, -0.46],
    [0, 0.46],
  ] as const) {
    const dog = mesh(new BoxGeometry(0.2, 0.07, 0.09), 'dog', TONE.iron);
    dog.position.set(dx, 0.11, dz);
    dog.rotation.y = dx === 0 ? Math.PI / 2 : 0;
    hatch.add(dog);
    const wheel = mesh(new CylinderGeometry(0.055, 0.055, 0.04, 8), 'dog-wheel', TONE.iron);
    wheel.position.set(dx * 1.12, 0.13, dz * 1.12);
    hatch.add(wheel);
  }
  hatch.position.set(1.15, 0, 3.1);
  hatch.rotation.y = 0.2;
  bottom.add(hatch);
  be(bottom, 'ground');
  root.add(bottom);

  // A map drawn in the sand: three hulls, and the wall, and a line between.
  const map = new Group();
  for (let i = 0; i < 9; i += 1) {
    const line = mesh(new BoxGeometry(rand(i, 51) * 0.5 + 0.2, 0.008, 0.02), 'line', TONE.cut);
    line.position.set(1.2 + rand(i, 61) * 0.9, 0.012, 3.5 + rand(i, 71) * 0.7);
    line.rotation.y = rand(i, 81) * Math.PI;
    map.add(line);
  }
  for (let i = 0; i < 3; i += 1) {
    const shape = mesh(new BoxGeometry(0.3, 0.01, 0.1), 'map-hull', TONE.timber);
    shape.position.set(1.35 + i * 0.3, 0.016, 3.6 + i * 0.26);
    shape.rotation.y = 0.3 + i * 0.4;
    map.add(shape);
  }
  be(map, 'house-model');
  root.add(map);

  // Sand carried across the bottom by a wind that never drops. Low and wide:
  // it is the air between you and the wall, which is what the room is about.
  const dust = motes({
    count: 220,
    box: [70, 7, 70],
    size: 0.07,
    colour: 0xbda07a,
    opacity: 0.22,
    seed: 23,
  });
  dust.points.position.set(0, 3, 14);
  root.add(dust.points);

  return {
    root,
    // Ten metres of walking out, at the end of which the wall is no closer.
    // The camera looks toward +z, so the whole room is built on that side: the
    // first draft put the wall and every hull behind the player.
    range: [-4, 7],
    eye: 1.66,
    start: -3,
    lookY: 1.5,
    // Wide. The room is about how much of it there is.
    fov: 70,
    sky: TONE.sky,
    // The far sand goes into the sky rather than ending at an edge.
    fog: { colour: TONE.far, near: 26, far: 150 },
    // The one room where walking sideways is the point: there is nothing to
    // walk into for a hundred miles.
    span: [-9, 9],
    /**
     * Hard ivory glare from almost overhead, and a warm bounce off the sand
     * rather than a cold fill — the shadows on a drained flat are the colour
     * of the bottom, not of the sky.
     */
    glow: { strength: 0.32, vignette: 0.35 },
    lights: {
      ambient: 0.42,
      ambientColour: 0xffeccd,
      key: { colour: 0xfff4d8, intensity: 0.72, at: [6, 18, -4] },
      rim: { colour: 0xc98b5a, intensity: 0.18, at: [-8, 2, 14] },
      hemisphere: { sky: 0xdfe6f2, ground: 0xc79a61, intensity: 0.22 },
    },
    /**
     * Wind. The veils move on the people and the loose frames tick over, while
     * the three hulls and the wall at ninety-six metres do not move at all —
     * a hull on the bottom has been still for thirty years, and the stillness
     * is most of what is wrong with this room.
     */
    tick: (t, delta) => {
      inscribed.rotation.z = Math.sin(t * 0.55 + 2.1) * 0.014;
      counted.rotation.z = Math.sin(t * 0.55 + 4.4) * 0.014;
      for (const [i, who] of people.children.entries()) {
        who.rotation.z = Math.sin(t * 0.9 + i * 1.3) * 0.012;
        who.position.y = Math.sin(t * 0.7 + i * 2.1) * 0.012;
      }
      dust.drift(delta, [1.6, 0.12, 0.35]);
    },
  };
}
