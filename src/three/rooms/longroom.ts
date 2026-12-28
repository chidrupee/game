/**
 * The Long Room — nobody's account, and the only true one.
 *
 * Red velvet to the floor on both long walls. Four windows taller than a man,
 * black with October. The couches still hold the shape of people. On the
 * mahogany table: eight places laid, eight glasses, and the decanter standing
 * full on its tray in the middle of them.
 *
 * This is the only room with all twelve objects in it, because it is the only
 * room that is not an account and so has nothing to leave out. It is also the
 * only room nothing leaks out of: there is nowhere for a true room's objects
 * to be out of place.
 *
 * **Eight is the number, and it used to be nineteen.** This room was built for
 * an earlier version of the story with a soirée in it, and a soirée is exactly
 * what this house cannot have: the causeway floods at ten and the telephone
 * dies with it. Seven people came to dinner and Auguste made eight, and
 * nineteen glasses on the table was the loudest remaining piece of a story
 * that no longer exists.
 *
 * The decanter is the argument now. It stands full in the middle of eight
 * places at the end of an evening — which is wrong, and is the first thing in
 * the house that is wrong, and the reason is that he had stopped drinking a
 * month ago on his doctor's orders and whoever filled it did not know.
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
  SRGBColorSpace,
} from 'three';
import { NO_DRESS, NO_OUTLINE } from '@/engine/dress';
import { SPARES, paintingTexture, type Painting } from '../paintings';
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

/**
 * A grand piano, lid closed, because one glass is standing on it.
 *
 * The bent side is the silhouette the eye checks a piano against, so it is
 * stepped in nine slices rather than three blocks. Nine is the point at which
 * the outline stops reading as a staircase, and it costs nothing: the whole
 * instrument is still under forty triangles' worth of boxes.
 */
function piano(): Group {
  const g = new Group();

  const LEN = 2.4;
  const body = mesh(new BoxGeometry(0.9, 0.28, LEN), 'piano-body', TONE.mahogany);
  body.position.set(-0.26, 0.84, 0);
  g.add(body);

  // The bent side. Widest at the keyboard, tapering to the tail.
  for (let i = 0; i < 9; i += 1) {
    const along = i / 8;
    // A quarter-ellipse, which is near enough to how a grand is actually cut.
    const reach = 0.72 * Math.sqrt(Math.max(0, 1 - along * along * 0.86));
    const slice = mesh(new BoxGeometry(reach, 0.28, LEN / 9 + 0.01), 'piano-flank', TONE.mahogany);
    slice.position.set(0.19 + reach / 2, 0.84, -LEN / 2 + (i + 0.5) * (LEN / 9));
    g.add(slice);
    // The lid over that slice, a shade proud of the body.
    const lidSlice = mesh(new BoxGeometry(reach + 0.9, 0.05, LEN / 9 + 0.01), 'piano-lid', TONE.mahogany);
    lidSlice.position.set(0.19 + reach / 2 - 0.45, 0.995, slice.position.z);
    g.add(lidSlice);
  }

  // The rim, standing a centimetre above the lid all the way round. This is
  // what makes a closed grand look lacquered rather than merely dark.
  const rim = mesh(new BoxGeometry(0.06, 0.04, LEN), 'piano-rim', TONE.gild);
  rim.position.set(-0.69, 1.02, 0);
  g.add(rim);

  // The keyboard end: the fall, the keys, and a music desk standing folded.
  const cheek = mesh(new BoxGeometry(1.42, 0.16, 0.2), 'piano-cheek', TONE.mahogany);
  cheek.position.set(0.04, 0.9, -LEN / 2 - 0.12);
  g.add(cheek);
  const keys = mesh(new BoxGeometry(1.24, 0.045, 0.3), 'keys', TONE.ivory);
  keys.position.set(0.02, 0.88, -LEN / 2 - 0.02);
  g.add(keys);
  const sharps = mesh(new BoxGeometry(1.18, 0.03, 0.17), 'sharps', TONE.night);
  sharps.position.set(0.02, 0.915, -LEN / 2 - 0.07);
  g.add(sharps);
  const desk = mesh(new BoxGeometry(1.1, 0.42, 0.03), 'music-desk', TONE.mahogany);
  desk.position.set(0.02, 1.2, -LEN / 2 + 0.16);
  desk.rotation.x = -0.18;
  g.add(desk);

  // Three legs, tapered, and the pedal lyre under the keyboard end.
  for (const [x, z] of [[-0.62, -1.02], [0.72, -1.02], [-0.2, 1.06]] as const) {
    const leg = mesh(new CylinderGeometry(0.075, 0.045, 0.72, 8), 'piano-leg', TONE.mahogany);
    leg.position.set(x, 0.36, z);
    g.add(leg);
    const castor = mesh(new CylinderGeometry(0.05, 0.05, 0.05, 8), 'castor', TONE.gild);
    castor.position.set(x, 0.025, z);
    g.add(castor);
  }
  const lyre = mesh(new BoxGeometry(0.22, 0.34, 0.05), 'lyre', TONE.mahogany);
  lyre.position.set(0.02, 0.47, -LEN / 2 + 0.3);
  g.add(lyre);
  for (const x of [-0.05, 0.05]) {
    const pedal = mesh(new BoxGeometry(0.05, 0.02, 0.16), 'pedal', TONE.gild);
    pedal.position.set(0.02 + x, 0.3, -LEN / 2 + 0.38);
    g.add(pedal);
  }

  return g;
}

/**
 * A picture on the wall of the real house.
 *
 * Two of the gods did not go into the Hall of the Nine, and these are them.
 * They hang here as ordinary pictures: no lamp, no brass plate, nothing to
 * say they are anything but what a shipowner buys. Hermes is the one that
 * hangs a half inch out of true.
 */
function picture(painting: Painting, height: number): Group {
  const g = new Group();
  const width = height * 0.74;

  for (const [w, h, x, y] of [
    [width + 0.16, 0.08, 0, height / 2 + 0.04],
    [width + 0.16, 0.08, 0, -height / 2 - 0.04],
    [0.08, height + 0.16, -width / 2 - 0.04, 0],
    [0.08, height + 0.16, width / 2 + 0.04, 0],
  ] as const) {
    const moulding = mesh(new BoxGeometry(w, h, 0.09), 'picture-frame', TONE.gild);
    moulding.position.set(x, y, 0);
    g.add(moulding);
  }

  const ground = mesh(new PlaneGeometry(width, height), 'picture-ground', TONE.night);
  ground.position.z = 0.015;
  ground.userData[NO_OUTLINE] = true;
  g.add(ground);

  const w = Math.min(width - 0.14, (height - 0.2) * painting.ratio);
  const surface = new MeshBasicMaterial({ transparent: true, toneMapped: false, opacity: 0 });
  const figurePlane = new Mesh(new PlaneGeometry(w, w / painting.ratio), surface);
  paintingTexture(painting, (texture) => {
    texture.colorSpace = SRGBColorSpace;
    surface.map = texture;
    surface.opacity = 1;
    surface.needsUpdate = true;
  });
  figurePlane.name = `painting:${painting.file}`;
  figurePlane.position.z = 0.04;
  figurePlane.userData[NO_DRESS] = true;
  g.add(figurePlane);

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

  /**
   * The parquet, scuffed in one place.
   *
   * Two things were wrong with this. It sat at y = 0.005 with a thickness of
   * 4 mm, so its underside was within 3 mm of the floor plane and the two
   * fought for depth — the floor flickered wherever a mark lay on it. And it
   * was laid at z = 2.4 to 3.5, which is directly under the dining table, so
   * the only thing a player could see of it was a dark smear in the shadow
   * under the table, which looks like a mistake rather than like evidence.
   *
   * It is clear of the table now, between the table and the couch where a
   * person would actually cross, and it sits high enough off the parquet to
   * own its own pixels.
   */
  const scuff = new Group();
  for (let i = 0; i < 9; i += 1) {
    const mark = mesh(new BoxGeometry(0.34 + rand(i, 3) * 0.36, 0.01, 0.045), 'scuff', TONE.mahogany);
    mark.position.set(-2.1 + rand(i, 5) * 1.5, 0.016, -1.3 + rand(i, 7) * 1.5);
    // Roughly parallel, the way a set of drag marks is: somebody moved
    // something heavy, in one direction, more than once.
    mark.rotation.y = 0.5 + (rand(i, 9) - 0.5) * 0.22;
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
  //
  // Built as pleats rather than as one fall. A single tapering section reads
  // as a pillar at any distance — which is what this room looked like for two
  // builds, a drawing room with ten red columns in it. Velvet is legible only
  // through the alternation of a lit face and a dark gather beside it, so each
  // curtain is seven narrow boxes of varying depth, and the depth is what the
  // light catches.
  const curtains = new Group();
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 5; i += 1) {
      const atZ = -9 + i * 4.4;
      for (let pleat = 0; pleat < 7; pleat += 1) {
        const deep = rand(i * 7 + pleat, 3) * 0.1;
        const fall = mesh(new BoxGeometry(0.13 + deep, 4.2, 0.17), 'curtain', TONE.velvet);
        fall.position.set(
          side * (WIDTH / 2 - 0.09 - deep / 2),
          2.1,
          atZ - 0.54 + pleat * 0.18,
        );
        // A slight splay at the hem, which is where a floor-length curtain
        // stops being a flat thing hanging and starts being cloth.
        fall.rotation.z = side * (rand(i * 7 + pleat, 5) - 0.5) * 0.03;
        curtains.add(fall);
      }

      // A pelmet, so the falls have somewhere to hang from.
      const pelmet = mesh(new BoxGeometry(0.3, 0.42, 1.5), 'pelmet', TONE.velvet);
      pelmet.position.set(side * (WIDTH / 2 - 0.14), 4.34, atZ);
      curtains.add(pelmet);
      const rod = mesh(new CylinderGeometry(0.03, 0.03, 1.6, 8), 'rod', TONE.gild);
      rod.rotation.x = Math.PI / 2;
      rod.position.set(side * (WIDTH / 2 - 0.08), 4.18, atZ);
      curtains.add(rod);
    }
  }
  be(curtains, 'drape');
  root.add(curtains);

  // The mahogany table, eight places, and the decanter in the middle of them.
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

  // Eight places, four down each side, each with its glass and the ghost of a
  // setting. Laid rather than scattered: a table somebody got up from.
  const places = new Group();
  for (let i = 0; i < 8; i += 1) {
    const side = i < 4 ? -1 : 1;
    const along = 1.5 - 1.5 + (i % 4) * 1.0;

    const glass = flute(TONE.glass);
    glass.position.set(side * 0.62, 0.8, along);
    places.add(glass);

    // A plate, and the knife beside it. Nobody counts glasses on an empty
    // table; they count places, and a place is a plate with things round it.
    const plate = mesh(new CylinderGeometry(0.13, 0.13, 0.015, 16), 'plate', TONE.plaster);
    plate.position.set(side * 0.33, 0.795, along);
    places.add(plate);
    const knife = mesh(new BoxGeometry(0.018, 0.006, 0.17), 'cutlery', TONE.glass);
    knife.position.set(side * 0.17, 0.79, along);
    places.add(knife);

    // The chair, pushed back from it. Eight chairs is how the room says eight.
    const seat = mesh(new BoxGeometry(0.4, 0.06, 0.38), 'dining-seat', TONE.velvet);
    seat.position.set(side * 1.45, 0.45, along);
    places.add(seat);
    const chairBack = mesh(new BoxGeometry(0.06, 0.56, 0.38), 'dining-back', TONE.mahogany);
    chairBack.position.set(side * 1.65, 0.75, along);
    places.add(chairBack);
    for (const z of [-1, 1] as const) {
      for (const x of [-1, 1] as const) {
        const leg = mesh(new CylinderGeometry(0.02, 0.02, 0.45, 6), 'dining-leg', TONE.mahogany);
        leg.position.set(side * 1.45 + x * 0.17, 0.225, along + z * 0.16);
        places.add(leg);
      }
    }
  }
  places.position.z = 1.5;
  be(places, 'tally');
  root.add(places);

  // The piano, lid closed. It carries nothing now: the glass that used to
  // stand on it was the twentieth of nineteen, and there is no nineteen.
  const grand = piano();
  grand.position.set(2.9, 0, 5.4);
  grand.rotation.y = -0.5;
  root.add(grand);

  // The sealed schedule, stitched into the back of the deed and lying beside
  // it under a cover sheet. This is `record`.
  const schedule = new Group();
  const cover = mesh(new BoxGeometry(0.26, 0.01, 0.36), 'cover-sheet', TONE.plaster);
  cover.position.y = 0.825;
  schedule.add(cover);
  const inner = mesh(new BoxGeometry(0.24, 0.012, 0.34), 'schedule', TONE.ivory);
  inner.position.set(0.02, 0.815, 0.015);
  inner.rotation.y = 0.07;
  schedule.add(inner);
  const seal = mesh(new CylinderGeometry(0.022, 0.022, 0.006, 10), 'seal', TONE.velvet);
  seal.position.set(-0.07, 0.832, -0.1);
  schedule.add(seal);
  schedule.position.set(0.42, 0, 0.1);
  be(schedule, 'record');
  root.add(schedule);

  // The decanter, standing full on its tray in the middle of eight places at
  // the end of an evening. This is `vessel`, and it is the first thing in the
  // house that is wrong.
  const service = new Group();
  const tray = mesh(new BoxGeometry(0.42, 0.015, 0.3), 'tray', TONE.gild);
  tray.position.y = 0.808;
  service.add(tray);
  const belly = mesh(new CylinderGeometry(0.075, 0.095, 0.17, 14), 'decanter', TONE.glass);
  belly.position.y = 0.9;
  service.add(belly);
  const neck = mesh(new CylinderGeometry(0.028, 0.045, 0.1, 12), 'decanter-neck', TONE.glass);
  neck.position.y = 1.03;
  service.add(neck);
  // Filled to the shoulder, and nobody has poured from it all evening.
  const wine = mesh(new CylinderGeometry(0.068, 0.088, 0.13, 14), 'wine', TONE.velvet);
  wine.position.y = 0.885;
  service.add(wine);
  // The stopper, out, lying on the tray beside it.
  const stopper = mesh(new CylinderGeometry(0.026, 0.034, 0.05, 10), 'stopper', TONE.glass);
  stopper.rotation.z = Math.PI / 2;
  stopper.position.set(0.15, 0.84, 0.07);
  service.add(stopper);
  service.position.set(0, 0, 1.5);
  be(service, 'vessel');
  root.add(service);

  // The crystal chandelier, lit, with nobody under it.
  const { group: light, flames } = chandelier();
  // Over the near end of the table rather than the middle of the room. At
  // z = 1 it was eleven metres from where the player arrives, which made the
  // one lit thing in the house a bright speck at the far end of a dark box.
  light.position.set(0, HEIGHT - 1.0, -3.4);
  be(light, 'key-light');
  root.add(light);

  // The plush velvet couch, still holding the shape of people.
  //
  // The rolled arms are the whole of why this now reads as a couch: a padded
  // seat between two boxes is a bench, and the eye finds the curve of an arm
  // before it finds anything else about a piece of upholstery.
  const couch = new Group();
  const frameRail = mesh(new BoxGeometry(2.24, 0.14, 0.9), 'couch-rail', TONE.mahogany);
  frameRail.position.y = 0.33;
  couch.add(frameRail);

  // Two cushions, not one slab, with the join between them off centre.
  for (const [i, x] of [-0.53, 0.55].entries()) {
    const cushion = mesh(new BoxGeometry(1.02, 0.22, 0.8), 'couch-cushion', TONE.velvet);
    cushion.position.set(x, 0.51, 0.01);
    cushion.rotation.z = (i === 0 ? 1 : -1) * 0.012;
    couch.add(cushion);
  }

  // A buttoned back: the panel, then the buttons sunk into it.
  const backRest = mesh(new BoxGeometry(2.1, 0.72, 0.18), 'couch-back', TONE.velvet);
  backRest.position.set(0, 0.8, -0.35);
  backRest.rotation.x = -0.1;
  couch.add(backRest);
  for (let i = 0; i < 10; i += 1) {
    const button = mesh(new SphereGeometry(0.028, 6, 5), 'button', TONE.mahogany);
    button.position.set(-0.76 + (i % 5) * 0.38, 0.66 + Math.floor(i / 5) * 0.3, -0.27);
    couch.add(button);
  }

  for (const x of [-1, 1]) {
    // The roll, lying along the arm, and a pad under it.
    const roll = mesh(new CylinderGeometry(0.15, 0.15, 0.84, 10), 'couch-roll', TONE.velvet);
    roll.rotation.x = Math.PI / 2;
    roll.position.set(x * 1.04, 0.69, 0);
    couch.add(roll);
    const arm = mesh(new BoxGeometry(0.19, 0.32, 0.84), 'couch-arm', TONE.velvet);
    arm.position.set(x * 1.04, 0.44, 0);
    couch.add(arm);
  }

  // Turned feet, short, so the whole thing sits on the parquet rather than
  // growing out of it.
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    const foot = mesh(new CylinderGeometry(0.035, 0.05, 0.26, 7), 'couch-foot', TONE.mahogany);
    foot.position.set(x * 0.98, 0.13, z * 0.36);
    couch.add(foot);
  }

  // Two dents, which is the whole point of mentioning the couch at all.
  for (const x of [-0.5, 0.52]) {
    const dent = mesh(new SphereGeometry(0.3, 10, 6), 'dent', TONE.mahogany);
    dent.scale.set(1, 0.1, 0.84);
    dent.position.set(x, 0.59, 0.02);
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

  // Ares, on the right-hand wall. Scenery: the god of doing it rather than
  // arranging it, hanging in the room where it was announced.
  const ares = picture(SPARES[0]!, 1.5);
  ares.position.set(WIDTH / 2 - 0.1, 2.3, -4.6);
  ares.rotation.y = -Math.PI / 2;
  pickable(ares, { pick: 'painting', label: SPARES[0]!.plate, painting: SPARES[0]!.file });
  root.add(ares);

  // Hermes, on the left-hand wall, hanging a half inch out of true — and
  // Sheet 1 of the plans pushed in behind it against the plaster. Messenger,
  // and the god of thieves. This is `house-model`: the house as a drawing,
  // which is the only form of it anybody in this game is allowed to hold.
  const outOfTrue = new Group();
  const hermes = picture(SPARES[1]!, 1.5);
  hermes.rotation.z = 0.035;
  outOfTrue.add(hermes);
  // The corner of the sheet, showing behind the lower edge. The slack wire
  // above it is what the player is told to look for.
  const sheet = mesh(new BoxGeometry(0.44, 0.3, 0.008), 'plan-sheet', TONE.plaster);
  sheet.position.set(0.18, -0.64, -0.03);
  sheet.rotation.z = -0.14;
  outOfTrue.add(sheet);
  const wire = mesh(new BoxGeometry(0.006, 0.34, 0.006), 'wire', TONE.mahogany);
  wire.position.set(-0.04, 0.9, -0.02);
  wire.rotation.z = 0.5;
  outOfTrue.add(wire);
  outOfTrue.position.set(-WIDTH / 2 + 0.1, 2.3, 7.4);
  outOfTrue.rotation.y = Math.PI / 2;
  be(outOfTrue, 'house-model');
  root.add(outOfTrue);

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
     * Nothing else moves: eight glasses standing exactly where they were put,
     * and a full decanter among them, is the whole evidence of the room.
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
