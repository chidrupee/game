/**
 * The seven cards.
 *
 * The prologue deals the cast rather than introducing it. Each card shows the
 * **trade first** — a figure and a title, no name — and only then the name,
 * the age, where they came from, and why they are in this house tonight.
 *
 * The order is the order they are turned in, and it is not alphabetical and
 * not the order of the acts. It opens on the one man who is not a Veyle, not
 * a professional and not a family, and closes on the priest, because the
 * reading has to end somewhere that feels like a verdict.
 *
 * ## What a card may not say
 *
 * A card is read before the player has looked at anything, so it carries the
 * *premise* and never the case. Everything here is what a guest at that dinner
 * could have told you: who these people are, and the plain public facts of
 * 1962. Nothing about who tried, nobody's hour, and nothing that is only true
 * once you have been down to the wrecks. `cards.test.ts` holds the line.
 *
 * The images are in `public/cards/` and are not generated. See CREDITS.md.
 */

import type { SuspectId } from './mystery';

export interface Card {
  readonly who: SuspectId;
  /** The file in public/cards/. */
  readonly file: string;
  /** The number on the card, as it is actually printed. */
  readonly numeral: string;
  readonly title: string;
  /**
   * The trade, shown with the figure before any name is given.
   *
   * One or two words. This is the whole of what the player has to go on for
   * the first beat of each card, so it has to be a job rather than a role:
   * "Bosun" tells you something, "The survivor" tells you the plot.
   */
  readonly trade: string;
  readonly name: string;
  readonly age: number;
  /** Where they came from, in one line. */
  readonly from: string;
  /** Why they are in this house tonight. */
  readonly why: string;
}

export const CARDS: readonly Card[] = [
  {
    who: 'sunde',
    file: 'moon.png',
    numeral: 'XVIII',
    title: 'The Moon',
    trade: 'Bosun',
    name: 'Halvard Sunde',
    age: 58,
    from: 'Norwegian, Hull-raised, forty years at sea.',
    why: 'Auguste wrote to him. In thirty years he has never once asked Auguste for money.',
  },
  {
    who: 'theodora',
    file: 'empress.png',
    numeral: 'III',
    title: 'The Empress',
    trade: 'Shipowner\u2019s wife',
    name: 'Th\u00e9odora Veyle',
    age: 51,
    from: 'Twenty-two when the barges went down, and already running the books.',
    why: 'It is her house. She has not left it in thirty years and does not intend to start tonight.',
  },
  {
    who: 'rauch',
    file: 'hierophant.png',
    numeral: 'V',
    title: 'The Hierophant',
    trade: 'Physician',
    name: 'Dr Emil Rauch',
    age: 49,
    from: 'The son of the doctor who served this coast before him.',
    why: 'He is kept on retainer, and he knows exactly how much heart his patient has left.',
  },
  {
    who: 'ocampo',
    file: 'magician.png',
    numeral: 'I',
    title: 'The Magician',
    trade: 'Advocate',
    name: 'Nestor Ocampo',
    age: 43,
    from: 'Six years administering the estate, and he drafted what is on the table.',
    why: 'He wrote the thing being signed, so he has to be in the room when it is.',
  },
  {
    who: 'austra',
    file: 'high-priestess.png',
    numeral: 'II',
    title: 'The High Priestess',
    trade: 'Housekeeper',
    name: 'Austra Belrose',
    age: 56,
    from: 'A village girl on this coast in 1962. Her father did not come home that spring.',
    why: 'She has always been here. Thirty years of his floors, his linen and his storm rounds.',
  },
  {
    who: 'maren',
    file: 'star.png',
    numeral: 'XVII',
    title: 'The Star',
    trade: 'Marine surveyor',
    name: 'Maren Lindqvist',
    age: 31,
    from: 'Her grandfather was on the first barge. She went into salvage because of it.',
    why: 'She wrote to Auguste with what she found on the bottom, and he invited her to dinner.',
  },
  {
    who: 'moreau',
    file: 'hanged-man.png',
    numeral: 'XII',
    title: 'The Hanged Man',
    trade: 'Priest',
    name: 'Father S\u00e9bastien Moreau',
    age: 39,
    from: 'Of the shore temple on the point. He read the service over nine empty coffins.',
    why: 'Auguste asked for a confessor, and has not said what for.',
  },
] as const;

/** The back of a card. Shown face down before it is turned. */
export const CARD_BACK = 'back.png';

/** Where the files live. */
export const CARD_DIR = '/cards/';

/**
 * What is said over the conservatory, in order, before the cards.
 *
 * Each one names a thing that is on the screen while it is being said, and
 * every one of them is evidence the player will be asked about later. They are
 * written as observations rather than as narration: nobody is explaining this
 * room, the player is being walked round it.
 *
 * Here rather than in the component because it is content, and content is
 * tested — the glossary has to know these words exist, and the spoiler guard
 * has to be able to read them.
 */
export const PROLOGUE_BEATS: readonly string[] = [
  'Twenty past midnight. The causeway is under water and the telephone has been dead since ten.',
  'Auguste Veyle is on the tiles of his own conservatory, face up, and his face is dry.',
  'The lily basin is two yards from him. Four stones are off the rim and the lilies are crushed to one side.',
  'There is one pane missing from the glass roof. It is lying face down in the chair he sits in every night of his life.',
  'On the table: a storm candle, put out rather than burnt out \u2014 and the deed, squared to the edge, unsigned.',
] as const;

/** The line the reading closes on. */
export const CARD_CLOSE = 'Seven people, and not one of them wanted him to see morning.';

export function cardFor(who: SuspectId): Card | undefined {
  return CARDS.find((c) => c.who === who);
}
