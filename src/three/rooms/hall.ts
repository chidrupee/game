/**
 * The Hall of the Nine — Theodora's account.
 *
 * Black marble veined green, a fountain running into a basin with no outlet
 * you can see, and seven paintings the size of doors, each a man being
 * punished by something larger than himself. Between them, on plinths, the
 * statues: all of them looking at the floor.
 *
 * Nine statues. Nobody in the game ever says why there are nine, and the room
 * is named for them, and she built it. That is the whole of what this account
 * admits, and it admits it the way she does — in the architecture, never out
 * loud.
 *
 * The one thing this room is missing is a window. `aperture` is the object
 * her account drops: nothing can be seen in or out of what she built.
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
import { PAINTINGS, paintingTexture } from '../paintings';
import { figure, mesh, pickable, rand, type Pickable, type RoomBuild } from '../kit';

const TONE = {
  marble: 0x14201b,
  vein: 0x27463a,
  floor: 0x0d1512,
  stone: 0x8e8a7a,
  statue: 0xcfc8b4,
  gold: 0xb8862f,
  water: 0x3f6b63,
  iron: 0x2a2724,
  frame: 0x7a5c22,
} as const;

const WIDTH = 13;
const LENGTH = 40;
const HEIGHT = 11;

/**
 * A statue: a standing figure with its head bowed, on a plinth.
 *
 * Modelled rather than scanned. The museum scans that would suit this room are
 * CC BY-NC-SA, and the ShareAlike arm travels into anything the dresser does
 * to them; these cost nothing and belong to nobody.
 */
function statue(seed: number, seated = false): Group {
  const g = new Group();

  const height = seated ? 0.62 : 1.25;
  const plinth = mesh(new BoxGeometry(seated ? 1.5 : 1.0, height, 1.2), 'plinth', TONE.stone);
  plinth.position.y = height / 2;
  g.add(plinth);

  const moulding = mesh(new BoxGeometry(seated ? 1.66 : 1.16, 0.1, 1.36), 'moulding', TONE.stone);
  moulding.position.y = height + 0.05;
  g.add(moulding);

  // The seated one is sitting on its own plinth rather than standing on it,
  // which is the whole of what sets it apart: it is at the height of a person
  // who has been waiting, and it is still looking at the floor.
  const body = figure('nothing', TONE.statue);
  body.scale.setScalar(1.12);
  body.position.y = height + 0.1;
  if (seated) {
    body.position.y = height + 0.02;
    const legs = mesh(new BoxGeometry(0.42, 0.22, 0.82), 'legs', TONE.statue);
    legs.position.set(0, 0.2, 0.42);
    body.add(legs);
  }
  // Every one of them is looking at the floor.
  body.rotation.y = (rand(seed, 3) - 0.5) * 1.1;
  const head = body.children[1];
  if (head) head.position.y -= 0.06;

  // A bowed shoulder line, so the posture reads from across the hall.
  const shoulders = mesh(new BoxGeometry(0.52, 0.1, 0.26), 'shoulders', TONE.statue);
  shoulders.position.y = 1.12;
  shoulders.rotation.z = (rand(seed, 7) - 0.5) * 0.3;
  body.add(shoulders);

  g.add(body);
  return g;
}

/** A frame with a plate in it, and the painting itself once the file exists. */
function framed(index: number, height: number): Group {
  const g = new Group();
  const painting = PAINTINGS[index]!;
  const width = height * painting.ratio;

  const frame = mesh(new BoxGeometry(width + 0.3, height + 0.3, 0.12), 'frame', TONE.frame);
  frame.position.z = -0.06;
  g.add(frame);

  // The picture is not dressed: it is a photograph of a real painting, and the
  // dresser's job is to re-tint, which on a painting means defacing it.
  const surface = new MeshBasicMaterial({ color: 0x1b1b19, toneMapped: false });
  const canvasMesh = new Mesh(new PlaneGeometry(width, height), surface);

  const plate = paintingTexture(painting, (texture) => {
    surface.map?.dispose();
    surface.map = texture;
    surface.color.set(0xffffff);
    surface.needsUpdate = true;
  });
  if (plate) {
    plate.colorSpace = SRGBColorSpace;
    surface.map = plate;
    surface.color.set(0xffffff);
  }
  canvasMesh.name = `painting:${painting.file}`;
  // In front of the frame's face, not inside it. At z = 0 the picture sat
  // within the 12 cm depth of the frame box and was simply never visible.
  canvasMesh.position.z = 0.012;
  canvasMesh.userData[NO_DRESS] = true;
  g.add(canvasMesh);

  return g;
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

  // Green veins in the black marble, which is the only colour the room has
  // that she did not pay for.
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

  // The seven paintings, alternating walls down the length.
  PAINTINGS.forEach((_, i) => {
    const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
    const picture = framed(i, 3.2);
    picture.position.set((side * (WIDTH / 2 - 0.1)), 3.1, -13 + i * 4.3);
    picture.rotation.y = side * -(Math.PI / 2);
    root.add(picture);
  });

  // Nine statues, between the paintings, all looking down.
  for (let i = 0; i < 9; i += 1) {
    const s = statue(i);
    const side = i % 2 === 0 ? -1 : 1;
    s.position.set(side * (WIDTH / 2 - 1.5), 0, -14.5 + i * 3.6);
    root.add(s);
  }

  // And one more, seated, apart from the rest, facing back down the hall at
  // the other nine. Nobody in the game remarks on it.
  const watcher = statue(21, true);
  watcher.position.set(-WIDTH / 2 + 2.6, 0, -2.4);
  watcher.rotation.y = -0.6;
  be(watcher, 'watchers-chair');
  root.add(watcher);
  // The body inside it, so one thing in this hall can turn. `statue()` adds
  // the plinth, its moulding, and then the body: last in, so last out.
  const watching = watcher.children[watcher.children.length - 1]!;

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

  // The brazier above the basin. This room's light, such as it is.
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

  // A hanging of worked cloth.
  const hanging = mesh(new PlaneGeometry(2.1, 4.4), 'hanging', TONE.gold);
  hanging.position.set(-WIDTH / 2 + 0.14, 3.4, 8.6);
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
  throne.position.set(0, 0, 13.5);
  be(throne, 'seat-for-two');
  root.add(throne);

  // A tablet of scores cut in stone.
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

  // An inscription naming what was paid.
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
  inscription.position.set(0, 2.1, LENGTH / 2 - 0.2);
  inscription.rotation.y = Math.PI;
  be(inscription, 'record');
  root.add(inscription);

  // A model of the hall, inside the hall.
  const model = new Group();
  const base = mesh(new BoxGeometry(1.5, 0.12, 2.4), 'model-base', TONE.stone);
  model.add(base);
  for (const side of [-1, 1]) {
    const w = mesh(new BoxGeometry(0.06, 0.5, 2.4), 'model-wall', TONE.marble);
    w.position.set(side * 0.72, 0.3, 0);
    model.add(w);
  }
  const modelBasin = mesh(new CylinderGeometry(0.16, 0.18, 0.08, 14), 'model-basin', TONE.stone);
  modelBasin.position.set(0, 0.1, -0.4);
  model.add(modelBasin);
  model.position.set(2.9, 0.95, 4.4);
  be(model, 'house-model');
  root.add(model);

  return {
    root,
    // Stops short of the fountain. The first version let the player walk to
    // the middle of the hall, which is where the fountain's column stands —
    // the camera ended up inside it and the room rendered black.
    range: [-17, -0.5],
    eye: 1.66,
    start: -16,
    lookY: 1.9,
    fov: 62,
    sky: TONE.floor,
    fog: { colour: TONE.floor, near: 16, far: 52 },
    // Thirteen metres across, and the statues stand a metre and a half in
    // from each wall. This keeps you off their plinths.
    span: [-4.2, 4.2],
    /**
     * Green-black shadow, blazing gold from the brazier, and a cold teal rising
     * out of the water. The nine are lit warm from one side and cold from the
     * other, which is what gives a bowed stone head an expression.
     */
    glow: { strength: 0.7, vignette: 0.6 },
    lights: {
      ambient: 0.3,
      ambientColour: 0x16231f,
      key: { colour: 0xffcf7e, intensity: 0.66, at: [0, 7, 8] },
      rim: { colour: 0x4fd4c6, intensity: 0.3, at: [0, 0.6, 6.2] },
      hemisphere: { sky: 0x0d1a17, ground: 0x2f6a60, intensity: 0.3 },
    },
    /**
     * The flame moves, the water moves, and the tenth statue turns its head to
     * follow you down the hall. The other nine never move at all — which is
     * the only reason noticing the tenth is worth anything.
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

      // Slowly, and never quite arriving. Damping toward the player rather
      // than snapping to them is the difference between a stone figure
      // noticing you and a turret tracking you.
      const dx = eye[0]! - (watcher.position.x + root.position.x);
      const dz = eye[2]! - (watcher.position.z + root.position.z);
      const want = Math.atan2(dx, dz) - watcher.rotation.y;
      watching.rotation.y += (want - watching.rotation.y) * Math.min(1, 0.4 * _delta);
    },
  };
}
