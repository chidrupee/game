/**
 * The shell.
 *
 * Holds three things: which room you are in, whether the book is open, and the
 * CSS variables that make the whole page change when you move. The room's own
 * palette lives on `:root`, so changing room redresses every surface at once
 * rather than swapping a panel — which is the morph, in text, before the morph
 * exists in three dimensions.
 */

import { useEffect, useState } from 'react';
import { ROOMS, type RoomId } from '@/game/mystery';
import { ROOM_CHROME } from '@/game/discovery';
import { playAmbience, unlockAudio } from '@/engine/audio';
import { blots, provenIds, useGame } from '@/game/store';
import { Room } from './Room';
import { Journal } from './Journal';
import { Ending } from './Ending';
import { Button, SmallCaps } from './atoms';

export function App() {
  const room = useGame((s) => s.room);
  const started = useGame((s) => s.started);
  const diary = useGame((s) => s.diary);
  const outcome = useGame((s) => s.outcome);
  const enter = useGame((s) => s.enter);
  const begin = useGame((s) => s.begin);
  const [bookOpen, setBookOpen] = useState(false);

  // The room owns the palette. One effect, one source of truth.
  useEffect(() => {
    const chrome = ROOM_CHROME[room];
    const root = document.documentElement;
    root.style.setProperty('--ink', chrome.ink);
    root.style.setProperty('--page', chrome.page);
    root.style.setProperty('--accent', chrome.accent);
  }, [room]);

  // Audio is driven from here and owned by the module, never by a component.
  useEffect(() => {
    if (started) playAmbience(room);
  }, [room, started]);

  // The book opens and closes on J, and Escape always closes it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'j' || e.key === 'J') setBookOpen((o) => !o);
      if (e.key === 'Escape') setBookOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!started) return <Title onBegin={() => { unlockAudio(); begin(); }} />;

  // Once the case has been presented the house has nothing left to show but
  // what happened. There is no going back into the rooms to tidy the record.
  if (outcome) return <Ending />;

  return (
    <div className="min-h-full">
      <nav className="sticky top-0 z-30 border-b border-current/10 bg-[var(--page)]">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-1 gap-y-2 px-6 py-3">
          {ROOMS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => enter(id)}
              className={[
                'px-2.5 py-1.5 text-[0.6rem] smallcaps uppercase transition-colors',
                room === id
                  ? 'text-[var(--accent)] border-b border-[var(--accent)]'
                  : 'opacity-45 hover:opacity-100',
              ].join(' ')}
            >
              {ROOM_CHROME[id].title}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-4 pl-6">
            <SmallCaps className="hidden text-[0.6rem] uppercase opacity-35 sm:inline">
              {provenIds({ diary }).size} proven
              {blots({ diary }) > 0 ? ` · ${blots({ diary })} blots` : ''}
            </SmallCaps>
            <Button onClick={() => setBookOpen(true)}>Case book</Button>
          </div>
        </div>
      </nav>

      {/* Keyed on the room: the open-object panel is local to Room, and
          without this, walking from the Long Room to the Hall leaves it
          showing an object the Hall does not contain. */}
      <Room key={room} room={room as RoomId} />

      {bookOpen ? <Journal onClose={() => setBookOpen(false)} /> : null}
    </div>
  );
}

function Title({ onBegin }: { onBegin: () => void }) {
  return (
    <div className="grid min-h-full place-items-center px-6">
      <div className="max-w-xl text-center">
        <SmallCaps className="text-[0.65rem] uppercase opacity-40">Veyle House</SmallCaps>
        <h1 className="mt-2 text-5xl font-light tracking-wider">The Unobserved Hour</h1>
        <div className="rule mx-auto my-7 w-16" />
        <p className="leading-relaxed opacity-75">
          Auguste Veyle was found under the glass roof of his own conservatory at twenty past
          midnight. Nineteen guests, four accounts of the evening, and not one of them true all the
          way through.
        </p>
        <p className="mt-4 text-sm leading-relaxed opacity-50">
          You may go anywhere, in any order, as often as you like. Nothing is timed and nothing is
          missable. The only thing the house asks is that you be able to say what your conclusions
          rest on.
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
