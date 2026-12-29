/**
 * Evidence, full screen.
 *
 * The caption card at the bottom of the room was the wrong shape for what it
 * holds. The game asks the player to reason from objects — a knot crushed into
 * a rope, four stones off a basin rim, nine marks cut into a fountain — and
 * then showed them a paragraph in a box over a dark room with the object
 * itself nine pixels wide somewhere behind it. You cannot examine anything
 * that way; you can only read about it.
 *
 * So examining something fills the screen: the object itself, lifted out of
 * the room and turning slowly under a light, and beside it what you see and
 * what it means. The same treatment the prologue gives a card, for the same
 * reason — the thing is the point, so the thing gets the room.
 *
 * The arrival text stays a caption. That is a description of a place and it
 * belongs over the place.
 */

import { useEffect } from 'react';
import { CLUES, GLYPHS, type ObjectId, type RoomId } from '@/game/mystery';
import { GLYPH_LESSON, OBJECT_NAMES, SIGHTINGS, cluesOn } from '@/game/discovery';
import { Closeup } from '@/three/Closeup';
import { Button, Glossed, Rule, SmallCaps } from './atoms';

export function Examine({
  room,
  object,
  held,
  onClose,
}: {
  room: RoomId;
  object: ObjectId;
  held: readonly string[];
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Eaten here, so closing the thing you are looking at does not also
        // walk you out of the room you found it in.
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const isLesson = object === GLYPH_LESSON.on && room === GLYPH_LESSON.room;
  const clues = cluesOn(room, object);

  return (
    <div className="examine-sheet fixed inset-0 z-30 flex flex-col lg:flex-row" role="dialog">
      {/* The object. Given the larger half, because it is the evidence and
          the text is the note about it. */}
      <div className="examine-stage relative min-h-[34vh] flex-1 lg:min-h-0">
        <Closeup room={room} object={object} />
        <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-[0.55rem] smallcaps uppercase opacity-35">
          drag is off here — it turns by itself
        </p>
      </div>

      <div className="examine-note flex max-h-[66vh] w-full flex-col overflow-y-auto p-7 sm:p-10 lg:max-h-none lg:w-[26rem] xl:w-[32rem]">
        <SmallCaps className="text-[0.6rem] uppercase text-[var(--accent)]">
          {OBJECT_NAMES[object][room]}
        </SmallCaps>

        <div className="mt-5 space-y-5 text-[0.95rem] leading-relaxed">
          {isLesson ? (
            <>
              <p><Glossed text={GLYPH_LESSON.look} /></p>
              <Rule className="my-4" />
              <p><Glossed text={GLYPH_LESSON.take} /></p>
              <p className="text-xs smallcaps uppercase text-[var(--accent)]">
                You can read the notation
              </p>
            </>
          ) : clues.length === 0 ? (
            <p className="opacity-80">
              Nothing in it. Which is worth knowing, in a room somebody built to be looked at.
            </p>
          ) : (
            clues.map((clue) => {
              const sighting = SIGHTINGS[clue];
              const gateOpen = CLUES[clue].requires.every((n) => held.includes(n));
              return (
                <div key={clue}>
                  <p><Glossed text={sighting.look} /></p>
                  {gateOpen ? (
                    <>
                      <Rule className="my-4" />
                      <p><Glossed text={sighting.take} /></p>
                      <p className="mt-4 text-xs smallcaps uppercase text-[var(--accent)]">
                        {held.includes(clue) ? `Taken — ${CLUES[clue].name}` : CLUES[clue].name}
                      </p>
                    </>
                  ) : (
                    <p className="mt-3 text-sm italic opacity-70">
                      You can see there is something here and you cannot make it mean anything yet.
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="mt-auto pt-8">
          <Button onClick={onClose}>Put it back</Button>
        </div>
      </div>
    </div>
  );
}

/** The glyph lesson is examined like anything else. Re-exported for clarity. */
export { GLYPHS };
