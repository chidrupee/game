/**
 * The prologue.
 *
 * Two movements and a line. First the conservatory, with the beats written
 * over it one at a time; then the seven cards, turned one at a time; then the
 * sentence the reading closes on, and the way into the house.
 *
 * **Nothing here is interactive except advancing.** The player has not started
 * playing yet. There is one verb — go on — bound to click, space, enter and
 * the right arrow, and a way to skip the whole thing for the second playthrough
 * and for whoever is testing this at two in the morning.
 *
 * ## Why the cards turn in two stages
 *
 * A card shows the figure and the trade first, with no name on it, and only
 * when you go on does it say who that is and why they are in the house. That
 * is the whole reason the cast is dealt rather than listed: for one beat per
 * person the player is looking at a job and a picture and making their own
 * guess, and being handed a name afterwards is what makes seven strangers
 * land as seven people instead of as a table of contents.
 */

import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { CARDS, CARD_BACK, CARD_CLOSE, CARD_DIR } from '@/game/cards';
import { Button } from './atoms';

const Scene = lazy(() =>
  import('@/three/PrologueScene').then((m) => ({ default: m.PrologueScene })),
);

/**
 * What is said over the conservatory, in order.
 *
 * Each one names a thing that is on the screen while it is being said, and
 * every one of them is evidence the player will be asked about later. They
 * are written as observations rather than as narration: nobody is explaining
 * this room, the player is being walked round it.
 */
const BEATS: readonly string[] = [
  'Twenty past midnight. The causeway is under water and the telephone has been dead since ten.',
  'Auguste Veyle is on the tiles of his own conservatory, face up, and his face is dry.',
  'The lily basin is two yards from him. Four stones are off the rim and the lilies are crushed to one side.',
  'There is one pane missing from the glass roof. It is lying face down in the chair he sits in every night of his life.',
  'On the table: a storm candle, put out rather than burnt out — and the deed, squared to the edge, unsigned.',
];

type Phase = 'scene' | 'cards' | 'close';

export function Prologue({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<Phase>('scene');
  const [beat, setBeat] = useState(0);
  const [card, setCard] = useState(0);
  /** A card is shown face down, then as a trade, then as a person. */
  const [turned, setTurned] = useState(false);
  const [named, setNamed] = useState(false);

  const advance = useCallback(() => {
    if (phase === 'scene') {
      if (beat < BEATS.length - 1) setBeat((b) => b + 1);
      else setPhase('cards');
      return;
    }
    if (phase === 'cards') {
      if (!turned) return setTurned(true);
      if (!named) return setNamed(true);
      if (card < CARDS.length - 1) {
        setCard((c) => c + 1);
        setTurned(false);
        setNamed(false);
        return;
      }
      return setPhase('close');
    }
    onDone();
  }, [phase, beat, card, turned, named, onDone]);

  // A card turns by itself a beat after it is dealt, so the player sees the
  // movement rather than having to ask for it. Everything after that is theirs.
  useEffect(() => {
    if (phase !== 'cards' || turned) return;
    const t = setTimeout(() => setTurned(true), 620);
    return () => clearTimeout(t);
  }, [phase, card, turned]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault();
        advance();
      }
      if (e.key === 'Escape') onDone();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advance, onDone]);

  return (
    <div
      className="relative h-full cursor-pointer select-none"
      onClick={advance}
      role="presentation"
    >
      {phase === 'scene' ? (
        <Suspense fallback={<div className="h-full" style={{ background: '#0a0e14' }} />}>
          <Scene />
        </Suspense>
      ) : (
        <div className="h-full" style={{ background: '#0a0e14' }} />
      )}

      <div className="pointer-events-none absolute inset-0 flex flex-col">
        {phase === 'scene' ? <Beats at={beat} /> : null}
        {phase === 'cards' ? <Deal index={card} turned={turned} named={named} /> : null}
        {phase === 'close' ? <Close onBegin={onDone} /> : null}
      </div>

      {phase !== 'close' ? (
        <button
          type="button"
          className="over absolute bottom-5 right-6 text-[0.6rem] smallcaps uppercase opacity-40 transition-opacity hover:opacity-80"
          onClick={(e) => {
            e.stopPropagation();
            onDone();
          }}
        >
          Skip
        </button>
      ) : null}
    </div>
  );
}

/** The beats over the conservatory. The one being said is lit; the rest linger. */
function Beats({ at }: { at: number }) {
  return (
    <div className="mt-auto px-8 pb-16 sm:px-16">
      <div className="mx-auto max-w-2xl">
        {BEATS.slice(0, at + 1).map((line, i) => (
          <p
            key={line}
            className="prologue-line mb-3 text-[0.97rem] leading-relaxed"
            style={{
              color: '#dfe7ef',
              opacity: i === at ? 0.95 : 0.3,
              transition: 'opacity 900ms ease',
            }}
          >
            {line}
          </p>
        ))}
        <p className="mt-7 text-[0.58rem] smallcaps uppercase" style={{ color: '#8fa6bb', opacity: 0.45 }}>
          {at < BEATS.length - 1 ? 'Click, or press space' : 'Click to turn the cards'}
        </p>
      </div>
    </div>
  );
}

/** One card, dealt face down, turned, and then named. */
function Deal({ index, turned, named }: { index: number; turned: boolean; named: boolean }) {
  const card = CARDS[index]!;
  return (
    <div className="grid h-full place-items-center px-6">
      <div className="flex w-full max-w-3xl flex-col items-center gap-7 sm:flex-row sm:items-center sm:gap-12">
        <div className="card-slot shrink-0" key={index}>
          <img
            src={`${CARD_DIR}${turned ? card.file : CARD_BACK}`}
            alt=""
            className="card-face"
            style={{ transform: turned ? 'rotateY(0deg)' : 'rotateY(180deg)' }}
          />
        </div>

        <div className="min-h-[15rem] flex-1 text-center sm:text-left">
          <span
            className="smallcaps text-[0.6rem] uppercase"
            style={{ color: '#8fa6bb', opacity: turned ? 0.7 : 0, transition: 'opacity 700ms ease' }}
          >
            {card.numeral} · {card.title}
          </span>

          {/* The trade, alone, before any name. This is the beat the whole
              sequence exists for. */}
          <h2
            className="mt-2 text-3xl font-light tracking-wide"
            style={{ color: '#e9eff5', opacity: turned ? 1 : 0, transition: 'opacity 700ms ease 150ms' }}
          >
            {card.trade}
          </h2>

          <div
            style={{
              opacity: named ? 1 : 0,
              transform: named ? 'translateY(0)' : 'translateY(6px)',
              transition: 'opacity 800ms ease, transform 800ms ease',
            }}
          >
            <div className="rule my-4 w-12 opacity-40 mx-auto sm:mx-0" />
            <p className="text-lg" style={{ color: '#dfe7ef' }}>
              {card.name}, {card.age}
            </p>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: '#b9c7d4', opacity: 0.85 }}>
              {card.from}
            </p>
            <p className="mt-3 text-sm leading-relaxed" style={{ color: '#b9c7d4', opacity: 0.7 }}>
              {card.why}
            </p>
          </div>

          <p className="mt-8 text-[0.58rem] smallcaps uppercase" style={{ color: '#8fa6bb', opacity: 0.55 }}>
            {index + 1} of {CARDS.length}
          </p>
        </div>
      </div>
    </div>
  );
}

function Close({ onBegin }: { onBegin: () => void }) {
  return (
    <div className="pointer-events-auto grid h-full place-items-center px-6">
      <div className="max-w-xl text-center">
        <p className="text-2xl font-light leading-relaxed" style={{ color: '#e9eff5' }}>
          {CARD_CLOSE}
        </p>
        <div className="rule mx-auto my-8 w-16 opacity-50" />
        <p className="text-sm leading-relaxed" style={{ color: '#b9c7d4', opacity: 0.7 }}>
          Six of them tried and failed. One did not. Your job is telling them apart.
        </p>
        <div className="mt-10">
          <Button tone="loud" onClick={onBegin}>
            Into the house
          </Button>
        </div>
      </div>
    </div>
  );
}
