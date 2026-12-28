/**
 * The paintings.
 *
 * Every statue in this house is a painting now. The Hall of the Nine carries
 * nine framed gods round the fountain, each with its name on a brass plate,
 * and the count is the clue: nine paintings for nine drowned men. She hung
 * gods where the names should have been.
 *
 * Two standing constraints govern this file.
 *
 * First: **no artwork in this game is machine generated, ever.** These files
 * were supplied by the owner of the project. An empty frame is the correct
 * state of a frame whose file is missing. Inventing something to fill it is
 * the one thing that must not happen.
 *
 * Second: the dresser leaves them alone. Every other surface in the game is
 * stripped and re-tinted in the room's palette on load, which on a painting
 * means defacing the thing the room exists to show.
 *
 * The files are cutouts with transparency, not rectangular canvases, so a
 * frame is not cut to the picture — the frame is a fixed portrait format with
 * a dark gesso ground, and the figure is fitted inside it. Hanging a cutout
 * with no ground behind it puts a god-shaped hole in the wall.
 */

import { CanvasTexture, LinearFilter, SRGBColorSpace, Texture, TextureLoader } from 'three';

export interface Painting {
  /** The file in public/paintings/. */
  readonly file: string;
  /** What is on the brass plate. One word, because she gave no more. */
  readonly plate: string;
  /** Width over height of the supplied cutout, so it is fitted and not stretched. */
  readonly ratio: number;
  /** Why it is on that wall. Never said aloud in the game. */
  readonly because: string;
}

/**
 * The nine, in the order they hang — Hades first, at the head of the hall,
 * facing the fountain, because he is the only god in that room with anything
 * to do with what she actually did.
 */
export const PAINTINGS: readonly Painting[] = [
  {
    file: 'hades.png',
    plate: 'Hades',
    ratio: 0.823,
    because: 'Lord of the dead. At the head of the hall, facing the fountain.',
  },
  {
    file: 'poseidon.png',
    plate: 'Poseidon',
    ratio: 1.662,
    because: 'The sea. The one that took them.',
  },
  {
    file: 'zeus.png',
    plate: 'Zeus',
    ratio: 1.344,
    because: 'Authority, and the storm.',
  },
  {
    file: 'nyx.webp',
    plate: 'Nyx',
    ratio: 0.833,
    because: 'Night, which is the hour it happened in.',
  },
  {
    file: 'athena.png',
    plate: 'Athena',
    ratio: 0.755,
    because: 'The one who plans it beforehand.',
  },
  {
    file: 'demeter.png',
    plate: 'Demeter',
    ratio: 0.915,
    because: 'Grief that will not thaw.',
  },
  {
    file: 'artemis.webp',
    plate: 'Artemis',
    ratio: 1.085,
    because: 'The hunt, and the thing hunted.',
  },
  {
    file: 'aphrodite.png',
    plate: 'Aphrodite',
    ratio: 0.807,
    because: 'What a marriage is for.',
  },
  {
    file: 'dionysus.png',
    plate: 'Dionysus',
    ratio: 0.965,
    because: 'The decanter, and who filled it.',
  },
] as const;

/**
 * The two that do not hang in the hall.
 *
 * They are in the Long Room, which is the real house rather than anybody's
 * account of it — so they hang as ordinary pictures, unlit and unlabelled,
 * and one of them has a plan sheet pushed in behind it.
 */
export const SPARES: readonly Painting[] = [
  {
    file: 'ares.webp',
    plate: 'Ares',
    ratio: 1.143,
    because: 'Doing it, rather than arranging it.',
  },
  {
    file: 'hermes.webp',
    plate: 'Hermes',
    ratio: 1.272,
    because: 'Messenger, and the god of thieves.',
  },
] as const;

/** Where the files live. Also printed on an empty plate, so it is findable. */
export const PAINTING_DIR = '/paintings/';

/**
 * The brass plate under a frame: the god's name, cut into brass.
 *
 * Drawn rather than modelled. Nine letters of extruded geometry per plate is
 * nine plates' worth of glyph meshes for text two centimetres high, and a
 * texture of small caps on a metal ground reads better at every distance the
 * player is ever at.
 */
export function plateTexture(painting: Painting, width = 512): CanvasTexture | null {
  // No DOM in the headless builder tests. The plate stays blank brass, and
  // every structural test still runs.
  if (typeof document === 'undefined') return null;

  const height = Math.round(width / 5.5);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#9d7f3f';
    ctx.fillRect(0, 0, width, height);
    // A darker line inside the edge, which is what makes a flat rectangle read
    // as a plate screwed to a wall rather than a swatch.
    ctx.strokeStyle = '#6d5526';
    ctx.lineWidth = 3;
    ctx.strokeRect(7, 7, width - 14, height - 14);

    ctx.fillStyle = '#2a2008';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${Math.round(height * 0.44)}px Georgia, serif`;
    // Letter-spaced by hand: canvas has no tracking, and a name cut in brass
    // without it reads as a caption.
    const name = painting.plate.toUpperCase().split('').join('\u2009\u2009');
    ctx.fillText(name, width / 2, height / 2 + 1);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

const loader = new TextureLoader();

/**
 * The cutout for a frame.
 *
 * Returns null and loads nothing when there is no DOM, so the frame hangs with
 * its gesso ground and its plate and the room still builds. `onLoaded` fires
 * only on success: a missing file costs one 404 and changes nothing.
 */
export function paintingTexture(
  painting: Painting,
  onLoaded: (texture: Texture) => void,
): null {
  if (typeof document === 'undefined') return null;

  loader.load(
    `${PAINTING_DIR}${painting.file}`,
    (texture) => {
      texture.colorSpace = SRGBColorSpace;
      texture.minFilter = LinearFilter;
      onLoaded(texture);
    },
    undefined,
    () => {
      // Expected while a file is missing. Not worth logging on every entry.
    },
  );
  return null;
}
