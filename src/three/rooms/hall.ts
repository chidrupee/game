/**
 * The Hall of the Nine — Theodora's account.
 *
 * Black marble veined gold, a fountain running into a basin with no outlet you
 * can see, and nine paintings the size of doors: nine gods, each lit from
 * below by its own lamp, each with its name cut into brass under it.
 *
 * Nine paintings. Nobody in the game ever says why there are nine, and the
 * room is named for them, and she built it. That is the whole of what this
 * account admits, and it admits it the way she does — in the architecture,
 * never out loud. **She hung gods where the names should have been.**
 *
 * There are no statues in this house. There were, once, and they were wrong:
 * a carved figure with its head bowed is a room apologising, and she has never
 * apologised for anything. A commissioned painting of a god is what a person
 * does instead — it is expensive, it is beautiful, it is about somebody else,
 * and it hangs in the place a memorial would have gone.
 *
 * Hades is at the head of the hall, facing the fountain. He is the only god in
 * the room with anything to do with what she actually did.
 *
 * The tenth frame is empty. It hangs facing the other nine.
 *
 * The one thing this room is missing is a window. `aperture` is the object her
 * account drops: nothing can be seen in or out of what she built.
 */

import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  RingGeometry,
  SphereGeometry,
  SRGBColorSpace,
} from 'three';
import { NO_DRESS, NO_OUTLINE } from '@/engine/dress';
import { PAINTINGS, paintingTexture, plateTexture, type Painting } from '../paintings';
import { mesh, pickable, rand, type Pickable, type RoomBuild } from '../kit';

const TONE = {
  /** Darker than it was. The old marble was lit for carved stone and read as a bathroom. */
  marble: 0x100f0d,
  vein: 0x3b3121,
  floor: 0x0a0908,
  stone: 0x6f6757,
  gold: 0xb8862f,
  brass: 0xa98643,
  water: 0x3f6b63,
  iron: 0x2a2724,
  frame: 0x6d5120,
  /** Behind every cutout. A painting hung on nothing is a hole in the wall. */
  gesso: 0x120e0a,
} as const;

const WIDTH = 13;
// Shortened from forty. At forty, the head of the hall was thirty-six metres
// from where the player arrives, and Hades — the one painting in here that has
// to be seen — was ninety pixels of dark blue behind a fountain.
const LENGTH = 32;
const HEIGHT = 11;

/**
 * How big a canvas is, given the shape of what goes in it.
 *
 * Not one format for all nine. The gods are supplied as cutouts and no two of
 * them are the same shape — Poseidon is half as tall as he is wide, Nyx is the
 * other way about — and a fixed portrait frame leaves the wide ones floating
 * in two square metres of empty ground, which is what the first hang looked
 * like. So the frame is cut to the figure: a constant margin round the
 * picture, and a deeper one at the foot where a plate would be read from.
 *
 * The figure is sized to whichever of its two dimensions runs out first, so a
 * tall god and a wide god end up about as *present* as each other on the wall,
 * which is what matters in a room where the count is the clue.
 */
function canvasFor(ratio: number): { w: number; h: number; fw: number; fh: number } {
  const fh = ratio <= 1 ? 2.4 : Math.min(2.4, 2.3 / ratio);
  const fw = fh * ratio;
  return { w: fw + 0.3, h: fh + 0.5, fw, fh };
}

/**
 * A hung painting: frame, gesso ground, the figure, a brass plate, and a lamp
 * throwing light up the canvas from a hood above it.
 *
 * The frame is a fixed portrait format rather than cut to the picture, because
 * the pictures are cutouts with transparency and no two have the same shape. A
 * frame cut to a cutout is a frame cut to the outline of a god's raised arm.
 *
 * Returns the glow mesh as well, so the room can gutter the lamps.
 */
function hung(painting: Painting | null, seed: number): { group: Group; glow: Mesh } {
  const g = new Group();

  // An empty frame takes the format of a tall one, because an empty frame has
  // to look like a frame somebody meant to fill.
  const cut = canvasFor(painting ? painting.ratio : 0.78);

  // The frame: four mouldings rather than one slab, so the corners catch the
  // lamp and the thing reads as carved and gilded.
  const outerW = cut.w + 0.34;
  const outerH = cut.h + 0.34;
  for (const [w, h, x, y] of [
    [outerW, 0.17, 0, outerH / 2 - 0.085],
    [outerW, 0.17, 0, -outerH / 2 + 0.085],
    [0.17, outerH, -outerW / 2 + 0.085, 0],
    [0.17, outerH, outerW / 2 - 0.085, 0],
  ] as const) {
    const moulding = mesh(new BoxGeometry(w, h, 0.16), 'frame', TONE.frame);
    moulding.position.set(x, y, 0);
    g.add(moulding);
  }

  // The ground. Dressed like everything else, because it is gesso on board and
  // not a photograph — it is *meant* to take the room's colour.
  const ground = mesh(new PlaneGeometry(cut.w, cut.h), 'gesso', TONE.gesso);
  ground.position.z = 0.02;
  ground.userData[NO_OUTLINE] = true;
  g.add(ground);

  if (painting) {
    const { fw: w, fh: h } = cut;

    const surface = new MeshBasicMaterial({ transparent: true, toneMapped: false, opacity: 0 });
    const figurePlane = new Mesh(new PlaneGeometry(w, h), surface);
    // Transparent until the file arrives, so a missing painting is an empty
    // frame rather than a white rectangle.
    paintingTexture(painting, (texture) => {
      texture.colorSpace = SRGBColorSpace;
      surface.map = texture;
      surface.opacity = 1;
      surface.needsUpdate = true;
    });
    figurePlane.name = `painting:${painting.file}`;
    // Clear of the ground, and clear of the frame's own 16 cm depth.
    // Sat up off the centre line by half the extra foot margin, so the deeper
            // gap is at the bottom where the plate is.
            figurePlane.position.set(0, 0.1, 0.05);
    figurePlane.userData[NO_DRESS] = true;
    g.add(figurePlane);

    // The plate, screwed to the wall under the frame.
    const brass = new MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const plate = new Mesh(new PlaneGeometry(0.62, 0.113), brass);
    const drawn = plateTexture(painting);
    if (drawn) plate.material.map = drawn;
    else brass.color.set(TONE.brass);
    plate.name = `plate:${painting.plate}`;
    plate.position.set(0, -outerH / 2 - 0.2, 0.06);
    plate.userData[NO_DRESS] = true;
    g.add(plate);
  }

  // The lamp: a hood on two arms, and a bar of light under it aimed down the
  // canvas. This is what the room was missing — the old hall was lit evenly
  // from the vault, which is how you light a corridor, not a picture.
  const hood = mesh(new BoxGeometry(0.72, 0.07, 0.3), 'hood', TONE.brass);
  hood.position.set(0, outerH / 2 + 0.3, 0.2);
  g.add(hood);
  for (const side of [-1, 1] as const) {
    const arm = mesh(new CylinderGeometry(0.018, 0.018, 0.34, 6), 'lamp-arm', TONE.brass);
    arm.rotation.x = Math.PI / 2.3;
    arm.position.set(side * 0.3, outerH / 2 + 0.22, 0.1);
    g.add(arm);
  }
  const glow = mesh(new BoxGeometry(0.6, 0.05, 0.05), 'lamp', 0xffd9a0);
  glow.position.set(0, outerH / 2 + 0.26, 0.24);
  glow.userData[NO_OUTLINE] = true;
  glow.userData[NO_DRESS] = true;
  g.add(glow);
  // Each lamp sits at its own point in its own cycle, so nine of them never
  // breathe together.
  glow.userData.phase = rand(seed, 11) * Math.PI * 2;

  return { group: g, glow };
}

export function buildHall(entries: readonly Pickable[]): RoomBuild {
  const root = new Group();
  root.name = 'hall';
  const be = (node: Object3D, id: string): Object3D => {
    const entry = entries.find((e) => e.pick === id);
    if (entry) pickable(node, entry);
    return node;
  };

  // Floor, walls, and a vault too high to light.
  const floor = mesh(new PlaneGeometry(WIDTH, LENGTH), 'floor', TONE.floor);
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);

  // Gold veins in the black marble. They were green once, and green marble in
  // a room lit by brass is a room at odds with itself.
  for (let i = 0; i < 26; i += 1) {
    const vein = mesh(new BoxGeometry(rand(i, 3) * 3 + 0.6, 0.004, 0.05), 'vein', TONE.vein);
    vein.position.set(-WIDTH / 2 + rand(i, 5) * WIDTH, 0.004, -LENGTH / 2 + rand(i, 9) * LENGTH);
    vein.rotation.y = rand(i, 13) * Math.PI;
    root.add(vein);
  }

  for (const side of [-1, 1] as const) {
    const wall = mesh(new PlaneGeometry(LENGTH, HEIGHT), 'wall', TONE.marble);
    wall.rotation.y = side * -(Math.PI / 2);
    wall.position.set((side * WIDTH) / 2, HEIGHT / 2, 0);
    root.add(wall);
  }

  const back = mesh(new PlaneGeometry(WIDTH, HEIGHT), 'back', TONE.marble);
  back.position.set(0, HEIGHT / 2, LENGTH / 2);
  back.rotation.y = Math.PI;
  root.add(back);

  const vault = mesh(new PlaneGeometry(WIDTH, LENGTH), 'vault', TONE.floor);
  vault.rotation.x = Math.PI / 2;
  vault.position.y = HEIGHT;
  vault.userData[NO_OUTLINE] = true;
  be(vault, 'ceiling');
  root.add(vault);

  const lamps: Mesh[] = [];

  // Hades, at the head of the hall, on the back wall, facing the fountain and
  // everybody who walks up to it.
  //
  // Half again the size of the other eight. She will not say why there are
  // nine, and she will not say why one of them is bigger — but a hall has a
  // picture it was built around, and this is a room built by somebody who
  // knows exactly which god she owes.
  const head = hung(PAINTINGS[0]!, 0);
  pickable(head.group, {
    pick: 'painting',
    label: PAINTINGS[0]!.plate,
    painting: PAINTINGS[0]!.file,
  });
  head.group.scale.setScalar(1.55);
  head.group.position.set(0, 3.3, LENGTH / 2 - 0.22);
  head.group.rotation.y = Math.PI;
  lamps.push(head.glow);
  root.add(head.group);

  // The other eight, four to a wall, down the length.
  for (let i = 1; i < PAINTINGS.length; i += 1) {
    const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
    const along = Math.floor((i - 1) / 2);
    const one = hung(PAINTINGS[i]!, i);
    pickable(one.group, {
      pick: 'painting',
      label: PAINTINGS[i]!.plate,
      painting: PAINTINGS[i]!.file,
    });
    one.group.position.set(side * (WIDTH / 2 - 0.22), 2.5, -10.5 + along * 5.9);
    one.group.rotation.y = side * -(Math.PI / 2);
    lamps.push(one.glow);
    root.add(one.group);
  }

  // The tenth frame, hung apart from the rest and facing them, with nothing in
  // it. There is no plate under this one. Nobody in the game remarks on it.
  const empty = hung(null, 31);
  empty.group.position.set(-WIDTH / 2 + 0.22, 2.4, -2.4);
  empty.group.rotation.y = Math.PI / 2;
  lamps.push(empty.glow);
  be(empty.group, 'watchers-chair');
  root.add(empty.group);
  const emptyLamp = empty.glow;

  // The fountain: a basin with no outlet you can see.
  const fountain = new Group();
  const basin = mesh(new CylinderGeometry(2.0, 2.2, 0.72, 28), 'basin', TONE.stone);
  basin.position.y = 0.36;
  fountain.add(basin);
  const water = mesh(new CylinderGeometry(1.84, 1.84, 0.06, 28), 'water', TONE.water);
  water.position.y = 0.73;
  fountain.add(water);
  const column = mesh(new CylinderGeometry(0.16, 0.26, 1.5, 12), 'column', TONE.stone);
  column.position.y = 1.4;
  fountain.add(column);
  const bowl = mesh(new CylinderGeometry(0.62, 0.2, 0.26, 16), 'bowl', TONE.stone);
  bowl.position.y = 2.2;
  fountain.add(bowl);
  // Rings spreading from where the bowl spills into the basin. Three of them,
  // out of phase, each one fading as it widens.
  const rings: Mesh[] = [];
  for (let i = 0; i < 3; i += 1) {
    const ring = mesh(new RingGeometry(0.2, 0.26, 24), 'ripple', 0x9fcfc4);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.765;
    ring.userData[NO_OUTLINE] = true;
    rings.push(ring);
    fountain.add(ring);
  }

  fountain.position.set(0, 0, 6.2);
  be(fountain, 'vessel');
  root.add(fountain);

  // The brazier above the basin. The room's one light that is not aimed at a
  // painting, which is the point: everything else in here is lit for display.
  const brazier = new Group();
  const bowlFire = mesh(new CylinderGeometry(0.52, 0.3, 0.3, 14), 'brazier', TONE.gold);
  brazier.add(bowlFire);
  const flame = mesh(new SphereGeometry(0.3, 10, 8), 'flame', 0xf0d890);
  flame.scale.set(1, 1.5, 1);
  flame.position.y = 0.3;
  flame.userData[NO_OUTLINE] = true;
  brazier.add(flame);
  brazier.position.set(0, 4.6, 6.2);
  be(brazier, 'key-light');
  root.add(brazier);

  // The iron drain set into the marble. The one thing in her account that
  // belongs to Rauch's.
  const drain = new Group();
  const rim = mesh(new RingGeometry(0.16, 0.26, 20), 'drain', TONE.iron);
  rim.rotation.x = -Math.PI / 2;
  drain.add(rim);
  for (let i = 0; i < 5; i += 1) {
    const bar = mesh(new BoxGeometry(0.36, 0.02, 0.03), 'drain-bar', TONE.iron);
    bar.position.set(0, 0.012, -0.09 + i * 0.045);
    drain.add(bar);
  }
  drain.position.set(1.7, 0.01, -1.2);
  be(drain, 'ground');
  root.add(drain);

  // A hanging of worked cloth, between two of the frames.
  const hanging = mesh(new PlaneGeometry(2.1, 4.4), 'hanging', TONE.gold);
  hanging.position.set(-WIDTH / 2 + 0.14, 3.4, 10.4);
  hanging.rotation.y = Math.PI / 2;
  be(hanging, 'drape');
  root.add(hanging);

  // The offering slab.
  const slab = mesh(new BoxGeometry(2.4, 0.9, 1.1), 'slab', TONE.stone);
  slab.position.set(-3.2, 0.45, 1.4);
  be(slab, 'table');
  root.add(slab);

  // A double throne, empty. The only seat for two in this account, and nobody
  // has ever sat in it.
  const throne = new Group();
  const seat = mesh(new BoxGeometry(2.0, 0.18, 0.8), 'seat', TONE.stone);
  seat.position.y = 0.72;
  throne.add(seat);
  const backRest = mesh(new BoxGeometry(2.0, 1.7, 0.16), 'back', TONE.stone);
  backRest.position.set(0, 1.5, -0.32);
  throne.add(backRest);
  for (const x of [-0.9, 0.9]) {
    const leg = mesh(new BoxGeometry(0.2, 0.72, 0.72), 'leg', TONE.stone);
    leg.position.set(x, 0.36, 0);
    throne.add(leg);
  }
  throne.position.set(2.4, 0, 11.2);
  be(throne, 'seat-for-two');
  root.add(throne);

  // A tablet of scores cut in stone. Nine death certificates are folded into
  // the fountain rim; this is where the player learns to count things here.
  const tablet = new Group();
  const face = mesh(new BoxGeometry(1.1, 1.6, 0.12), 'tablet', TONE.stone);
  face.position.y = 0.8;
  tablet.add(face);
  for (let i = 0; i < 18; i += 1) {
    const score = mesh(new BoxGeometry(0.05, 0.1, 0.02), 'score', TONE.iron);
    score.position.set(-0.3 + (i % 6) * 0.12, 1.3 - Math.floor(i / 6) * 0.22, 0.07);
    tablet.add(score);
  }
  tablet.position.set(-3.6, 0, 4.4);
  be(tablet, 'tally');
  root.add(tablet);

  // An inscription naming what was paid. Low on the back wall, under Hades.
  const inscription = new Group();
  const panel = mesh(new BoxGeometry(2.6, 1.0, 0.08), 'inscription', TONE.stone);
  inscription.add(panel);
  for (let row = 0; row < 4; row += 1) {
    for (let i = 0; i < 9; i += 1) {
      const letter = mesh(new BoxGeometry(0.06, 0.08, 0.02), 'letter', TONE.iron);
      letter.position.set(-0.95 + i * 0.22, 0.3 - row * 0.2, 0.05);
      inscription.add(letter);
    }
  }
  inscription.position.set(0, 0.74, LENGTH / 2 - 0.3);
  inscription.rotation.y = Math.PI;
  be(inscription, 'record');
  root.add(inscription);

  // A model of the hall, inside the hall — with nine frames in it.
  const model = new Group();
  const base = mesh(new BoxGeometry(1.5, 0.12, 2.4), 'model-base', TONE.stone);
  model.add(base);
  for (const side of [-1, 1]) {
    const w = mesh(new BoxGeometry(0.06, 0.5, 2.4), 'model-wall', TONE.marble);
    w.position.set(side * 0.72, 0.3, 0);
    model.add(w);
    for (let i = 0; i < 4; i += 1) {
      const tiny = mesh(new BoxGeometry(0.02, 0.2, 0.14), 'model-frame', TONE.frame);
      tiny.position.set(side * 0.68, 0.32, -0.8 + i * 0.5);
      model.add(tiny);
    }
  }
  const modelBasin = mesh(new CylinderGeometry(0.16, 0.18, 0.08, 14), 'model-basin', TONE.stone);
  modelBasin.position.set(0, 0.1, -0.4);
  model.add(modelBasin);
  model.position.set(2.9, 0.95, 4.4);
  be(model, 'house-model');
  root.add(model);

  return {
    root,
    // Stops short of the fountain. Walking to the middle of the hall puts the
    // camera inside the fountain's column and the room renders black.
    range: [-17, -0.5],
    eye: 1.66,
    start: -16,
    lookY: 2.2,
    fov: 62,
    sky: TONE.floor,
    // Pushed back twice. At near 18 the hall swallowed Hades before the
    // player was halfway down it, and he is the one that has to be seen.
    fog: { colour: TONE.floor, near: 30, far: 78 },
    // Thirteen metres across, and the frames are on the walls, so this is
    // about keeping you far enough off a canvas to see the whole of it.
    span: [-4.2, 4.2],
    /**
     * Near-black warm shadow, gold from the brazier, cold teal off the water,
     * and ten lamps aimed at ten canvases. Lower ambient than the old hall:
     * light that falls on everything equally is light that says nothing about
     * which things in a room were paid for.
     */
    glow: { strength: 0.78, vignette: 0.62 },
    lights: {
      ambient: 0.26,
      ambientColour: 0x1a1510,
      key: { colour: 0xffcf7e, intensity: 0.62, at: [0, 7, 8] },
      rim: { colour: 0x4fd4c6, intensity: 0.26, at: [0, 0.6, 6.2] },
      hemisphere: { sky: 0x141009, ground: 0x4a3a1c, intensity: 0.34 },
    },
    /**
     * The flame moves, the water moves, and the lamps breathe out of phase.
     * The one over the empty frame comes up as you approach it — which is the
     * only reason noticing the empty frame is worth anything.
     */
    tick: (t, _delta, eye) => {
      flame.scale.set(
        1 + Math.sin(t * 7.3) * 0.06,
        1.5 + Math.sin(t * 9.1 + 1.7) * 0.16,
        1 + Math.sin(t * 6.1 + 3.2) * 0.06,
      );
      flame.position.y = 0.3 + Math.sin(t * 8.2) * 0.012;

      for (const [i, ring] of rings.entries()) {
        // Each ring runs its own second-and-a-bit, offset, so they never
        // arrive together.
        const phase = (t * 0.55 + i / rings.length) % 1;
        ring.scale.setScalar(0.4 + phase * 6.6);
        const material = ring.material;
        if (!Array.isArray(material) && 'opacity' in material) {
          material.transparent = true;
          material.opacity = (1 - phase) * 0.35;
        }
      }

      for (const lamp of lamps) {
        const phase = (lamp.userData.phase as number) ?? 0;
        // A filament, not a candle: a tenth of a stop, slowly.
        lamp.scale.y = 1 + Math.sin(t * 1.9 + phase) * 0.07;
      }

      // How near the player is to the empty frame, as nothing to one.
      const dx = eye[0]! - emptyLamp.parent!.position.x;
      const dz = eye[2]! - emptyLamp.parent!.position.z;
      const near = Math.max(0, 1 - Math.hypot(dx, dz) / 9);
      emptyLamp.scale.setScalar(0.85 + near * 0.5);
    },
  };
}
