/**
 * The shell.
 *
 * Holds where you are — the common room, or one of the five accounts — whether
 * the book or the playbook is open, and the CSS variables that make the whole
 * page change when you move. The room's own palette lives on `:root`, so
 * changing room redresses every surface at once rather than swapping a panel,
 * which is the morph in text before the morph exists in three dimensions.
 *
 * There is no room switcher. There was, as a row of tabs along the top, and it
 * made the game read as a website with a 3D widget in it. The five rooms are
 * now reached the way rooms are reached: by walking to a door.
 */

import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import type { RoomId } from '@/game/mystery';
import { ROOM_CHROME } from '@/game/discovery';
import { playAmbience, unlockAudio } from '@/engine/audio';
import { blots, provenIds, useGame, useHoldingUp } from '@/game/store';
import { Prologue } from './Prologue';
import { Room } from './Room';
import { Journal } from './Journal';
import { Playbook } from './Playbook';
import { Ending } from './Ending';
import { Button, SmallCaps } from './atoms';

const HubView = lazy(() => import('@/three/HubView').then((m) => ({ default: m.HubView })));

/** The hall's own palette: the real house, not anybody's account of it. */
const HALL = { ink: '#e8e2d4', page: '#15110d', accent: '#c8a964' } as const;

export function App() {
  const room = useGame((s) => s.room);
  const inHub = useGame((s) => s.inHub);
  const started = useGame((s) => s.started);
  const diary = useGame((s) => s.diary);
  const outcome = useGame((s) => s.outcome);
  const enter = useGame((s) => s.enter);
  const leave = useGame((s) => s.leave);
  const begin = useGame((s) => s.begin);
  const seenPrologue = useGame((s) => s.seenPrologue);
  const finishPrologue = useGame((s) => s.finishPrologue);
  const [open, setOpen] = useState<'book' | 'playbook' | null>(null);
  // Read inside the key handler, which is bound once and must not see a stale
  // `open` from the render it was created in.
  const openRef = useRef(open);
  openRef.current = open;

  // Where you are owns the palette. One effect, one source of truth.
  useEffect(() => {
    const chrome = inHub ? HALL : ROOM_CHROME[room];
    const root = document.documentElement;
    root.style.setProperty('--ink', chrome.ink);
    root.style.setProperty('--page', chrome.page);
    root.style.setProperty('--accent', chrome.accent);
  }, [room, inHub]);

  // Audio is driven from here and owned by the module, never by a component.
  useEffect(() => {
    if (started && !inHub) playAmbience(room);
  }, [room, started, inHub]);

  /**
   * J is the book, P is the playbook, Escape closes whichever is open and
   * otherwise steps back out to the hall.
   *
   * Guarded on the modifier keys: without that, ⌘J and ⌘P stop being the
   * browser's own shortcuts and start being the journal.
   */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === 'j') setOpen((o) => (o === 'book' ? null : 'book'));
      if (key === 'p') setOpen((o) => (o === 'playbook' ? null : 'playbook'));
      if (e.key === 'Escape') {
        // Close what is open; if nothing is, step back out to the hall. Not
        // folded into the state updater: an updater must stay pure, or React
        // calling it twice in development walks you out of the room twice.
        if (openRef.current !== null) setOpen(null);
        else leave();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [leave]);

  if (!started) return <Title onBegin={() => { unlockAudio(); begin(); }} />;

  // The conservatory, and then the seven cards. Once, and never again on this
  // save — a prologue you have to sit through twice is a prologue people skip
  // the first time in case they have to.
  if (!seenPrologue) return <Prologue onDone={finishPrologue} />;

  // Once the case has been presented the house has nothing left to show but
  // what happened. There is no going back into the rooms to tidy the record.
  if (outcome) return <Ending />;

  const controls = (
    <div className="absolute right-5 top-4 flex items-center gap-3">
      <SmallCaps className="over-text hidden text-[0.6rem] uppercase opacity-65 sm:inline">
        {provenIds({ diary }).size} proven
        {blots({ diary }) > 0 ? ` · ${blots({ diary })} blots` : ''}
      </SmallCaps>
      {/* The HUD layer is transparent to the pointer, so each control has to
          take it back for itself. */}
      <div className="pointer-events-auto flex gap-2">
        {!inHub ? (
          <Button className="over" onClick={leave}>
            Hall
          </Button>
        ) : null}
        <Button className="over" onClick={() => setOpen('playbook')}>
          Playbook
        </Button>
        <Button className="over" onClick={() => setOpen('book')}>
          Case book
        </Button>
      </div>
    </div>
  );

  return (
    <div className="h-full">
      <Suspense fallback={<Drawing />}>
        {inHub ? (
          <HubView onEnter={enter}>
            <Hall />
            {controls}
          </HubView>
        ) : (
          /* Keyed on the room: the open caption is local to Room, and without
             this, walking from the Long Room to the Hall leaves it showing an
             object the Hall does not contain. */
          <Room key={room} room={room as RoomId} hud={controls} />
        )}
      </Suspense>

      {open === 'book' ? <Journal onClose={() => setOpen(null)} /> : null}
      {open === 'playbook' ? <Playbook onClose={() => setOpen(null)} /> : null}
    </div>
  );
}

/** The hall's own corner of the HUD. */
function Hall() {
  const visited = useGame((s) => s.visited);
  const waiting = useHoldingUp();
  return (
    <header className="over-text absolute left-5 top-4 max-w-xs">
      <SmallCaps className="text-[0.62rem] uppercase opacity-70">Veyle House</SmallCaps>
      <h1 className="text-xl font-light tracking-wide">The Entrance Hall</h1>
      <p className="mt-1 text-[0.72rem] leading-snug opacity-75">
        Five doors, and five accounts of the same evening behind them. They open one at a
        time. Walk to one that will.
      </p>
      {/* Why the rest are shut. Not what is missing, and not where — only
          which room has not finished with you, so that standing in a hall of
          shut doors is never a dead end with no reason given. */}
      {waiting && waiting.left > 0 ? (
        <p className="mt-2 text-[0.72rem] italic leading-snug opacity-70">
          {ROOM_CHROME[waiting.room].title} has not finished with you.
        </p>
      ) : null}
      <p className="mt-2 text-[0.6rem] smallcaps uppercase opacity-60">
        {visited.length} of 5 entered
      </p>
    </header>
  );
}

function Drawing() {
  return (
    <div className="fixed inset-0 grid place-items-center">
      <p className="text-xs smallcaps uppercase opacity-40">Veyle House is being drawn</p>
    </div>
  );
}

function Title({ onBegin }: { onBegin: () => void }) {
  return (
    <div className="grid min-h-full place-items-center px-6">
      <div className="max-w-xl text-center">
        <SmallCaps className="text-[0.65rem] uppercase opacity-40">Veyle House</SmallCaps>
        <h1 className="mt-2 text-5xl font-light tracking-wider">Nine Fathoms</h1>
        <div className="rule mx-auto my-7 w-16" />
        <p className="leading-relaxed opacity-75">
          Auguste Veyle was found on the tiles of his own conservatory at twenty past midnight,
          drowned, and dry. Seven people were in the house, the causeway was under water, and all
          seven of them tried.
        </p>
        <p className="mt-4 text-sm leading-relaxed opacity-50">
          Six attempts failed. One did not. The house opens one account at a time, and you may
          always walk back into a room you have been in. Nothing is timed and nothing is missable.
          The only thing the house asks is that you be able to say what your conclusions rest on.
        </p>
        <div className="mt-9">
          <Button tone="loud" onClick={onBegin}>
            Begin
          </Button>
        </div>
      </div>
    </div>
  );
}
