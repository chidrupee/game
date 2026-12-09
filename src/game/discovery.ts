/**
 * Where things are, and what examining them is like.
 *
 * `mystery.ts` says a clue lives in a room. This file says which of the twelve
 * canonical objects carries it, and what the player reads when they look.
 *
 * The one rule: an object's description is written in the idiom of the room it
 * is standing in, because that is what makes a leak legible. The same drain is
 * a grate in black marble in the hall and a floor drain under a steel table in
 * the interrogation room, and the player is meant to recognise the second from
 * the first without being told.
 */

import {
  CLUES,
  CLUE_IDS,
  type AccusableLocation,
  GLYPHS,
  LEAKS,
  OBJECTS,
  OMITTED,
  PLANT,
  ROOMS,
  type ClueId,
  type ObjectId,
  type RoomId,
} from './mystery';

/* ------------------------------------------------------- the real house */

/** The rooms of the actual house, as a person would say them aloud. */
export const PLACE_NAMES: Readonly<Record<AccusableLocation, string>> = {
  'drawing-room': 'drawing room',
  study: 'study',
  conservatory: 'conservatory',
  terrace: 'terrace',
  cellar: 'bonded cellar',
  'service-stair': 'service stair',
  kitchen: 'kitchen',
} as const;

/* ----------------------------------------------------------------- rooms */

export interface RoomChrome {
  readonly id: RoomId;
  readonly title: string;
  /** The place, as the player would name it. */
  readonly place: string;
  /** Set on arrival, before anything is examined. */
  readonly arrival: string;
  /** What the player is wearing here. It changes; the suspects' clothes do not. */
  readonly costume: string;
  /** Two hex colours: ink and page. The whole room's palette, text-first. */
  readonly ink: string;
  readonly page: string;
  readonly accent: string;
}

export const ROOM_CHROME: Readonly<Record<RoomId, RoomChrome>> = {
  soiree: {
    id: 'soiree',
    title: 'The Long Room',
    place: 'Veyle House, the night of the thirteenth',
    arrival:
      'Red velvet to the floor on both long walls. Four windows, taller than a man, black with October. The couches still hold the shape of people. On the mahogany table: nineteen glasses, counted, and one more on the closed lid of the piano, half full and still. The chandelier is lit and nobody is under it.',
    costume: 'Your own coat, still wet at the shoulders.',
    ink: '#f3e7cf',
    page: '#241410',
    accent: '#c9a227',
  },
  hall: {
    id: 'hall',
    title: 'The Hall of the Nine',
    place: 'Theodora’s account',
    arrival:
      'Black marble, veined green, and a fountain running into a basin with no outlet you can see. Seven paintings, each the size of a door, each a man being punished by something larger than himself. Between them, on plinths, the statues: all of them looking at the floor. The air tastes of wet stone and coins.',
    costume: 'Something heavier than you arrived in. Gold at the cuff. It fits exactly.',
    ink: '#d8d2c0',
    page: '#0a0e0c',
    accent: '#b8862f',
  },
  desert: {
    id: 'desert',
    title: 'The Hundred Mile Table',
    place: 'Ocampo’s account',
    arrival:
      'Sand to the horizon on three sides and a wall on the fourth, too far off to walk to and too high to be a building. Palms in a line, their trunks cut with writing. Everyone here has their face covered. The light comes from everywhere at once and casts nothing.',
    costume: 'Cloth wound over your mouth and nose. Your own hands, browner than they were.',
    ink: '#3a2a12',
    page: '#e8cf9f',
    accent: '#9a5b1d',
  },
  corridor: {
    id: 'corridor',
    title: 'The Corridor of Figures',
    place: 'Austra’s account',
    arrival:
      'A passage of painted plaster, lit evenly by nothing. The figures on both walls have bodies and no faces, carrying trays, carrying linen, carrying each other. Under every panel runs a line of marks. They are not decorative. They repeat, and what repeats can be read.',
    costume: 'The same grey as the figures. You cannot see your own face either.',
    ink: '#2b2721',
    page: '#efe6d2',
    accent: '#7a6a4f',
  },
  bulb: {
    id: 'bulb',
    title: 'One Bulb, One Table',
    place: 'Rauch’s account',
    arrival:
      'A room the size of the light. Steel table, two chairs, one of them yours. The bulb is close enough to feel. Past its edge the room continues and you are not invited to know how far. Somewhere behind you a drain takes water you cannot hear falling.',
    costume: 'Shirtsleeves. Your coat is somewhere you did not leave it.',
    ink: '#cfc6b2',
    page: '#121110',
    accent: '#8a7320',
  },
} as const;

/* --------------------------------------------------------------- objects */

/** The twelve, as they are called in each room. */
export const OBJECT_NAMES: Readonly<Record<ObjectId, Readonly<Record<RoomId, string>>>> = {
  'key-light': {
    soiree: 'the crystal chandelier',
    hall: 'the brazier above the basin',
    desert: 'the white sky',
    corridor: 'the light with no source',
    bulb: 'the bulb',
  },
  vessel: {
    soiree: 'the lone champagne flute',
    hall: 'the fountain',
    desert: 'a stoppered flask',
    corridor: '—',
    bulb: 'a tin cup, empty',
  },
  drape: {
    soiree: 'the red velvet curtains',
    hall: 'a hanging of worked cloth',
    desert: 'the covering over every face',
    corridor: 'painted linen, carried',
    bulb: 'a sheet thrown over the far chair',
  },
  aperture: {
    soiree: 'the four tall windows',
    hall: '—',
    desert: 'the gap between two palms',
    corridor: 'a doorway, painted shut',
    bulb: 'the dark past the bulb',
  },
  table: {
    soiree: 'the mahogany table',
    hall: 'the offering slab',
    desert: 'a flat stone, swept clean',
    corridor: 'a trestle, painted',
    bulb: 'the steel table',
  },
  'seat-for-two': {
    soiree: 'the plush velvet couch',
    hall: 'a double throne, empty',
    desert: 'two saddles set down together',
    corridor: 'two figures seated, facing',
    bulb: '—',
  },
  'watchers-chair': {
    soiree: 'the chair turned to face the room',
    hall: 'a statue seated apart from the rest',
    desert: 'a watcher on the ridge',
    corridor: 'a figure standing still while others move',
    bulb: 'the chair across the table from yours',
  },
  tally: {
    soiree: 'the guest list, nineteen names',
    hall: 'a tablet of scores cut in stone',
    desert: 'notches in a palm trunk',
    corridor: 'the ledger',
    bulb: 'a count scratched into the table edge',
  },
  ground: {
    soiree: 'the parquet, scuffed in one place',
    hall: 'an iron drain set into the marble',
    desert: 'sand, and what the wind has not taken',
    corridor: 'painted flagstones',
    bulb: 'the floor drain',
  },
  record: {
    soiree: 'the valuation letter, unopened',
    hall: 'an inscription naming what was paid',
    desert: 'writing cut into the trunks',
    corridor: 'the struck-out line',
    bulb: 'the papers from the safe',
  },
  'house-model': {
    soiree: 'the mahogany model of the house',
    hall: 'a model of the hall, inside the hall',
    desert: 'a map drawn in the sand',
    corridor: 'the house, painted flat, both floors at once',
    bulb: 'two plan sheets, one over the other',
  },
  ceiling: {
    soiree: 'the painted ceiling',
    hall: 'the vault, too high to light',
    desert: '—',
    corridor: 'the painted sky, the same grey as the walls',
    bulb: 'the shade over the bulb',
  },
} as const;

/* ---------------------------------------------------------- the findings */

export interface Sighting {
  readonly clue: ClueId;
  /** Which of the twelve carries it. */
  readonly on: ObjectId;
  /** Examining the object, before the clue is understood. */
  readonly look: string;
  /** The moment it becomes evidence. Written once, read once. */
  readonly take: string;
}

/**
 * One sighting per clue. The room comes from `CLUES[id].room`, so a sighting
 * cannot drift out of its room: the test checks the object is actually present
 * in that room, which rules out hanging a clue on an omitted object.
 */
export const SIGHTINGS: Readonly<Record<ClueId, Sighting>> = {
  candle: {
    clue: 'candle',
    on: 'key-light',
    look: 'Under the chandelier, on the floor beside it, a candle stub in a saucer — carried in from the conservatory and set down by somebody with other things on their mind.',
    take: 'Tallow, not wax, and burnt down past the waist. A stub this size takes about forty minutes to get there, and it went out rather than finished — there is wick left. Something put it out, or somebody did.',
  },
  ledger: {
    clue: 'ledger',
    on: 'tally',
    look: 'A long book, ruled in columns, filled top to bottom in a hand that is not writing words. Thirty-one years of it on the shelf behind.',
    take: 'You can read it now. Not accounts — movement. A name, a place, an hour, in her own notation, every day for thirty-one years. The thirteenth of October is three pages, and the eleven o’clock line is the one she does every night: the candle, then the cellar bolt, then up to the beds.',
  },
  scratch: {
    clue: 'scratch',
    on: 'record',
    look: 'A line of marks with a second line through them, ruled hard enough to emboss the page beneath.',
    take: 'Twenty to twelve. Written in the ordinary way, at the ordinary hour, and then struck out — not erased, not torn out, struck out, so the shape of it survives. In thirty-one years of these books it is the only line she has ever cancelled. Whatever she saw, she wrote down first and decided about after.',
  },
  hatch: {
    clue: 'hatch',
    on: 'ground',
    look: 'A square of painted flagstone that is not flagstone: a hatch, with a bolt drawn across it, drawn from this side.',
    take: 'Her eleven o’clock line says she bolted it. Her twenty-to-twelve descent says it was still bolted when she came back down. The bolt is on the stair side. There is no bolt on the cellar side, because the cellar is bonded and the point of a bonded cellar is that the man inside it cannot let himself out.',
  },
  register: {
    clue: 'register',
    on: 'house-model',
    look: 'The model’s upper floor lifts off. With the plan sheets already in hand you know what to look for, and it is there in miniature: a grille cut in the floor of one bedroom, and the study’s safe four feet below it.',
    take: 'A floor register, straight down from the bed into the study. Her eleven o’clock line has her at the beds, and she wrote down a dial turning below her. At twenty to twelve, going back down, she wrote that a man was still moving about down there. She never names him. She did not need to — she only ever records that somebody was.',
  },
  safe: {
    clue: 'safe',
    on: 'record',
    look: 'Papers spread on the steel in no order, the way a man leaves them when he is reading standing up.',
    take: 'The study safe, opened and emptied: the loose notes gone, a bond gone, and the remaining documents put back out of sequence by somebody who read them after taking the money. Thieves do not read. This one read.',
  },
  will: {
    clue: 'will',
    on: 'table',
    look: 'Among the papers, a draft in a solicitor’s hand, corrected twice in another.',
    take: 'A new will. Theodora Veyle: nothing. The company: wound up, not inherited, and the proceeds paid out to nine named families in three coastal towns. The corrections are in his own hand and they are all to the list of names.',
  },
  valuation: {
    clue: 'valuation',
    on: 'record',
    look: 'A letter on a firm’s paper, slit open and read, left on the table under a glass.',
    take: 'The house and contents were walked and valued eleven days ago, at the owner’s request, for the purpose of sale. The whole estate, down to the piano.',
  },
  tickets: {
    clue: 'tickets',
    on: 'seat-for-two',
    look: 'Tucked between the cushion and the arm, where a man puts something he keeps checking is still there.',
    take: 'Two passages to Alexandria, the fourteenth. One in his name. One in hers. Both paid, both dated, neither cancelled — so the trip was real, and he meant to take her on it, and the draft in the safe says what he meant to do when they came back.',
  },
  agreement: {
    clue: 'agreement',
    on: 'table',
    look: 'A typed sheet, squared up to the table edge, the only tidy thing in the room.',
    take: 'An agreement in Auguste Veyle’s name transferring the southern share to Nestor Ocampo at Ocampo’s own valuation, signed and dated the thirteenth. On the face of it, a dying man signing away the thing he spent six weeks auditing, on the night he died.',
  },
  ribbon: {
    clue: 'ribbon',
    on: 'watchers-chair',
    look: 'The typing machine has been pushed to the chair across from you, at an angle, as if somebody wanted it looked at.',
    take: 'The ribbon in the machine is fresher than the ribbon the body of that agreement was struck on — the signature line is black, the paragraphs above it are grey and starved. The page was typed, and then the last line was typed later, here, on this machine, after whatever it is meant to prove had already happened.',
  },
  sheets: {
    clue: 'sheets',
    on: 'house-model',
    look: 'A model of the hall stands inside the hall, which is the sort of joke the room keeps making. The base of it is hollow, and there is something folded in the cavity.',
    take: 'Two plan sheets, one floor each, drawn to the same scale by the same hand and kept apart ever since. Lay one over the other and the house stands up. The terrace is not a balcony: it is the flat roof of the conservatory, with a glazed lantern between the two. And the service stair is the only way from the ground floor to the first without crossing the drawing room, where nineteen people were standing all evening.',
  },
  flute: {
    clue: 'flute',
    on: 'vessel',
    look: 'One glass on the closed lid of the piano, apart from the nineteen on the table. Her initials are cut in the foot.',
    take: 'Half full and flat — flat all the way through, not just at the top. Champagne holds its bubbles about forty minutes in an open glass. She set it down, meant to come back for it, and did not. Whoever was in the drawing room all evening, their glass is not this one.',
  },
  'frame-date': {
    clue: 'frame-date',
    on: 'ceiling',
    look: 'The ceiling is painted end to end — a harbour, flat calm, more ships in it than the company ever owned. In the corner above the piano there is a gilt cartouche.',
    take: 'The cartouche carries the year it was paid for, which is the year the three barges went down. Thirty paintings in this house and not one of them is dated anywhere a guest could read it. This one is nine feet up and four feet wide, over the piano, in gold. Somebody wanted that year in the room.',
  },
  token: {
    clue: 'token',
    on: 'aperture',
    look: 'One panel is a doorway painted shut, and something is lying on the painted sill that has no business being painted.',
    take: 'A gold token, Olympus struck into the face of it, worn smooth on one side from thirty years of a thumb. She carries it the way other people carry a wedding ring. It is lying in the one scene in this corridor that was written down and then struck out.',
  },
  'company-record': {
    clue: 'company-record',
    on: 'record',
    look: 'Behind the struck-out line, on the shelf, a book that does not belong in a housekeeper’s shorthand: a company hand, ruled for tonnage.',
    take: 'Three barges, scuttled in one week twenty-two years ago, insured at four times their worth. Nine crew lost, named, with the towns they came from. And in the margin of the scheme, in a clerk’s small hand, the arithmetic that made it work — initialled, before her name was anything anybody would recognise. He spent seven months taking her name out of twenty-two years of records and he left this one, because this one is the only copy she never knew existed.',
  },
} as const;

/* ------------------------------------------------------------- the glyphs */

/** Learning to read. Not a clue, and not citable: the desert teaches it. */
export const GLYPH_LESSON = {
  id: GLYPHS,
  on: 'record' as ObjectId,
  room: 'desert' as RoomId,
  look: 'The trunks are cut with writing, the same twelve or fifteen marks over and over, in a different order each time.',
  take: 'They are not decoration and they are not a language you know. They are a notation — one mark for a person, one for a place, one for an hour, and the order carries the meaning. By the fourth trunk you are reading them without working at it. You have seen marks like these somewhere else, in a book, in a corridor, and at the time you took them for a pattern in the plaster.',
} as const;

/* ------------------------------------------------------------- derivation */

/**
 * Every clue carried by one object in one room.
 *
 * Returns a list, not a clue, because two of the sixteen share a carrier: the
 * will and the agreement are both on the steel table, and the scratched slot
 * and the company record are both behind the struck-out line. A caller that
 * takes only the first makes three clues unreachable and the case unsolvable,
 * which is exactly what the first pass of the room view did.
 */
export function cluesOn(room: RoomId, object: ObjectId): ClueId[] {
  return CLUE_IDS.filter((id) => CLUES[id].room === room && SIGHTINGS[id].on === object);
}

/** The objects actually standing in a room — eleven of twelve, or all twelve. */
export function objectsIn(room: RoomId): ObjectId[] {
  const gap = OMITTED[room];
  return OBJECTS.filter((o) => o !== gap);
}

/** What this object is called here, or null if this room is the one that drops it. */
export function nameOf(object: ObjectId, room: RoomId): string | null {
  const gap = OMITTED[room];
  return object === gap ? null : OBJECT_NAMES[object][room];
}

/** One object wearing another room's dress, in the room it was found in. */
export type Leak = (typeof LEAKS)[number] | typeof PLANT;

/** Every leak standing in a room, including the plant. */
export function leaksIn(room: RoomId): Leak[] {
  return [...LEAKS, PLANT].filter((l) => l.foundIn === room);
}

export const ALL_ROOMS = ROOMS;
export const ALL_CLUES = CLUE_IDS;
