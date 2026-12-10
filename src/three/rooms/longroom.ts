/**
 * The Long Room — nobody's account, and the only true one.
 *
 * Red velvet to the floor on both long walls. Four windows taller than a man,
 * black with October. The couches still hold the shape of people. On the
 * mahogany table: nineteen glasses, counted. And one more on the closed lid of
 * the piano, half full and still.
 *
 * This is the only room with all twelve objects in it, because it is the only
 * room that is not an account and so has nothing to leave out. It is also the
 * only room nothing leaks out of: there is nowhere for a true room's objects
 * to be out of place.
 *
 * The twentieth glass is the whole of this room's argument. Nineteen guests,
 * nineteen glasses on the table, and one apart with her initials on the foot —
 * which means whoever was in the drawing room all evening, their glass is not
 * that one.
 */

import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
} from 'three';
import { NO_OUTLINE } from '@/engine/dress';
import { flute, mesh, motes, pickable, rand, type Pickable, type RoomBuild } from '../kit';

const TONE = {
  gild: 0xd8b25e,
  crystal: 0xfff4d8,
  velvet: 0x6b1d20,
  mahogany: 0x5a3119,
  parquet: 0x8a6136,
  plaster: 0xe8dcc0,
  night: 0x0b0d14,
  glass: 0xf4ecd8,
  ivory: 0xf2ead6,
} as const;

const WIDTH = 11;
const LENGTH = 26;
const HEIGHT = 5.2;

/**
 * The chandelier: a ring of candles and a great deal of cut glass.
 *
 * Returns the flames alongside it, because flickering them in step would
 * read as the whole fitting pulsing. They have to be out of phase.
 */
function chandelier(): { group: Group; flames: Mesh[] } {
  const g = new Group();
  const flames: Mesh[] = [];

  const stem = mesh(new CylinderGeometry(0.03, 0.03, 1.1, 6), 'stem', TONE.gild);
  stem.position.y = 0.55;
  g.add(stem);

  for (const [tier, radius] of [[0, 0.9], [1, 0.62], [2, 0.34]] as const) {
    const hoop = mesh(new CylinderGeometry(radius, radius, 0.035, 20, 1, true), 'hoop', TONE.gild);
    hoop.position.y = -tier * 0.26;
    g.add(hoop);

    const candles = 10 - tier * 2;
    for (let i = 0; i < candles; i += 1) {
      const a = (i / candles) * Math.PI * 2;
      const candle = mesh(new CylinderGeometry(0.022, 0.022, 0.17, 6), 'candle', TONE.ivory);
      candle.position.set(Math.cos(a) * radius, -tier * 0.26 + 0.1, Math.sin(a) * radius);
      g.add(candle);

      const flame = mesh(new SphereGeometry(0.03, 6, 5), 'flame', 0xffeeb0);
      flame.scale.set(1, 1.7, 1);
      flames.push(flame);
      flame.position.set(Math.cos(a) * radius, -tier * 0.26 + 0.23, Math.sin(a) * radius);
      flame.userData[NO_OUTLINE] = true;
      g.add(flame);

      // The drops. Half the reason a chandelier reads as one.
      const drop = mesh(new SphereGeometry(0.035, 5, 4), 'drop', TONE.crystal);
      drop.scale.set(1, 1.9, 1);
      drop.position.set(Math.cos(a) * (radius + 0.06), -tier * 0.26 - 0.16, Math.sin(a) * (radius + 0.06));
      g.add(drop);
    }
  }

  return { group: g, flames };
}

/** A grand piano, lid closed, because one glass is standing on it. */
function piano(): Group {
  const g = new Group();

  const body = mesh(new BoxGeometry(1.5, 0.26, 2.4), 'piano-body', TONE.mahogany);
  body.position.y = 0.84;
  g.add(body);

  // The curved flank, roughed in with three blocks rather than a spline: at
  // this distance the silhouette is all that survives anyway.
  for (const [i, [w, z, x]] of ([[1.1, 0.4, 0.42], [0.8, 1.1, 0.62], [0.5, 1.6, 0.72]] as const).entries()) {
    const flank = mesh(new BoxGeometry(w, 0.26, 0.6), 'piano-flank', TONE.mahogany);
    flank.position.set(x - i * 0.06, 0.84, z);
    g.add(flank);
  }

  const lid = mesh(new BoxGeometry(1.46, 0.05, 2.36), 'piano-lid', TONE.mahogany);
  lid.position.y = 0.99;
  g.add(lid);

  const keys = mesh(new BoxGeometry(1.3, 0.05, 0.3), 'keys', TONE.ivory);
  keys.position.set(0, 0.86, -1.26);
  g.add(keys);

  for (const [x, z] of [[-0.6, -1.0], [0.6, -1.0], [0, 1.5]] as const) {
    const leg = mesh(new CylinderGeometry(0.06, 0.05, 0.72, 6), 'piano-leg', TONE.mahogany);
    leg.position.set(x, 0.36, z);
    g.add(leg);
  }

  return g;
}

export function buildLongRoom(entries: readonly Pickable[]): RoomBuild {
  const root = new Group();
  root.name = 'soiree';
  const be = (node: Object3D, id: string): Object3D => {
    const entry = entries.find((e) => e.pick === id);
    if (entry) pickable(node, entry);
    return node;
  };

  // Parquet, scuffed in one place.
  const floor = mesh(new PlaneGeometry(WIDTH, LENGTH), 'floor', TONE.parquet);
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);

  const scuff = new Group();
  for (let i = 0; i < 7; i += 1) {
    const mark = mesh(new BoxGeometry(0.3 + rand(i, 3) * 0.3, 0.004, 0.06), 'scuff', TONE.mahogany);
    mark.position.set(-1.2 + rand(i, 5) * 1.4, 0.005, 2.4 + rand(i, 7) * 1.1);
    mark.rotation.y = rand(i, 9) * Math.PI;
    scuff.add(mark);
  }
  be(scuff, 'ground');
  root.add(scuff);

  for (const side of [-1, 1] as const) {
    const wall = mesh(new PlaneGeometry(LENGTH, HEIGHT), 'wall', TONE.plaster);
    wall.rotation.y = side * -(Math.PI / 2);
    wall.position.set((side * WIDTH) / 2, HEIGHT / 2, 0);
    root.add(wall);
  }
  const back = mesh(new PlaneGeometry(WIDTH, HEIGHT), 'back', TONE.plaster);
  back.position.set(0, HEIGHT / 2, LENGTH / 2);
  back.rotation.y = Math.PI;
  root.add(back);

  // The painted ceiling, and the gilt cartouche over the piano with the year
  // on it. The only date anywhere in this house a guest could read.
  const ceiling = new Group();
  const plaster = mesh(new PlaneGeometry(WIDTH, LENGTH), 'ceiling', TONE.plaster);
  plaster.rotation.x = Math.PI / 2;
  plaster.userData[NO_OUTLINE] = true;
  ceiling.add(plaster);
  const cartouche = mesh(new BoxGeometry(1.2, 0.06, 0.8), 'cartouche', TONE.gild);
  cartouche.position.set(2.6, -0.05, 5.4);
  ceiling.add(cartouche);
  ceiling.position.y = HEIGHT;
  be(ceiling, 'ceiling');
  root.add(ceiling);

  // Four windows, taller than a man, black with October.
  const windows = new Group();
  for (let i = 0; i < 4; i += 1) {
    const pane = mesh(new PlaneGeometry(1.3, 3.1), 'pane', TONE.night);
    pane.position.set(-WIDTH / 2 + 0.08, 1.9, -7.5 + i * 4.2);
    pane.rotation.y = Math.PI / 2;
    windows.add(pane);

    const bar = mesh(new BoxGeometry(0.06, 3.2, 0.06), 'bar', TONE.plaster);
    bar.position.set(-WIDTH / 2 + 0.12, 1.9, -7.5 + i * 4.2);
    windows.add(bar);
  }
  be(windows, 'aperture');
  root.add(windows);

  // Red velvet to the floor, on both long walls.
  const curtains = new Group();
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 5; i += 1) {
      // Flattened against the wall. At a round section they read as pillars,
      // which is the opposite of velvet.
      const fall = mesh(new CylinderGeometry(0.34, 0.42, 4.2, 10, 1, true), 'curtain', TONE.velvet);
      fall.scale.set(0.42, 1, 1);
      fall.position.set(side * (WIDTH / 2 - 0.16), 2.1, -9 + i * 4.4);
      curtains.add(fall);

      // A pelmet, so the fall has somewhere to hang from.
      const pelmet = mesh(new BoxGeometry(0.26, 0.4, 0.95), 'pelmet', TONE.velvet);
      pelmet.position.set(side * (WIDTH / 2 - 0.16), 4.3, -9 + i * 4.4);
      curtains.add(pelmet);
    }
  }
  be(curtains, 'drape');
  root.add(curtains);

  // The mahogany table, and nineteen glasses, counted.
  const table = new Group();
  const top = mesh(new BoxGeometry(2.3, 0.08, 5.0), 'table-top', TONE.mahogany);
  top.position.y = 0.76;
  table.add(top);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const leg = mesh(new CylinderGeometry(0.07, 0.09, 0.76, 8), 'table-leg', TONE.mahogany);
      leg.position.set(x * 1.0, 0.38, z * 2.2);
      table.add(leg);
    }
  }
  table.position.set(0, 0, 1.5);
  be(table, 'table');
  root.add(table);

  const nineteen = new Group();
  for (let i = 0; i < 19; i += 1) {
    const glass = flute(TONE.glass);
    glass.position.set(
      -0.85 + (i % 4) * 0.56,
      0.8,
      1.5 - 2.0 + Math.floor(i / 4) * 0.82 + rand(i, 11) * 0.12,
    );
    nineteen.add(glass);
  }
  be(nineteen, 'tally');
  root.add(nineteen);

  // The piano, and the twentieth glass on its closed lid.
  const grand = piano();
  grand.position.set(2.9, 0, 5.4);
  grand.rotation.y = -0.5;
  be(grand, 'record');
  root.add(grand);

  const lone = flute(TONE.glass);
  lone.position.set(2.9, 1.01, 5.4);
  lone.scale.setScalar(1.08);
  be(lone, 'vessel');
  root.add(lone);

  // The crystal chandelier, lit, with nobody under it.
  const { group: light, flames } = chandelier();
  light.position.set(0, HEIGHT - 1.0, 1.0);
  be(light, 'key-light');
  root.add(light);

  // The plush velvet couch, still holding the shape of people.
  const couch = new Group();
  const seat = mesh(new BoxGeometry(2.1, 0.34, 0.82), 'couch-seat', TONE.velvet);
  seat.position.y = 0.42;
  couch.add(seat);
  const backRest = mesh(new BoxGeometry(2.1, 0.7, 0.2), 'couch-back', TONE.velvet);
  backRest.position.set(0, 0.78, -0.33);
  couch.add(backRest);
  for (const x of [-1, 1]) {
    const arm = mesh(new BoxGeometry(0.2, 0.44, 0.82), 'couch-arm', TONE.velvet);
    arm.position.set(x * 1.05, 0.56, 0);
    couch.add(arm);
  }
  // Two dents, which is the whole point of mentioning the couch at all.
  for (const x of [-0.5, 0.52]) {
    const dent = mesh(new SphereGeometry(0.3, 10, 6), 'dent', TONE.mahogany);
    dent.scale.set(1, 0.16, 0.9);
    dent.position.set(x, 0.58, 0.02);
    couch.add(dent);
  }
  couch.position.set(-3.1, 0, -2.2);
  couch.rotation.y = 0.5;
  be(couch, 'seat-for-two');
  root.add(couch);

  // The chair turned to face the room.
  const chair = new Group();
  const chairSeat = mesh(new BoxGeometry(0.52, 0.08, 0.5), 'chair-seat', TONE.velvet);
  chairSeat.position.y = 0.46;
  chair.add(chairSeat);
  const chairBack = mesh(new BoxGeometry(0.52, 0.62, 0.08), 'chair-back', TONE.mahogany);
  chairBack.position.set(0, 0.8, -0.22);
  chair.add(chairBack);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    const leg = mesh(new CylinderGeometry(0.022, 0.022, 0.46, 6), 'chair-leg', TONE.mahogany);
    leg.position.set(x * 0.22, 0.23, z * 0.21);
    chair.add(leg);
  }
  chair.position.set(3.4, 0, -3.4);
  chair.rotation.y = 2.5;
  be(chair, 'watchers-chair');
  root.add(chair);

  // The mahogany model of the house, on its own stand by the back wall.
  const model = new Group();
  const stand = mesh(new BoxGeometry(1.0, 0.8, 0.8), 'model-stand', TONE.mahogany);
  stand.position.y = 0.4;
  model.add(stand);
  const ground = mesh(new BoxGeometry(1.1, 0.06, 0.9), 'model-ground', TONE.mahogany);
  ground.position.y = 0.83;
  model.add(ground);
  const house = mesh(new BoxGeometry(0.66, 0.44, 0.52), 'model-house', TONE.plaster);
  house.position.y = 1.08;
  model.add(house);
  const roof = mesh(new BoxGeometry(0.7, 0.14, 0.56), 'model-roof', TONE.mahogany);
  roof.position.y = 1.37;
  model.add(roof);
  const conservatory = mesh(new BoxGeometry(0.3, 0.2, 0.28), 'model-conservatory', TONE.crystal);
  conservatory.position.set(0.44, 0.96, 0.1);
  model.add(conservatory);
  model.position.set(-3.6, 0, 7.4);
  be(model, 'house-model');
  root.add(model);

  // Dust in the warm air under the chandelier, drifting up and across. The
  // room was left in a hurry twenty minutes ago; this is what that looks like.
  // Dim and few. Dust is something you notice in a shaft of light and not
  // otherwise; anything brighter than this is weather.
  const dust = motes({
    count: 90,
    box: [9, 4, 16],
    size: 0.03,
    colour: 0x8a6a42,
    opacity: 0.26,
    seed: 61,
  });
  dust.points.position.set(0, 2.5, -4);
  root.add(dust.points);

  return {
    root,
    range: [-11, 0.4],
    eye: 1.66,
    start: -10,
    lookY: 1.4,
    fov: 60,
    sky: 0x1a120e,
    fog: { colour: 0x241410, near: 18, far: 44 },
    // Eleven metres across, and you may cross it. This is the one room that
    // is simply a room, so it is the one you can walk about properly.
    span: [-3.6, 3.6],
    /**
     * Amber from the chandelier in the middle of the room, and cold October
     * moonlight coming diagonally through the four tall windows. Where the two
     * meet on the parquet is the only part of this house that looks warm.
     */
    glow: { strength: 0.6, vignette: 0.45 },
    lights: {
      ambient: 0.34,
      ambientColour: 0x2a1b12,
      key: { colour: 0xffc473, intensity: 0.68, at: [0, 5.4, -3] },
      rim: { colour: 0x7f9fd6, intensity: 0.2, at: [-9, 1.8, -2] },
      hemisphere: { sky: 0x3a2a1c, ground: 0x120c08, intensity: 0.2 },
    },
    /**
     * Twenty-four candles, each on its own phase, and the dust they light.
     * Nothing else moves: nineteen glasses standing exactly where they were
     * put is the whole evidence of the room.
     */
    tick: (t, delta) => {
      for (const [i, flame] of flames.entries()) {
        const beat = t * (6 + (i % 5)) + i * 1.7;
        flame.scale.set(1 + Math.sin(beat) * 0.1, 1.7 + Math.sin(beat * 1.3) * 0.26, 1);
      }
      dust.drift(delta, [0.1, 0.05, 0.03]);
    },
  };
}
