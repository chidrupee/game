/**
 * The seven paintings.
 *
 * Every one is a real work in the public domain, and none of them is in this
 * repository. They are loaded at runtime from `public/paintings/`, and if a
 * file is not there the frame hangs with a plate on it naming what belongs in
 * it. That is deliberate on two counts.
 *
 * First, the standing constraint: no artwork in this game is machine
 * generated, ever. An empty frame is the correct state of a frame whose
 * painting has not been downloaded yet. Inventing something to fill it is the
 * one thing that must not happen.
 *
 * Second, these are photographs of paintings, so the dresser leaves them
 * alone — re-tinting a Titian to match the marble is not a style choice, it
 * is defacing the thing the room exists to show.
 */

import { CanvasTexture, LinearFilter, SRGBColorSpace, Texture, TextureLoader } from 'three';

export interface Painting {
  /** The file to drop into public/paintings/. */
  readonly file: string;
  readonly title: string;
  readonly painter: string;
  readonly died: number;
  /** Roughly w/h, so the frame is cut to the picture rather than the reverse. */
  readonly ratio: number;
  /** Why this one hangs in the hall of a woman who drowned nine men. */
  readonly because: string;
}

export const PAINTINGS: readonly Painting[] = [
  {
    file: 'charon.jpg',
    title: 'Charon Crossing the Styx',
    painter: 'Joachim Patinir',
    died: 1524,
    ratio: 1.55,
    because: 'A ferryman, and water with people under it.',
  },
  {
    file: 'dante.jpg',
    title: 'Dante and Virgil in Hell',
    painter: 'William-Adolphe Bouguereau',
    died: 1905,
    ratio: 1.22,
    because: 'Two men watching something they will not stop.',
  },
  {
    file: 'sisyphus.jpg',
    title: 'Sisyphus',
    painter: 'Titian',
    died: 1576,
    ratio: 0.62,
    because: 'Work that is never finished and never counted.',
  },
  {
    file: 'prometheus.jpg',
    title: 'Prometheus Bound',
    painter: 'Peter Paul Rubens',
    died: 1640,
    ratio: 1.16,
    because: 'Punished for the thing he was right about.',
  },
  {
    file: 'hydra.jpg',
    title: 'Hercules and the Hydra',
    painter: 'Gustave Moreau',
    died: 1898,
    ratio: 0.74,
    because: 'Nine heads. She has never explained this one.',
  },
  {
    file: 'orpheus.jpg',
    title: 'Orpheus',
    painter: 'Gustave Moreau',
    died: 1898,
    ratio: 0.78,
    because: 'A head carried away from the body, still singing.',
  },
  {
    file: 'perseus.jpg',
    title: 'Perseus and Andromeda',
    painter: 'Frederic Leighton',
    died: 1896,
    ratio: 0.71,
    because: 'A rescue, from a monster, by somebody who was paid.',
  },
] as const;

/** Where the files go. Also printed on the empty plate, so it is findable. */
export const PAINTING_DIR = '/paintings/';

/**
 * The plate on an empty frame: the title, the painter, and the filename to
 * drop in. Drawn, not generated — it is a label, not a picture.
 */
function plate(painting: Painting, width = 512): CanvasTexture | null {
  // No DOM: the room builders are unit-tested headless, where there is no
  // canvas to draw a plate on and no point loading an image. The frame hangs
  // empty and every structural test still runs.
  if (typeof document === 'undefined') return null;

  const height = Math.round(width / painting.ratio);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#2b2a26';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#6a6250';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, width - 28, height - 28);

    ctx.fillStyle = '#c9bfa6';
    ctx.textAlign = 'center';
    const mid = height / 2;

    ctx.font = `italic ${Math.round(width / 16)}px Georgia, serif`;
    wrap(ctx, painting.title, width / 2, mid - width / 14, width - 70, width / 13);

    ctx.font = `${Math.round(width / 26)}px Georgia, serif`;
    ctx.fillStyle = '#9d947f';
    ctx.fillText(painting.painter, width / 2, mid + width / 22);

    ctx.font = `${Math.round(width / 34)}px ui-monospace, monospace`;
    ctx.fillStyle = '#7b7362';
    ctx.fillText(`${PAINTING_DIR}${painting.file}`, width / 2, mid + width / 10);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  max: number,
  lineHeight: number,
): void {
  const words = text.split(' ');
  let line = '';
  let at = y;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      ctx.fillText(line, x, at);
      line = word;
      at += lineHeight;
    } else {
      line = next;
    }
  }
  ctx.fillText(line, x, at);
}

const loader = new TextureLoader();

/**
 * The texture for a frame: the plate now, and the painting itself later if the
 * file turns out to be there. `onLoaded` fires only on success, so a missing
 * file costs one 404 and changes nothing.
 */
export function paintingTexture(
  painting: Painting,
  onLoaded: (texture: Texture) => void,
): CanvasTexture | null {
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
      // Expected until the files are downloaded. Not an error worth logging on
      // every entry to the room.
    },
  );
  return plate(painting);
}
