/**
 * A painting, off the wall.
 *
 * The Hall of the Nine is a room whose whole argument is its pictures, and
 * until now the player could walk up to one and do nothing — the count was
 * the clue and the paintings themselves were scenery you squinted at from
 * three metres away in a room lit at a fifth of a stop.
 *
 * Clicking one lifts it off the wall and shows it whole, the way the prologue
 * shows a card: the image large on a dark ground, its name on brass under it,
 * and one line about why it is on that wall. Dismissed by clicking anywhere,
 * by Escape, or by the one button.
 *
 * It says why the painting hangs there, and nothing about the case. She hung
 * gods where the names should have been, and the game never says so out loud;
 * a plate that explained the count would be the game explaining its own clue.
 */

import { useEffect } from 'react';
import { PAINTINGS, PAINTING_DIR, SPARES } from '@/three/paintings';
import { Button, SmallCaps } from './atoms';

const ALL = [...PAINTINGS, ...SPARES];

export function Plate({ file, onClose }: { file: string; onClose: () => void }) {
  const painting = ALL.find((p) => p.file === file);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // This is the innermost thing open, so it eats the key rather than
        // letting the room's own Escape walk the player out to the hall.
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  if (!painting) return null;

  return (
    <div
      className="plate-sheet fixed inset-0 z-30 grid cursor-zoom-out place-items-center px-6 py-10"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="flex max-h-full w-full max-w-4xl flex-col items-center gap-6 sm:flex-row sm:gap-12"
        onClick={(e) => e.stopPropagation()}
        role="presentation"
      >
        <div className="plate-frame">
          <img src={`${PAINTING_DIR}${painting.file}`} alt={painting.plate} className="plate-art" />
        </div>

        <div className="flex-1 text-center sm:text-left">
          <SmallCaps className="text-[0.6rem] uppercase opacity-55">Hung in this room</SmallCaps>
          <h2 className="mt-2 text-4xl font-light tracking-wide">{painting.plate}</h2>
          <div className="rule my-5 w-12 opacity-40 mx-auto sm:mx-0" />
          <p className="text-sm leading-relaxed opacity-75">{painting.because}</p>
          <div className="mt-8">
            <Button onClick={onClose}>Back to the room</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
