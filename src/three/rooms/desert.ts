/**
 * The Hundred Mile Table — Ocampo's account.
 *
 * Sand on three sides and a wall on the fourth, too far off to walk to and too
 * high to be a building. The light comes from everywhere at once and casts
 * nothing. Everyone here has their face covered.
 *
 * The problem this room solves is *distance*. A corridor can be thirty metres
 * long and honest; a desert has to feel like a hundred miles while fitting in
 * a draw call budget. So: a large low-poly dune field with the vertex heights
 * driven by the same deterministic hash the rest of the game uses, a wall at
 * the far edge that never gets closer because the camera can only move about
 * fifteen metres, and fog carrying the far end of the sand into the sky.
 *
 * This is also where the player learns to read, so the inscribed trunks have
 * to be approachable — they are the nearest objects in the room and the only
 * ones at eye height.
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
  palm: 0x8a6334,
  cloth: 0xc9a46d,
  cut: 0x5a3c17,
} as const;

/** Sand, with dunes in it. One mesh, displaced at the vertices. */
function sand(): Object3D {
  const geometry = new PlaneGeometry(420, 420, 48, 48);
  const position = geometry.attributes.position as BufferAttribute;
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    // Two frequencies is enough to read as dunes and cheap enough to be free.
    const h =
      Math.sin(x * 0.035) * 1.6 +
      Math.cos(y * 0.028) * 1.3 +
      Math.sin((x + y) * 0.09) * 0.4;
    // Flat where the player stands, so the near ground does not heave.
    const near = Math.min(1, Math.hypot(x, y) / 26);
    position.setZ(i, h * near * near);
  }
  geometry.computeVertexNormals();
  const ground = mesh(geometry, 'sand', TONE.sand);
  ground.rotation.x = -Math.PI / 2;
  return ground;
}

/** A palm: trunk, a crown of fronds, and the writing cut into the bark. */
function palm(seed: number, inscribed: boolean): Group {
  const g = new Group();
  const height = 3.6 + rand(seed, 1) * 1.6;

  const trunk = mesh(new CylinderGeometry(0.13, 0.2, height, 9), 'trunk', TONE.palm);
  trunk.position.y = height / 2;
  trunk.rotation.z = (rand(seed, 2) - 0.5) * 0.16;
  g.add(trunk);

  for (let i = 0; i < 7; i += 1) {
    const frond = mesh(new BoxGeometry(2.1, 0.035, 0.34), 'frond', TONE.palm);
    const a = (i / 7) * Math.PI * 2 + rand(seed, 5);
    frond.position.set(Math.cos(a) * 0.95, height - 0.1 - rand(seed, i) * 0.2, Math.sin(a) * 0.95);
    frond.rotation.y = -a;
    frond.rotation.z = -0.32 - rand(seed, i + 3) * 0.2;
    g.add(frond);
  }

  if (inscribed) {
    // The notation, cut into the bark. Twelve or fifteen marks, repeating in a
    // different order each time, which is what makes them learnable.
    for (let row = 0; row < 6; row += 1) {
      for (let i = 0; i < 5; i += 1) {
        const tall = rand(seed + row, i) > 0.55;
        const cut = mesh(
          new BoxGeometry(0.055, tall ? 0.17 : 0.085, 0.03),
          'glyph',
          TONE.cut,
        );
        cut.position.set(-0.16 + i * 0.085, 0.85 + row * 0.3, 0.17);
        g.add(cut);
      }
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

  root.add(sand());

  // The wall on the fourth side. Far enough that it never resolves into a
  // building, and tall enough that it cannot be anything else.
  const wall = mesh(new BoxGeometry(340, 58, 2), 'wall', TONE.wall);
  wall.position.set(0, 29, 96);
  root.add(wall);

  // The line of palms. The inscribed one is nearest and at eye height.
  const trunks = new Group();
  for (let i = 0; i < 9; i += 1) {
    const p = palm(i, false);
    p.position.set(-14 + i * 3.6 + rand(i, 9) * 1.2, 0, 9 + rand(i, 4) * 9);
    p.scale.setScalar(0.9 + rand(i, 6) * 0.3);
    trunks.add(p);
  }
  root.add(trunks);

  // `record` is the writing cut into the trunks, and it is the lesson.
  const inscribed = palm(42, true);
  inscribed.position.set(-1.5, 0, 1.6);
  be(inscribed, 'record');
  root.add(inscribed);

  // `tally` is notches in a palm trunk — a different trunk, and a count.
  const counted = palm(17, false);
  counted.position.set(2.2, 0, 2.4);
  for (let i = 0; i < 11; i += 1) {
    const notch = mesh(new BoxGeometry(0.055, 0.02, 0.03), 'notch', TONE.cut);
    notch.position.set(-0.14 + (i % 6) * 0.06, 1.35 + Math.floor(i / 6) * 0.14, 0.17);
    counted.add(notch);
  }
  be(counted, 'tally');
  root.add(counted);

  // The white sky.
  //
  // Not a dome. A sphere around the camera has to be turned inside out to be
  // seen from within, and an inside-out sphere under a toon material shades
  // from its flipped normals — it rendered as a flat grey shell over the
  // whole room. The scene's background colour and the fog already make the
  // sky; this is only the surface a click can land on, laid flat and high up
  // where it reads as light rather than as a ceiling.
  const sky = mesh(new PlaneGeometry(400, 400), 'sky', TONE.sky);
  sky.rotation.x = Math.PI / 2;
  sky.position.y = 70;
  sky.userData[NO_OUTLINE] = true;
  be(sky, 'key-light');
  root.add(sky);

  // The gap between two palms, which is this room's window.
  const gap = mesh(new PlaneGeometry(1.1, 3.5), 'gap', TONE.far);
  gap.position.set(0.3, 1.75, 5.6);
  // Turned to face the camera. A plane seen from behind is culled, and its
  // outline hull is not — so the back of one is a dark slab across the view.
  gap.rotation.y = Math.PI;
  be(gap, 'aperture');
  root.add(gap);

  // A flat stone, swept clean.
  const slab = mesh(new BoxGeometry(1.5, 0.12, 1.0), 'slab', TONE.wall);
  slab.position.set(0.1, 0.06, 4.3);
  be(slab, 'table');
  root.add(slab);

  // The stoppered flask, on the stone.
  const flask = new Group();
  const belly = mesh(new SphereGeometry(0.1, 10, 8), 'flask', TONE.palm);
  belly.scale.set(1, 1.2, 0.6);
  belly.position.y = 0.22;
  const stopper = mesh(new CylinderGeometry(0.03, 0.035, 0.06, 8), 'stopper', TONE.cut);
  stopper.position.y = 0.36;
  flask.add(belly, stopper);
  flask.position.set(-0.35, 0.12, 4.2);
  be(flask, 'vessel');
  root.add(flask);

  // Two saddles set down together.
  const saddles = new Group();
  for (const [i, x] of [-0.3, 0.3].entries()) {
    const saddle = mesh(new SphereGeometry(0.3, 10, 7), 'saddle', TONE.palm);
    saddle.scale.set(1, 0.55, 1.5);
    saddle.position.set(x, 0.16, i * 0.12);
    saddles.add(saddle);
  }
  saddles.position.set(3.4, 0, 4.8);
  be(saddles, 'seat-for-two');
  root.add(saddles);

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

  // A watcher on the ridge, apart from the rest and facing the wrong way.
  const watcher = figure('nothing', TONE.cloth);
  watcher.position.set(9.5, 1.1, 16);
  watcher.rotation.y = 2.4;
  watcher.scale.setScalar(1.05);
  be(watcher, 'watchers-chair');
  root.add(watcher);

  // Sand, and what the wind has not taken: the ground itself, near enough to
  // crouch at, so `ground` is a thing and not the whole desert.
  const scoured = new Group();
  for (let i = 0; i < 14; i += 1) {
    const shard = mesh(new BoxGeometry(0.1, 0.02, 0.07), 'debris', TONE.dune);
    shard.position.set(-1.4 + rand(i, 21) * 2.8, 0.01, 2.2 + rand(i, 31) * 1.4);
    shard.rotation.y = rand(i, 41) * Math.PI;
    scoured.add(shard);
  }
  be(scoured, 'ground');
  root.add(scoured);

  // A map drawn in the sand.
  const map = new Group();
  for (let i = 0; i < 9; i += 1) {
    const line = mesh(new BoxGeometry(rand(i, 51) * 0.5 + 0.2, 0.008, 0.02), 'line', TONE.cut);
    line.position.set(1.2 + rand(i, 61) * 0.9, 0.012, 3.5 + rand(i, 71) * 0.7);
    line.rotation.y = rand(i, 81) * Math.PI;
    map.add(line);
  }
  be(map, 'house-model');
  root.add(map);

  // Sand carried across the room by a wind that never drops. Low and wide: it
  // is the air between you and the wall, which is what the room is about.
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
    // The camera looks toward +z, so the whole room is built on that side:
    // the first draft put the wall and every palm behind the player.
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
     * Hard ivory sun from almost overhead, and a warm bounce off the sand
     * rather than a cold fill — the shadows in a desert are the colour of the
     * ground, not of the sky.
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
     * Wind. The palms bend from the base and the veils move on the people,
     * while the wall at ninety-six metres does not move at all — which is
     * what sells it as being impossibly far away rather than merely large.
     */
    tick: (t, delta) => {
      for (const [i, palmTree] of trunks.children.entries()) {
        palmTree.rotation.z = Math.sin(t * 0.55 + i * 0.7) * 0.018;
      }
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
