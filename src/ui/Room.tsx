/**
 * A room.
 *
 * Text-first on purpose. This is the whole game, playable, before any of it is
 * 3D — which is the only honest way to find out whether the Ocampo hour lands
 * while it is still cheap to change. When the 3D arrives it replaces the
 * *presentation* of this component and not one line of what it does.
 */

import { Suspense, lazy, useMemo, useState } from 'react';
import {
  CLUES,
  GLYPHS,
  OMITTED,
  ROOM_NARRATOR,
  type ObjectId,
  type RoomId,
} from '@/game/mystery';
import { isBuilt } from '@/three/built';
import {
  GLYPH_LESSON,
  OBJECT_NAMES,
  ROOM_CHROME,
  SIGHTINGS,
  cluesOn,
  leaksIn,
  objectsIn,
} from '@/game/discovery';
import { CASE_NOTES } from '@/game/people';
import { canRead, hasExamined, useGame } from '@/game/store';
import { Panel, Rule, SmallCaps, Thing } from './atoms';
/**
 * three.js is 680 kB and exactly one room needs it. Loading it lazily means
 * the title screen and the four prose rooms never fetch it at all, and the
 * corridor pays for it once, on entry.
 */
const RoomView = lazy(() => import('@/three/RoomView').then((m) => ({ default: m.RoomView })));

export function Room({ room }: { room: RoomId }) {
  const chrome = ROOM_CHROME[room];
  const narrator = ROOM_NARRATOR[room];
  const held = useGame((s) => s.held);
  const examined = useGame((s) => s.examined);
  const marked = useGame((s) => s.marked);
  const examine = useGame((s) => s.examine);
  const take = useGame((s) => s.take);
  const mark = useGame((s) => s.mark);

  const [open, setOpen] = useState<ObjectId | null>(null);
  const things = useMemo(() => objectsIn(room), [room]);
  const leaks = useMemo(() => leaksIn(room), [room]);
  const readable = canRead({ held });

  const openObject = (object: ObjectId) => {
    setOpen(object);
    examine(room, object);

    // The desert teaches reading. It is the one thing in the game that is not
    // evidence and cannot be cited.
    if (room === GLYPH_LESSON.room && object === GLYPH_LESSON.on) {
      take(GLYPHS);
      return;
    }

    // Every clue the object carries, not merely the first. Two objects in this
    // game carry two apiece.
    for (const clue of cluesOn(room, object)) {
      if (CLUES[clue].requires.every((need) => held.includes(need))) take(clue);
    }
  };

  const openClues = open ? cluesOn(room, open) : [];
  const openIsLesson = open === GLYPH_LESSON.on && room === GLYPH_LESSON.room;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <header>
        <SmallCaps className="text-[0.65rem] uppercase opacity-50">{chrome.place}</SmallCaps>
        <h1 className="mt-1 text-3xl font-light tracking-wide">{chrome.title}</h1>
        <Rule className="my-5" />
        <p className="text-[1.05rem] leading-relaxed opacity-90">{chrome.arrival}</p>
        <p className="mt-4 text-sm italic opacity-55">{chrome.costume}</p>
        {narrator ? (
          <p className="mt-4 text-sm opacity-65">
            This is {CASE_NOTES[narrator].name}&rsquo;s account of the evening. One thing that
            should be here is not.
          </p>
        ) : (
          <p className="mt-4 text-sm opacity-65">
            Nobody is telling you about this room. It is the only one that is simply true.
          </p>
        )}
      </header>

      {/* The first room to exist in three dimensions. The others are still
          prose, and the game does not care which is which: both call the same
          openObject, so a room can be built without touching the mystery. */}
      {isBuilt(room) ? (
        <div className="mt-8">
          <Suspense
            fallback={
              <div className="grid h-[60vh] min-h-[380px] w-full place-items-center border border-current/15 text-xs smallcaps uppercase opacity-40">
                The corridor is being drawn
              </div>
            }
          >
          <RoomView
            room={room}
            onPick={(p) => {
              if (p.pick === 'leak') {
                if (p.leakId) mark(p.leakId);
              } else if (p.pick !== 'figure') {
                openObject(p.pick);
              }
            }}
          />
          </Suspense>
        </div>
      ) : null}

      <Rule className="my-8" />

      <div className="grid items-start gap-8 md:grid-cols-[1fr_1.2fr]">
        <section>
          <SmallCaps className="text-[0.6rem] uppercase opacity-45">In the room</SmallCaps>
          <ul className="mt-3">
            {things.map((object) => {
              const name = OBJECT_NAMES[object][room];
              const isLesson = room === GLYPH_LESSON.room && object === GLYPH_LESSON.on;
              const carries =
                cluesOn(room, object).some((c) => !held.includes(c)) || (isLesson && !readable);
              return (
                <li key={object}>
                  <Thing
                    name={name}
                    looked={hasExamined({ examined }, room, object)}
                    carries={carries}
                    onClick={() => openObject(object)}
                  />
                </li>
              );
            })}
          </ul>

          {OMITTED[room] ? (
            <p className="mt-6 text-xs leading-relaxed opacity-40">
              Eleven things. Every other account has twelve.
            </p>
          ) : null}

          {leaks.length > 0 ? (
            <div className="mt-8">
              {/* Neutral on purpose. A heading that says "does not belong
                  here" has already done the noticing for the player, which is
                  the one thing this room is for. */}
              <SmallCaps className="text-[0.6rem] uppercase opacity-45">Also here</SmallCaps>
              <ul className="mt-3 space-y-1">
                {leaks.map((leak) => (
                  <li key={leak.id}>
                    <Thing
                      name={leak.object}
                      looked={marked.includes(leak.id)}
                      carries={false}
                      foreign={marked.includes(leak.id)}
                      onClick={() => mark(leak.id)}
                    />
                    {marked.includes(leak.id) ? (
                      <p className="pl-5 pb-2 text-xs leading-relaxed opacity-60">
                        {ROOM_CHROME[leak.from].title}, in {ROOM_CHROME[room].title}. At{' '}
                        {leak.slot}.{' '}
                        {leak.narratorMentions ? (
                          <span className="opacity-80">
                            The account mentions this one by name, unprompted.
                          </span>
                        ) : (
                          leak.proves
                        )}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        {/* Sticky, so the thing you are reading does not scroll away from the
            list of things you could read instead. */}
        <section className="md:sticky md:top-20 md:self-start">
          {open === null ? (
            <Panel className="text-sm leading-relaxed opacity-55">
              Look at something. A dot means it is still holding something you have not taken.
            </Panel>
          ) : (
            <Panel>
              <SmallCaps className="text-[0.6rem] uppercase opacity-45">
                {OBJECT_NAMES[open][room]}
              </SmallCaps>
              {openIsLesson ? (
                <>
                  <p className="mt-3 leading-relaxed">{GLYPH_LESSON.look}</p>
                  <Rule className="my-4" />
                  <p className="leading-relaxed">{GLYPH_LESSON.take}</p>
                  <p className="mt-4 text-xs smallcaps uppercase text-[var(--accent)]">
                    You can read the notation
                  </p>
                </>
              ) : openClues.length > 0 ? (
                <div className="space-y-5">
                  {openClues.map((clue) => {
                    const sighting = SIGHTINGS[clue];
                    const gateOpen = CLUES[clue].requires.every((n) => held.includes(n));
                    return (
                      <div key={clue}>
                        <p className="mt-3 leading-relaxed">{sighting.look}</p>
                        {gateOpen ? (
                          <>
                            <Rule className="my-4" />
                            <p className="leading-relaxed">{sighting.take}</p>
                            <p className="mt-3 text-xs smallcaps uppercase text-[var(--accent)]">
                              {held.includes(clue)
                                ? `Taken \u2014 ${CLUES[clue].name}`
                                : CLUES[clue].name}
                            </p>
                          </>
                        ) : (
                          <p className="mt-3 text-sm italic opacity-50">
                            You can see there is something here and you cannot make it mean
                            anything yet.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-3 leading-relaxed opacity-60">
                  Nothing in it. Which is worth knowing, in a room somebody built to be looked at.
                </p>
              )}
            </Panel>
          )}
        </section>
      </div>
    </div>
  );
}
