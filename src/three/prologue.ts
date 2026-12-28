/**
 * The conservatory, at twenty past midnight.
 *
 * The prologue, and the only space in the game that is not a room you can
 * play. **Nothing in it is clickable.** The player has not started playing
 * yet: they are being shown the thing the next five hours are about, and
 * every object they are shown will turn out to have been evidence.
 *
 * It is not in `rooms/`, not in `BUILDERS`, and not a `RoomId`. Giving it one
 * would mean a sixth column in `OBJECT_NAMES`, a sixth row in `OMITTED`, and a
 * sixth entry in every table in `mystery.ts` — for a space that holds no
 * clues, takes no testimony and is never returned to. So it is a builder and
 * nothing else, handed straight to the `Stage`.
 *
 * ## What is in here, and why each of it matters later
 *
 * - **The body**, on the tiles, face up and **dry**. He drowned. The water is
 *   in him and not on him, so this is not where he died.
 * - **The lily basin**, four stones off the rim, the lilies crushed to one
 *   side. This is where he died. Two yards away.
 * - **The storm candle, snuffed** — wick bent over, not burnt out. The power
 *   went at eleven and the house went onto candles burning at a known rate,
 *   so this stub is the only clock in the game.
 * - **The gap in the glass roof**, one pane missing, and the pane itself
 *   lying face down in the empty chair under it. She loosened it to kill him
 *   and it fell twenty-five minutes too late into a seat he was not in. It is
 *   also how the man who did kill him got in.
 * - **The deed, unsigned**, squared to the table with an inkstand and two
 *   chairs set for witnesses who never sat down.
 *
 * ## Lighting
 *
 * The power is out and the one candle in the room has been put out by hand,
 * so there is no warm light in here at all. Everything is cold and comes from
 * above, through wet glass, from a sky with a gale in it. The body is lit
 * from directly overhead through the hole where the pane was, which is the
 * only hard light in the scene and falls exactly where it has to.
 */

import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  Group,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
  SRGBColorSpace,
} from 'three';
import { NO_DRESS, NO_OUTLINE } from '@/engine/dress';
import { mesh, motes, rand, type Pickable, type RoomBuild } from './kit';

const TONE = {
  night: 0x0a0e14,
  glass: 0x1b2634,
  frame: 0x2b3038,
  tile: 0x46433d,
  grout: 0x2a2825,
  stone: 0x55514a,
  water: 0x253a3c,
  leaf: 0x2f4034,
  cloth: 0x595349,
  skin: 0x8a7f6d,
  wicker: 0x5c4c32,
  paper: 0xbdb4a0,
} as const;

// Smaller than it was. At fourteen by eighteen the five things that matter
// sat in one corner of a dark hall and the prologue read as a wide shot of an
// empty building.
const WIDTH = 11;
const LENGTH = 15;
const HEIGHT = 5.0;

/** Which pane is gone. Just off the centre line, so the camera faces it. */
const GAP_X = -0.5;
const GAP_Z = 0.9;

/**
 * A soft round patch of light, as a texture.
 *
 * The first version of this was a plane at a flat opacity and it read as a
 * blue rug laid on the tiles, because a hard edge is the one thing light
 * falling through a hole does not have. Drawn rather than lit: the renderer
 * gives nothing volumetric, and a radial gradient on a plane is what a pool
 * of light on a floor actually looks like from above.
 *
 * Returns null with no DOM, so the headless build still runs and the floor is
 * simply unlit.
 */
function pool(size = 256): CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(188,214,238,0.5)');
    g.addColorStop(0.42, 'rgba(150,180,210,0.22)');
    g.addColorStop(1, 'rgba(120,150,180,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function buildConservatory(_entries: readonly Pickable[]): RoomBuild {
  const root = new Group();
  root.name = 'conservatory';

  /* ------------------------------------------------------------- the floor */

  const floor = mesh(new PlaneGeometry(WIDTH, LENGTH), 'tiles', TONE.tile);
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);

  // Tiled, because the grout lines are what give the eye the scale of a man
  // lying on a floor. Without them he is a shape on a plane.
  for (let i = 0; i <= 14; i += 1) {
    const line = mesh(new BoxGeometry(WIDTH, 0.004, 0.02), 'grout', TONE.grout);
    line.position.set(0, 0.004, -LENGTH / 2 + i * 1.3);
    root.add(line);
  }
  for (let i = 0; i <= 11; i += 1) {
    const line = mesh(new BoxGeometry(0.02, 0.004, LENGTH), 'grout', TONE.grout);
    line.position.set(-WIDTH / 2 + i * 1.3, 0.004, 0);
    root.add(line);
  }

  /* -------------------------------------------------------------- the glass */

  // Low walls of stone, and glass above them all the way round.
  for (const side of [-1, 1] as const) {
    const dwarf = mesh(new BoxGeometry(0.3, 0.9, LENGTH), 'dwarf-wall', TONE.stone);
    dwarf.position.set((side * WIDTH) / 2, 0.45, 0);
    root.add(dwarf);
    const wall = mesh(new PlaneGeometry(LENGTH, HEIGHT - 0.9), 'glass', TONE.glass);
    wall.rotation.y = side * -(Math.PI / 2);
    wall.position.set((side * WIDTH) / 2, 0.9 + (HEIGHT - 0.9) / 2, 0);
    wall.userData[NO_OUTLINE] = true;
    root.add(wall);
  }
  const far = mesh(new PlaneGeometry(WIDTH, HEIGHT), 'glass', TONE.glass);
  far.position.set(0, HEIGHT / 2, LENGTH / 2);
  far.rotation.y = Math.PI;
  far.userData[NO_OUTLINE] = true;
  root.add(far);

  /**
   * The roof: a grid of panes in a frame, and one of them missing.
   *
   * Built pane by pane rather than as one surface with a hole cut in it,
   * because the whole point of the roof is that it is *made of* panes — a
   * person can take one out, and the player has to be able to see that one
   * has been taken out without being told.
   */
  const COLS = 7;
  const ROWS = 9;
  const paneW = WIDTH / COLS;
  const paneL = LENGTH / ROWS;
  let gapCol = 0;
  let gapRow = 0;
  for (let c = 0; c < COLS; c += 1) {
    for (let r = 0; r < ROWS; r += 1) {
      const x = -WIDTH / 2 + (c + 0.5) * paneW;
      const z = -LENGTH / 2 + (r + 0.5) * paneL;
      // The one that is gone.
      if (Math.abs(x - GAP_X) < paneW / 2 && Math.abs(z - GAP_Z) < paneL / 2) {
        gapCol = c;
        gapRow = r;
        continue;
      }
      const pane = mesh(new PlaneGeometry(paneW - 0.07, paneL - 0.07), 'pane', TONE.glass);
      pane.rotation.x = Math.PI / 2;
      pane.position.set(x, HEIGHT, z);
      pane.userData[NO_OUTLINE] = true;
      root.add(pane);
    }
  }
  // The frame the panes sit in, which survives the missing one and is how you
  // read the hole as a hole rather than as a dark pane.
  for (let c = 0; c <= COLS; c += 1) {
    const bar = mesh(new BoxGeometry(0.07, 0.09, LENGTH), 'roof-bar', TONE.frame);
    bar.position.set(-WIDTH / 2 + c * paneW, HEIGHT - 0.05, 0);
    root.add(bar);
  }
  for (let r = 0; r <= ROWS; r += 1) {
    const bar = mesh(new BoxGeometry(WIDTH, 0.09, 0.07), 'roof-bar', TONE.frame);
    bar.position.set(0, HEIGHT - 0.05, -LENGTH / 2 + r * paneL);
    root.add(bar);
  }

  /**
   * The light through the hole, as a patch on the floor rather than a beam in
   * the air.
   *
   * There was a faint box standing in the gap here, meant to read as a shaft
   * of night air. It read as a solid blue slab across the middle of the room,
   * because a builder does not own its materials — the dresser strips every
   * one of them and replaces it with the room's toon material, so an opacity
   * set at build time is discarded before the first frame. Anything that has
   * to stay transparent must say `NO_DRESS` and mean it.
   *
   * A patch on the tiles is better anyway. It puts the light where the player
   * is looking, which is down.
   */
  const spill = mesh(new PlaneGeometry(4.6, 4.6), 'spill', 0xffffff);
  spill.rotation.x = -Math.PI / 2;
  spill.position.set(
    -WIDTH / 2 + (gapCol + 0.5) * paneW,
    0.008,
    -LENGTH / 2 + (gapRow + 0.5) * paneL + 0.4,
  );
  spill.userData[NO_OUTLINE] = true;
  spill.userData[NO_DRESS] = true;
  const spillMaterial = spill.material as MeshBasicMaterial;
  spillMaterial.transparent = true;
  spillMaterial.opacity = 1;
  spillMaterial.depthWrite = false;
  spillMaterial.map = pool();
  root.add(spill);

  /* --------------------------------------------------------------- the body */

  // Face up, arms at his sides, laid out rather than fallen. A man who falls
  // does not land tidily, and this one did not fall: he was carried two yards
  // and put down.
  const body = new Group();
  const torso = mesh(new BoxGeometry(0.5, 0.22, 1.1), 'torso', TONE.cloth);
  torso.position.y = 0.11;
  body.add(torso);
  const head = mesh(new SphereGeometry(0.15, 12, 10), 'head', TONE.skin);
  head.scale.set(1, 0.92, 1.1);
  head.position.set(0, 0.14, -0.7);
  body.add(head);
  for (const side of [-1, 1] as const) {
    const arm = mesh(new CylinderGeometry(0.06, 0.055, 0.66, 8), 'arm', TONE.cloth);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(side * 0.3, 0.09, -0.08);
    body.add(arm);
    const leg = mesh(new CylinderGeometry(0.085, 0.07, 0.86, 8), 'leg', TONE.cloth);
    leg.rotation.x = Math.PI / 2;
    leg.position.set(side * 0.14, 0.09, 0.92);
    body.add(leg);
    const shoe = mesh(new BoxGeometry(0.13, 0.1, 0.26), 'shoe', TONE.grout);
    shoe.position.set(side * 0.14, 0.05, 1.42);
    body.add(shoe);
  }
  // The shirt front, which is the one pale thing at that end of the room and
  // so is where the eye goes first.
  const shirt = mesh(new BoxGeometry(0.22, 0.03, 0.54), 'shirt', TONE.paper);
  shirt.position.set(0, 0.23, -0.32);
  body.add(shirt);

  // Directly under the hole, because that is the only light in the room and
  // he is the thing it has to fall on.
  body.position.set(GAP_X + 0.1, 0, GAP_Z + 0.4);
  body.rotation.y = 0.42;
  root.add(body);

  /* -------------------------------------------------------------- the basin */

  // Two yards from him. Close enough that the player sees them together, far
  // enough that a drowned man being over *there* is a question.
  const basin = new Group();
  const bowl = mesh(new CylinderGeometry(1.15, 1.25, 0.52, 26), 'basin', TONE.stone);
  bowl.position.y = 0.26;
  basin.add(bowl);
  const water = mesh(new CylinderGeometry(1.02, 1.02, 0.04, 26), 'water', TONE.water);
  // Four inches of it, and that is all it took.
  water.position.y = 0.42;
  water.userData[NO_OUTLINE] = true;
  basin.add(water);

  // The rim stones — and four of them off it, on the tiles, where somebody
  // put a knee or an elbow and shifted them.
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    const stone = mesh(new BoxGeometry(0.22, 0.1, 0.17), 'rim-stone', TONE.stone);
    stone.position.set(Math.cos(a) * 1.18, 0.57, Math.sin(a) * 1.18);
    stone.rotation.y = -a;
    basin.add(stone);
  }
  const displaced: Object3D[] = [];
  for (let i = 0; i < 4; i += 1) {
    const stone = mesh(new BoxGeometry(0.22, 0.1, 0.17), 'displaced-stone', TONE.stone);
    stone.position.set(0.9 + rand(i, 3) * 0.9, 0.05, 1.1 + rand(i, 7) * 0.8);
    stone.rotation.y = rand(i, 11) * Math.PI;
    stone.rotation.z = (rand(i, 13) - 0.5) * 0.3;
    displaced.push(stone);
    basin.add(stone);
  }

  // The lilies, crushed to one side. All of them on one half of the water,
  // which is not how lilies grow and is how they end up when something heavy
  // has been in there.
  for (let i = 0; i < 9; i += 1) {
    const pad = mesh(new CylinderGeometry(0.19, 0.19, 0.012, 10), 'lily', TONE.leaf);
    const a = Math.PI * 0.15 + rand(i, 5) * Math.PI * 0.6;
    const out = 0.3 + rand(i, 9) * 0.6;
    pad.position.set(Math.cos(a) * out, 0.44, Math.sin(a) * out);
    pad.rotation.z = (rand(i, 17) - 0.5) * 0.25;
    basin.add(pad);
  }

  basin.position.set(GAP_X + 2.5, 0, GAP_Z + 0.2);
  root.add(basin);

  /* ------------------------------------------------- the chair and the pane */

  // His chair, where he sat at eleven every night of his life, and where he
  // was not sitting tonight.
  const chair = new Group();
  const seat = mesh(new BoxGeometry(0.66, 0.1, 0.62), 'wicker-seat', TONE.wicker);
  seat.position.y = 0.42;
  chair.add(seat);
  const chairBack = mesh(new BoxGeometry(0.66, 0.72, 0.09), 'wicker-back', TONE.wicker);
  chairBack.position.set(0, 0.78, -0.3);
  chair.add(chairBack);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    const leg = mesh(new CylinderGeometry(0.03, 0.03, 0.42, 6), 'wicker-leg', TONE.wicker);
    leg.position.set(x * 0.27, 0.21, z * 0.25);
    chair.add(leg);
  }
  // The pane, face down in the seat of it. Forty pounds of glass into an
  // empty chair, twenty-five minutes after it would have mattered.
  // The biggest surviving piece, not the whole pane: it fell four metres onto
  // a wicker seat. A full pane lying intact in the chair was wider than the
  // chair and read as a sheet of paper.
  const fallen = mesh(new PlaneGeometry(0.58, 0.52), 'fallen-pane', 0x8fa6bb);
  fallen.rotation.x = -Math.PI / 2;
  fallen.rotation.z = 0.5;
  fallen.position.set(0.02, 0.48, 0.03);
  fallen.rotation.y = 0.2;
  fallen.userData[NO_OUTLINE] = true;
  fallen.userData[NO_DRESS] = true;
  const fallenMaterial = fallen.material as { transparent: boolean; opacity: number };
  fallenMaterial.transparent = true;
  fallenMaterial.opacity = 0.5;
  chair.add(fallen);
  // And the pieces that did not stay in the seat.
  for (let i = 0; i < 11; i += 1) {
    const shard = mesh(new BoxGeometry(0.07, 0.008, 0.05), 'shard', 0x8fa6bb);
    shard.position.set(
      -0.7 + rand(i, 21) * 1.5,
      0.006,
      -0.6 + rand(i, 31) * 1.4,
    );
    shard.rotation.y = rand(i, 41) * Math.PI;
    chair.add(shard);
  }
  // Under the hole, like the body. Both of them under it: the one she meant
  // to be there, and the one who was.
  chair.position.set(GAP_X - 1.3, 0, GAP_Z + 0.1);
  chair.rotation.y = -0.3;
  root.add(chair);

  /* -------------------------------------------------------------- the table */

  const table = new Group();
  const top = mesh(new BoxGeometry(1.5, 0.06, 0.95), 'table-top', TONE.wicker);
  top.position.y = 0.74;
  table.add(top);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    const leg = mesh(new CylinderGeometry(0.035, 0.03, 0.74, 6), 'table-leg', TONE.wicker);
    leg.position.set(x * 0.62, 0.37, z * 0.36);
    table.add(leg);
  }
  // The deed, squared to the edge. Nobody squares a document to a table edge
  // except the person who expects it to be signed.
  const deed = mesh(new BoxGeometry(0.3, 0.012, 0.42), 'deed', TONE.paper);
  deed.position.set(-0.2, 0.775, 0);
  table.add(deed);
  const inkstand = mesh(new CylinderGeometry(0.05, 0.06, 0.07, 10), 'inkstand', TONE.grout);
  inkstand.position.set(0.24, 0.805, -0.1);
  table.add(inkstand);
  const pen = mesh(new CylinderGeometry(0.008, 0.004, 0.17, 6), 'pen', TONE.stone);
  pen.rotation.z = Math.PI / 2.4;
  pen.position.set(0.3, 0.82, 0.08);
  table.add(pen);

  // The storm candle, snuffed. Wick bent over, no flame, and this is the only
  // thing in the room that could have been giving light an hour ago.
  const saucer = mesh(new CylinderGeometry(0.08, 0.08, 0.012, 12), 'saucer', TONE.stone);
  saucer.position.set(0.5, 0.776, 0.2);
  table.add(saucer);
  const stub = mesh(new CylinderGeometry(0.028, 0.03, 0.09, 10), 'candle', TONE.paper);
  stub.position.set(0.5, 0.827, 0.2);
  table.add(stub);
  const wick = mesh(new BoxGeometry(0.006, 0.03, 0.006), 'wick', TONE.grout);
  // Bent over. It went out; it did not finish.
  wick.rotation.z = 1.15;
  wick.position.set(0.508, 0.877, 0.2);
  table.add(wick);

  // Two chairs, set for witnesses, pushed in and never moved.
  for (const side of [-1, 1] as const) {
    const w = new Group();
    const s = mesh(new BoxGeometry(0.42, 0.07, 0.4), 'witness-seat', TONE.wicker);
    s.position.y = 0.44;
    w.add(s);
    const b = mesh(new BoxGeometry(0.42, 0.5, 0.06), 'witness-back', TONE.wicker);
    b.position.set(0, 0.69, side * -0.2);
    w.add(b);
    w.position.set(side * 1.05, 0, 0.05);
    w.rotation.y = side * Math.PI * 0.5;
    table.add(w);
  }

  table.position.set(GAP_X + 1.1, 0, GAP_Z + 3.6);
  table.rotation.y = 0.2;
  root.add(table);

  /* ---------------------------------------------------------------- the rain */

  // Falling on the glass overhead, not in the room. The motes sit in a thin
  // slab just under the roof so they read as water running on the panes above
  // you rather than as weather indoors.
  const rain = motes({
    count: 260,
    box: [WIDTH, 1.2, LENGTH],
    size: 0.045,
    colour: 0x9fb6cc,
    opacity: 0.3,
    seed: 97,
  });
  rain.points.position.set(0, HEIGHT - 0.7, 0);
  root.add(rain.points);

  /* --------------------------------------------------------------- the scene */

  // Where the camera starts, and the only movement in the prologue: the whole
  // room drifts a little toward the viewer. The player holds no controls here,
  // so the push has to come from the room.
  const DRIFT = 1.3;
  const from = root.position.z;

  return {
    root,
    // A single point. The stage clamps the walker to this, so W, A, S and D do
    // nothing at all — which is the prologue's one hard requirement.
    range: [-3.9, -3.9],
    span: [0, 0],
    start: -3.9,
    eye: 1.52,
    // Cast down. He is on the floor, and a prologue that opens on a wall and
    // asks the player to find the body has misunderstood its job.
    lookY: 0.42,
    fov: 62,
    sky: TONE.night,
    fog: { colour: TONE.night, near: 9, far: 26 },
    glow: { strength: 0.5, vignette: 0.72 },
    /**
     * No warm light anywhere. The power is out and the one candle has been
     * put out by hand, so everything here comes down through wet glass from a
     * sky with a gale in it — and the only hard light in the room falls
     * through the hole where the pane was, onto the two things under it.
     */
    lights: {
      ambient: 0.54,
      ambientColour: 0x46566a,
      key: { colour: 0xd3e2f0, intensity: 0.78, at: [GAP_X, 9, GAP_Z] },
      rim: { colour: 0x5a7d9e, intensity: 0.26, at: [6, 2, -8] },
      hemisphere: { sky: 0x5a708a, ground: 0x1b2026, intensity: 0.38 },
    },
    tick: (t, delta) => {
      // Rain runs down the glass, and across it, because the gale is doing
      // most of the work.
      rain.drift(delta, [0.9, -1.5, 0.2]);
      // The push. Eased, and it stops: a dolly that never arrives is a dolly
      // the player starts watching instead of the room.
      const run = Math.min(1, t / 26);
      root.position.z = from + DRIFT * (1 - Math.pow(1 - run, 3));
      // Light on the water, moving, because four inches of still water under
      // a hole in a roof in a gale is not still.
      const ripple = 1 + Math.sin(t * 0.9) * 0.004;
      water.scale.set(ripple, 1, ripple);
      for (const [i, stone] of displaced.entries()) {
        stone.position.y = 0.05 + Math.sin(t * 0.4 + i) * 0.0008;
      }
    },
  };
}
