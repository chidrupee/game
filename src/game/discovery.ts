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
  'long-room': 'Long Room',
  conservatory: 'conservatory',
  terrace: 'terrace',
  'service-stair': 'service stair',
  cellar: 'bonded cellar',
  gallery: 'gallery',
  boathouse: 'boathouse',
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
      'Red velvet to the floor on both long walls. Four windows, taller than a man, black with October. The couches still hold the shape of people. On the mahogany table: eight places laid and eight glasses, and the decanter standing full on its tray in the middle of them. The chandelier is lit and nobody is under it.',
    costume: 'Your own coat, still wet at the shoulders.',
    ink: '#f3e7cf',
    page: '#241410',
    accent: '#c9a227',
  },
  hall: {
    id: 'hall',
    title: 'The Hall of the Nine',
    place: 'Théodora’s account',
    arrival:
      'Black marble veined gold, and a fountain running into a basin with no outlet you can see. Nine paintings, each the size of a door, each one a god, each lit from below by its own brass lamp and named on a brass plate under it. Nothing else in the hall is lit at all. The air tastes of wet stone and coins.',
    costume: 'Something heavier than you arrived in. Gold at the cuff. It fits exactly.',
    ink: '#d8d2c0',
    page: '#0a0e0c',
    accent: '#b8862f',
  },
  desert: {
    id: 'desert',
    title: 'The Hundred Mile Table',
    place: 'Maren’s account',
    arrival:
      'The tide has gone out a hundred miles and not come back. Wet sand to the horizon on three sides and a wall on the fourth, too far off to walk to and too high to be a building. Three hulls lie on the bottom in a line, picked down to their frames, and the ribs stand up out of the sand at the height of a man. Everyone here has their face covered. The light comes from everywhere at once and casts nothing.',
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
    place: 'Sunde’s account',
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
    soiree: 'the decanter on its tray',
    hall: 'the fountain',
    desert: 'a stoppered flask',
    corridor: '—',
    bulb: 'a tumbler of water, untouched',
  },
  drape: {
    soiree: 'the red velvet curtains',
    hall: 'a hanging of worked cloth',
    desert: 'the covering over every face',
    corridor: 'painted linen, carried',
    bulb: 'the curtain cord, laid out on the steel',
  },
  aperture: {
    soiree: 'the four tall windows',
    hall: '—',
    desert: 'the gap between two frames',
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
    desert: 'two mooring bitts, set down together',
    corridor: 'two figures seated, facing',
    bulb: '—',
  },
  'watchers-chair': {
    soiree: 'the chair turned to face the room',
    hall: 'the tenth frame, hung facing the other nine, with nothing in it',
    desert: 'a watcher on the ridge',
    corridor: 'a figure standing still while others move',
    bulb: 'the chair across the table from yours',
  },
  tally: {
    soiree: 'eight places laid, and eight glasses',
    hall: 'a tablet of scores cut in stone',
    desert: 'a count cut into a hull frame',
    corridor: 'the ledger',
    bulb: 'a count scratched into the table edge',
  },
  ground: {
    soiree: 'the parquet, scuffed in one place',
    hall: 'an iron drain set into the marble',
    desert: 'the bottom, and what the ebb has not taken',
    corridor: 'painted flagstones',
    bulb: 'the floor drain',
  },
  record: {
    soiree: 'the sealed schedule, stitched into the deed',
    hall: 'an inscription naming what was paid',
    desert: 'the notation cut into the plating',
    corridor: 'the struck-out line',
    bulb: 'the papers from the safe',
  },
  'house-model': {
    soiree: 'the painting that hangs out of true',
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
    take: 'Tallow, not wax, and burnt down past the waist. A stub this size takes about forty minutes to get there, and the power went at eleven. It went out rather than finished: there is wick left, and the wick is bent over. Something pinched it out.',
  },
  deed: {
    clue: 'deed',
    on: 'table',
    look: 'A document engrossed on heavy paper, squared to the table edge, with an inkstand and two chairs set for witnesses who never sat down.',
    take: 'A deed of release. A sum to each of nine named families in three coastal towns, and against each sum a line surrendering every claim arising out of 1962, for ever and against all parties. He was not going to confess anything at midnight. He was going to close it.',
  },
  schedule: {
    clue: 'schedule',
    on: 'record',
    look: 'Stitched into the back of the deed, under a cover sheet marked not for inspection, a second document in smaller type.',
    take: 'The schedule: what is being released, recited in order, because a waiver has to describe the thing it waives. Four people are named in it by name. And in the sums there is an administration charge, carried forward six years, that nobody on either side of the table was ever going to query.',
  },
  decanter: {
    clue: 'decanter',
    on: 'vessel',
    look: 'The decanter on the tray, stopper out, filled to the shoulder. Nobody has poured from it all evening.',
    take: 'Filled, and cloudy at the base in a way claret does not go cloudy. There is a standing instruction in his physician’s hand on the pantry shelf: nothing to be taken with wine. He had not drunk for a month, and whoever filled this did not know that or did not believe it.',
  },
  'sheet-one': {
    clue: 'sheet-one',
    on: 'house-model',
    look: 'One painting on the long wall hangs a half inch out of true, and the wire behind it is slack where something has been pushed in against the plaster.',
    take: 'Veyle Plans, Sheet 1: the ground floor, drawn to scale. The Long Room, the conservatory, the lily basin. No stair, no roof — this is one of a pair and the other sheet is not behind this painting.',
  },
  'claim-file': {
    clue: 'claim-file',
    on: 'record',
    look: 'At the far end of the hall, low on the wall under the great painting, a panel of letters cut into the stone: a sum, and the year it was paid.',
    take: 'Three hulls, one claim, four times their worth, paid in full in the spring of 1962. The correspondence is addressed to the owner and answered in her hand throughout, and the final letter thanks her for her patience.',
  },
  certificates: {
    clue: 'certificates',
    on: 'tally',
    look: 'Nine marks cut into the fountain rim, which you took for a mason’s tally until you counted them.',
    take: 'Nine death certificates, folded into the rim cavity. Nine men, one week, one signature on all nine, and under cause of death the same four words nine times. No body was ever recovered, which is why nine certificates exist at all.',
  },
  'fee-ledger': {
    clue: 'fee-ledger',
    on: 'table',
    look: 'On the offering slab, where a gift would be laid, somebody has left a doctor’s day-book, old, open at the blank pages at the back.',
    take: 'What the nine signatures were worth, entered as a consultancy and paid across four quarters. The sum is written out twice, which is what a man does when he wants to be sure of a figure he will never discuss.',
  },
  tablets: {
    clue: 'tablets',
    on: 'vessel',
    look: 'Lying in the fountain basin under a hand’s depth of water, a brown bottle, dispensed a week ago, that nobody has fished out.',
    take: 'Chalk. Pressed, scored and weighed to pass for the real thing, and a week of doses gone from it. The real tablets are not in this house. A week of chalk will not kill a man tonight, but it is in him, and a post-mortem reads a heart as easily as a page.',
  },
  survey: {
    clue: 'survey',
    on: 'ground',
    look: 'The bottom is plotted and pegged for a hundred yards in every direction, in the notation you have just learned to read.',
    take: 'A salvage survey of three hulls, signed and dated eighteen months ago. Every seacock on all three was opened from inside, by hand, in sequence. Weather does not do that. Weather cannot do that.',
  },
  hatch: {
    clue: 'hatch',
    on: 'ground',
    look: 'On the third hull, forward of the pegs, a cargo hatch lying flush in the bottom.',
    take: 'Dogged shut, and the dogs are on the outside. A hatch is dogged from the deck, never from below. There were eight men under it, and they were under it before the water was.',
  },
  knife: {
    clue: 'knife',
    on: 'seat-for-two',
    look: 'Wedged down in the gap between the two bitts, where somebody sat a long time with something they did not want to be holding.',
    take: 'A fisherman’s knife, forty years old, with a name scratched into the scale that also appears on the crew list. The edge has been put on it recently and nothing has been cut with it. The sheath is not here; it is in a room on the other side of the house.',
  },
  logbook: {
    clue: 'logbook',
    on: 'tally',
    look: 'A long book, ruled in columns, filled top to bottom in marks rather than words. Thirty years of them on the shelf behind.',
    take: 'You can read it now. Not accounts — the house. Candles at eleven. The cellar bolted at twenty past. And at eleven, between the two, in her own hand and her own notation: the glass roof seen to. She writes down everything she does, which is the one thing nobody in this house has understood about her.',
  },
  'sheet-two': {
    clue: 'sheet-two',
    on: 'house-model',
    look: 'The logbook stands proud of the shelf, as if something flat were behind it.',
    take: 'Veyle Plans, Sheet 2: the first floor and the roof. The service stair. The terrace — and the terrace is not a balcony. It is the roof of the conservatory, and most of that roof is glass. You can stand on it, and you are standing over his head. Lay this over the other sheet and the house stands up.',
  },
  stub: {
    clue: 'stub',
    on: 'ground',
    look: 'Where the painted flagstones run up into a flight of steps, the eighth stone from the bottom has something small and dark trodden into the angle of it.',
    take: 'Smoked to the cork and stood on. Not dropped in passing — a man does not get a cigarette that far down while walking. Somebody stood on this step long enough to finish one, and the eighth step is where the stair turns and you cannot be seen from either end.',
  },
  cord: {
    clue: 'cord',
    on: 'drape',
    look: 'Among the painted linen the figures are carrying, one length is not linen at all — a cord, laid out on the ground in a flat coil, which is not how this house keeps them.',
    take: 'Cast off and coiled, and still holding the memory of a knot — the lay is crushed flat in two places about a foot apart, the way rope sets when it has taken a heavy load and been cast off wet. Whatever this held, it held once, and hard, and not for long.',
  },
  'crew-list': {
    clue: 'crew-list',
    on: 'record',
    look: 'On the table, among the papers, a list in a shipping clerk’s hand, twenty-seven names in three columns.',
    take: 'The crews of all three barges. Twenty-six of these names are on certificates or on a wall in a coastal town. The twenty-seventh is sitting across the table from you.',
  },
  water: {
    clue: 'water',
    on: 'vessel',
    look: 'A tumbler of water, untouched, set down by whoever examined him.',
    take: 'He drowned. There is water in him, pond water, with the fine green silt the lily basin carries and nothing else in the house does. And he was dry when he was found, face and collar and cuffs, lying on tiles two yards from the basin he drowned in.',
  },
  hitch: {
    clue: 'hitch',
    on: 'drape',
    look: 'You lay the coil out flat on the steel and look at where the lay is crushed.',
    take: 'The knot was a rolling hitch. It takes a strain along the line rather than across it, which is what you want when you are hauling a dead weight up along something and have only yourself to do it with. Every seaman ties one without thinking. Nobody else in this house has ever tied one in their life.',
  },
} as const;

/* ------------------------------------------------------------- the glyphs */

/** Learning to read. Not a clue, and not citable: the desert teaches it. */
export const GLYPH_LESSON = {
  id: GLYPHS,
  on: 'record' as ObjectId,
  room: 'desert' as RoomId,
  look: 'The plots are pegged out across the bottom in marks rather than words — the same twenty or so, over and over, in a different order each time.',
  take: 'They are a notation, and a working one: one mark for a depth, one for a fix, one for the state of the tide, and the order carries the meaning. A surveyor writes a wreck down this way because words are slower and wetter. By the fourth plot you are reading them without working at it — and you have seen marks like these somewhere else, in a book, in a house, and at the time you took them for a pattern in the plaster.',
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
