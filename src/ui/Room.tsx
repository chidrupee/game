/**
 * A room, as a place rather than as a page.
 *
 * The first version of this was a scrolling document with the 3D in a box
 * halfway down and an HTML list of the furniture underneath, which read as an
 * interactive article about a room. Now the room fills the window and
 * everything else floats over it: the title in one corner, the way out in
 * another, and a caption card that rises from the bottom when you examine
 * something.
 *
 * The list of objects is gone on purpose. What is clickable is now discovered
 * by moving the mouse over the room — which is what the hover lift and the
 * floating label in `Stage` are for, and why they had to land first.
 */

import { Suspense, lazy, useState } from 'react';
import { CLUES, GLYPHS, ROOM_NARRATOR, type ObjectId, type RoomId } from '@/game/mystery';
import { isBuilt } from '@/three/built';
import { GLYPH_LESSON, OBJECT_NAMES, ROOM_CHROME, SIGHTINGS, cluesOn } from '@/game/discovery';
import { CASE_NOTES } from '@/game/people';
import { useGame, useOutstanding } from '@/game/store';
import { Rule, SmallCaps, Glossed } from './atoms';
import { Plate } from './Plate';

/**
 * three.js is 680 kB and only the rooms need it. Loading it lazily means the
 * title screen never fetches it at all.
 */
const RoomView = lazy(() => import('@/three/RoomView').then((m) => ({ default: m.RoomView })));

export function Room({ room, hud: controls }: { room: RoomId; hud?: React.ReactNode }) {
  const chrome = ROOM_CHROME[room];
  const narrator = ROOM_NARRATOR[room];
  const held = useGame((s) => s.held);
  const examine = useGame((s) => s.examine);
  const take = useGame((s) => s.take);
  const mark = useGame((s) => s.mark);
  const marked = useGame((s) => s.marked);

  const [open, setOpen] = useState<ObjectId | null>(null);
  /** The arrival text, until the first thing is looked at. */
  const [arrived, setArrived] = useState(true);
  /** A painting lifted off the wall and shown whole. */
  const [plate, setPlate] = useState<string | null>(null);
  const outstanding = useOutstanding();

  const openObject = (object: ObjectId) => {
    setOpen(object);
    setArrived(false);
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

  const onPick = (pick: string, leakId?: string, painting?: string) => {
    if (pick === 'painting') {
      // Not one of the twelve, and nothing to examine — a painting is a thing
      // to look at, so looking at it is the whole interaction.
      if (painting) setPlate(painting);
      return;
    }
    if (pick === 'leak') {
      if (leakId) {
        mark(leakId);
        setOpen(null);
        setArrived(false);
      }
      return;
    }
    if (pick !== 'figure') openObject(pick as ObjectId);
  };

  const hud = (
    <>
      {controls}
      {/* Top left: where you are, and whose version of it. */}
      <header className="over-text absolute left-5 top-4 max-w-xs">
        <SmallCaps className="text-[0.62rem] uppercase opacity-70">{chrome.place}</SmallCaps>
        <h1 className="text-xl font-light tracking-wide">{chrome.title}</h1>
        <p className="mt-1 text-[0.72rem] italic leading-snug opacity-75">
          {narrator
            ? `${CASE_NOTES[narrator].name}'s account. One thing that should be here is not.`
            : 'Nobody is telling you about this room.'}
        </p>
        {/* How much of this room is still unread. A count and nothing else:
            it stops a player leaving a room they have not finished without
            telling them which object or where to look. Look up, and look at
            the far ends of the walls — the two things this room is gated on
            are a chandelier and a picture at the end of a wall, and a
            playthrough that clicked only the middle of the screen came away
            with neither and could not open a single further door. */}
        {outstanding.length > 0 ? (
          <p className="mt-2 text-[0.6rem] smallcaps uppercase opacity-55">
            {outstanding.length} still to find here
          </p>
        ) : (
          <p className="mt-2 text-[0.6rem] smallcaps uppercase opacity-45">
            nothing left in this room
          </p>
        )}
      </header>

      {/* Bottom centre: the caption card. Over the room, never beside it. */}
      {arrived ? (
        <Caption title={chrome.title}>
          <p className="leading-relaxed"><Glossed text={chrome.arrival} /></p>
          <p className="mt-3 text-sm italic opacity-80">{chrome.costume}</p>
        </Caption>
      ) : open !== null ? (
        <Caption title={OBJECT_NAMES[open][room]} onClose={() => setOpen(null)}>
          <Sighting room={room} object={open} held={held} />
        </Caption>
      ) : null}

      {marked.length > 0 ? (
        <p className="over-text absolute right-5 top-28 text-right text-[0.6rem] smallcaps uppercase opacity-65">
          {marked.length} marked out of place
        </p>
      ) : null}
    </>
  );

  // All five are built. Kept as a guard rather than deleted, because the
  // registry is still what decides whether a room exists in three dimensions.
  if (!isBuilt(room)) return <Drawing title={chrome.title} />;

  return (
    <Suspense fallback={<Drawing title={chrome.title} />}>
      <RoomView room={room} onPick={(p) => onPick(p.pick, p.leakId, p.painting)}>
        {hud}
      </RoomView>
      {plate ? <Plate file={plate} onClose={() => setPlate(null)} /> : null}
    </Suspense>
  );
}

/** The window while the room is still being drawn. */
function Drawing({ title }: { title: string }) {
  return (
    <div className="fixed inset-0 grid place-items-center">
      <p className="text-xs smallcaps uppercase opacity-40">{title} is being drawn</p>
    </div>
  );
}

/**
 * The card that rises over the room.
 *
 * `pointer-events-auto` on the card alone: the HUD layer lets the pointer
 * through, so the room behind the card stays walkable and clickable.
 */
function Caption({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose?: () => void;
}) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-16 flex justify-center px-4">
      <div className="over caption pointer-events-auto max-h-[46vh] w-full max-w-xl overflow-y-auto p-6">
        <div className="flex items-baseline justify-between gap-4">
          <SmallCaps className="text-[0.65rem] uppercase text-[var(--accent)]">{title}</SmallCaps>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 text-[0.6rem] smallcaps uppercase opacity-60 hover:opacity-100"
            >
              Close
            </button>
          ) : null}
        </div>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}

/** What one object says, and what it gives up once you can read it. */
export function Sighting({
  room,
  object,
  held,
}: {
  room: RoomId;
  object: ObjectId;
  held: readonly string[];
}) {
  const isLesson = object === GLYPH_LESSON.on && room === GLYPH_LESSON.room;
  if (isLesson) {
    return (
      <>
        <p className="leading-relaxed"><Glossed text={GLYPH_LESSON.look} /></p>
        <Rule className="my-4" />
        <p className="leading-relaxed"><Glossed text={GLYPH_LESSON.take} /></p>
        <p className="mt-3 text-xs smallcaps uppercase text-[var(--accent)]">
          You can read the notation
        </p>
      </>
    );
  }

  const clues = cluesOn(room, object);
  if (clues.length === 0) {
    return (
      <p className="leading-relaxed opacity-80">
        Nothing in it. Which is worth knowing, in a room somebody built to be looked at.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      {clues.map((clue) => {
        const sighting = SIGHTINGS[clue];
        const gateOpen = CLUES[clue].requires.every((n) => held.includes(n));
        return (
          <div key={clue}>
            <p className="leading-relaxed"><Glossed text={sighting.look} /></p>
            {gateOpen ? (
              <>
                <Rule className="my-4" />
                <p className="leading-relaxed"><Glossed text={sighting.take} /></p>
                <p className="mt-3 text-xs smallcaps uppercase text-[var(--accent)]">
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
      })}
    </div>
  );
}
