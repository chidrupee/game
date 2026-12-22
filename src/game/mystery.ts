/**
 * Nine Fathoms — the mystery, as data.
 *
 * Nothing in this file renders, animates or reacts. It is the whole of what is
 * true, what each person claims, what can be found, and what can be proven from
 * what. Every other part of the game reads from here.
 *
 * The shape of this mystery: **seven people tried to kill him in the same hour,
 * and one of them managed it.** So the player's work is not "who wanted him
 * dead" — all of them did, and all of them acted. It is telling six failures
 * apart from the one success, which is why `ATTEMPTS` is a first-class table
 * and why the accusation cannot be closed until each of the other six has been
 * proven and set aside.
 *
 * Two rules this file exists to enforce:
 *
 *   1. A finding must cite clues. The player cannot log a conclusion they have
 *      not earned, which is what stops a correct guess from being enterable.
 *   2. Clues gate other clues. You cannot read the logbook before you can read
 *      the chart marks, and you cannot know what the lantern is until the two
 *      plan sheets are stacked.
 *
 * `mystery.test.ts` proves the result is solvable, that the chokepoints really
 * are chokepoints, and that the case against Ocampo builds honestly and then
 * fails.
 */

/* ------------------------------------------------------------------ people */

export const SUSPECTS = [
  'theodora',
  'rauch',
  'ocampo',
  'austra',
  'maren',
  'moreau',
  'sunde',
] as const;
export type SuspectId = (typeof SUSPECTS)[number];

export const VICTIM = 'auguste' as const;
export type PersonId = SuspectId | typeof VICTIM;

/* --------------------------------------------------------------- the house */

/** Locations the accusation may name: where a murder could have happened. */
export const ACCUSABLE_LOCATIONS = [
  'long-room',
  'conservatory',
  'terrace',
  'service-stair',
  'cellar',
  'gallery',
  'boathouse',
] as const;
export type AccusableLocation = (typeof ACCUSABLE_LOCATIONS)[number];

/** Places that appear in evidence but are never accusation options. */
export const EVIDENCE_LOCATIONS = [
  'augustes-room',
  'pantry',
  'kitchen',
  'chapel',
  'off-site',
] as const;
export type EvidenceLocation = (typeof EVIDENCE_LOCATIONS)[number];

export type LocationId = AccusableLocation | EvidenceLocation;

/* ----------------------------------------------------------------- the hour */

export const SLOTS = ['22:40', '23:00', '23:20', '23:40', '00:00', '00:20'] as const;
export type SlotId = (typeof SLOTS)[number];

/** The hour of death. Withheld from the player; the first puzzle is finding it. */
export const HOUR_OF_DEATH: SlotId = '23:40';

/** The hour the deed was to be signed. Everything in the house is timed off it. */
export const HOUR_OF_SIGNING: SlotId = '00:00';

/* ------------------------------------------------------------ ground truth */

export type Timeline = Readonly<Record<SlotId, LocationId>>;

/** What actually happened. The player never sees this. */
export const TRUTH: Readonly<Record<PersonId, Timeline>> = {
  auguste: {
    '22:40': 'long-room',
    '23:00': 'long-room',
    '23:20': 'conservatory', // his chair, under the lantern, every night of his life
    '23:40': 'conservatory', // killed
    '00:00': 'conservatory',
    '00:20': 'conservatory', // found
  },
  theodora: {
    '22:40': 'long-room',
    '23:00': 'pantry', // the decanter
    '23:20': 'long-room',
    '23:40': 'long-room',
    '00:00': 'long-room',
    '00:20': 'conservatory',
  },
  rauch: {
    '22:40': 'long-room',
    '23:00': 'gallery',
    '23:20': 'augustes-room', // putting the bottle back, a week too late to matter
    '23:40': 'gallery',
    '00:00': 'long-room',
    '00:20': 'conservatory',
  },
  ocampo: {
    '22:40': 'long-room',
    '23:00': 'long-room', // leaves the schedule where she will read it
    '23:20': 'service-stair', // waiting, and then not
    '23:40': 'long-room',
    '00:00': 'long-room',
    '00:20': 'conservatory',
  },
  austra: {
    '22:40': 'kitchen',
    '23:00': 'terrace', // the lantern pane
    '23:20': 'cellar', // the storm round, bolting
    '23:40': 'kitchen',
    '00:00': 'kitchen',
    '00:20': 'conservatory',
  },
  maren: {
    '22:40': 'long-room',
    '23:00': 'long-room', // reads the schedule
    '23:20': 'conservatory', // the knife, and she cannot
    '23:40': 'gallery',
    '00:00': 'gallery',
    '00:20': 'conservatory',
  },
  moreau: {
    '22:40': 'chapel',
    '23:00': 'chapel',
    '23:20': 'gallery',
    '23:40': 'gallery',
    '00:00': 'conservatory', // finds him, and says nothing for twenty minutes
    '00:20': 'conservatory',
  },
  sunde: {
    '22:40': 'boathouse',
    '23:00': 'terrace',
    '23:20': 'terrace', // finds the pane unpinned
    '23:40': 'conservatory', // down through the lantern
    '00:00': 'terrace',
    '00:20': 'long-room',
  },
} as const;

/**
 * What each suspect says. `null` means the slot was asserted and then struck
 * out — only Moreau does this, and only for the slot in which he found the body
 * and decided to say nothing.
 */
export const CLAIMS: Readonly<Record<SuspectId, Readonly<Record<SlotId, LocationId | null>>>> = {
  theodora: {
    '22:40': 'long-room',
    '23:00': 'long-room', // the lie: she was in the pantry
    '23:20': 'long-room',
    '23:40': 'long-room',
    '00:00': 'long-room',
    '00:20': 'conservatory',
  },
  rauch: {
    '22:40': 'long-room',
    '23:00': 'gallery',
    '23:20': 'gallery', // the lie: he was in Auguste's room
    '23:40': 'gallery',
    '00:00': 'long-room',
    '00:20': 'conservatory',
  },
  ocampo: {
    '22:40': 'long-room',
    '23:00': 'long-room',
    '23:20': 'long-room', // the lie: he was on the service stair
    '23:40': 'long-room',
    '00:00': 'long-room',
    '00:20': 'conservatory',
  },
  austra: {
    '22:40': 'kitchen',
    '23:00': 'kitchen', // the lie, and her own logbook contradicts it
    '23:20': 'cellar',
    '23:40': 'kitchen',
    '00:00': 'kitchen',
    '00:20': 'conservatory',
  },
  maren: {
    '22:40': 'long-room',
    '23:00': 'long-room',
    '23:20': 'long-room', // the lie: she was in the conservatory with a knife
    '23:40': 'gallery',
    '00:00': 'gallery',
    '00:20': 'conservatory',
  },
  moreau: {
    '22:40': 'chapel',
    '23:00': 'chapel',
    '23:20': 'gallery',
    '23:40': 'gallery',
    '00:00': null, // struck out
    '00:20': 'conservatory',
  },
  sunde: {
    '22:40': 'boathouse',
    '23:00': 'terrace',
    '23:20': 'terrace',
    '23:40': 'terrace', // the lie, and the only one that is a murder
    '00:00': 'terrace',
    '00:20': 'long-room',
  },
} as const;

/* ----------------------------------------------------------------- the rooms */

export const ROOMS = ['soiree', 'hall', 'desert', 'corridor', 'bulb'] as const;
export type RoomId = (typeof ROOMS)[number];

/**
 * Which suspect's account each room is. The Long Room belongs to nobody: it is
 * the room the signing was to happen in, left as it was, and it is the measure
 * the other four are held against.
 */
export const ROOM_NARRATOR: Readonly<Record<RoomId, SuspectId | null>> = {
  soiree: null,
  hall: 'theodora',
  desert: 'maren',
  corridor: 'austra',
  bulb: 'sunde',
} as const;

/* ------------------------------------------------------------- the morph */

export const OBJECTS = [
  'key-light',
  'vessel',
  'drape',
  'aperture',
  'table',
  'seat-for-two',
  'watchers-chair',
  'tally',
  'ground',
  'record',
  'house-model',
  'ceiling',
] as const;
export type ObjectId = (typeof OBJECTS)[number];

/**
 * Each account drops exactly one object, and the gap is the tell. The Long Room
 * is complete because it is the only room that is not an account.
 */
export const OMITTED: Readonly<Record<RoomId, ObjectId | null>> = {
  soiree: null,
  hall: 'aperture', // nothing can be seen in or out of what she built
  desert: 'ceiling', // a hundred miles of seabed and nothing above it
  corridor: 'vessel', // thirty years in service and never once offered a drink
  bulb: 'seat-for-two', // nobody was ever on anyone's side
} as const;

/* ------------------------------------------------------------- the leaks */

export interface Leak {
  readonly id: string;
  /** The object, in the idiom of the room it belongs to. */
  readonly object: string;
  /** The room whose world this object comes from. */
  readonly from: RoomId;
  /** The room it was found in — so that room's narrator was in `from`'s scene. */
  readonly foundIn: RoomId;
  readonly slot: SlotId;
  /** True only of the planted object: the narrator's own account points at it. */
  readonly narratorMentions: boolean;
  readonly proves: string;
}

export const LEAKS: readonly Leak[] = [
  {
    id: 'pin',
    object: 'a glazing pin, bright, on the steel table',
    from: 'corridor',
    foundIn: 'bulb',
    slot: '23:00',
    narratorMentions: false,
    proves: 'Sunde was at the lantern while Austra was drawing the pins out of it.',
  },
  {
    id: 'wax',
    object: 'a smear of boat wax along the dado',
    from: 'bulb',
    foundIn: 'corridor',
    slot: '23:00',
    narratorMentions: false,
    proves: 'Austra saw Sunde on the terrace, and has drawn him into the house without saying so.',
  },
  {
    id: 'sheath',
    object: 'an empty knife sheath under the table',
    from: 'desert',
    foundIn: 'bulb',
    slot: '23:20',
    narratorMentions: false,
    proves: 'Sunde watched Maren go down to him, and go away again, and says nothing of either.',
  },
  {
    id: 'brass',
    object: 'a brass cap off a surveyor’s rule, in the sand',
    from: 'hall',
    foundIn: 'desert',
    slot: '23:00',
    narratorMentions: false,
    proves: 'Maren registered Theodora leaving the room, which is what makes her reading of the schedule timed.',
  },
] as const;

/** Exactly one. Placed by Theodora, in her own account, to frame Ocampo. */
export const PLANT: Leak = {
  id: 'case-plant',
  object: 'a lawyer’s cigarette case, open, beside the basin',
  from: 'corridor',
  foundIn: 'hall',
  slot: '23:40',
  narratorMentions: true,
  proves: 'Nothing. It was put there, and her own narration points at it.',
} as const;

/* --------------------------------------------------------- the sightlines */

/**
 * Who can see or hear whom, across rooms, in this house.
 *
 * A leak is a claim that one person was in another's scene — so at that slot
 * the two of them must either share a room in `TRUTH`, or stand either end of
 * one of these. All of them are drawn from the plan sheets rather than
 * invented: the house has to permit every leak the game leans on, or the leak
 * is a cheat.
 */
export const SIGHTLINES: readonly (readonly [LocationId, LocationId])[] = [
  // The glazed lantern. This is the whole of the case.
  ['terrace', 'conservatory'],
  // The foot of the stair opens on the conservatory passage.
  ['service-stair', 'conservatory'],
  // The stair runs past the pantry door, which stands open all evening.
  ['service-stair', 'pantry'],
  // The gallery looks down the length of the Long Room.
  ['gallery', 'long-room'],
  // The pantry hatch, four feet from the decanter tray.
  ['pantry', 'long-room'],
] as const;

/** Whether these two places are the same place, or either end of a sightline. */
export function canObserve(a: LocationId, b: LocationId): boolean {
  if (a === b) return true;
  return SIGHTLINES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

/* ------------------------------------------------------------- the clues */

/**
 * `glyphs` is not a clue and cannot be cited — it is a skill, learned from the
 * survey plots on the Hundred Mile Table. It gates everything written in chart
 * notation, which is the logbook and both of the wreck readings.
 */
export const GLYPHS = 'glyphs' as const;
export type Prerequisite = ClueId | typeof GLYPHS;

export const CLUE_IDS = [
  'candle',
  'deed',
  'schedule',
  'decanter',
  'sheet-one',
  'claim-file',
  'certificates',
  'fee-ledger',
  'tablets',
  'survey',
  'hatch',
  'knife',
  'logbook',
  'sheet-two',
  'stub',
  'cord',
  'crew-list',
  'water',
  'hitch',
] as const;
export type ClueId = (typeof CLUE_IDS)[number];

export interface Clue {
  readonly id: ClueId;
  readonly name: string;
  readonly room: RoomId;
  /** What must already be held before this clue can be obtained or read. */
  readonly requires: readonly Prerequisite[];
  readonly establishes: string;
  /** Clues that clear somebody. Two of them do. */
  readonly exonerates?: SuspectId;
}

export const CLUES: Readonly<Record<ClueId, Clue>> = {
  candle: {
    id: 'candle',
    name: 'The candle stub',
    room: 'soiree',
    requires: [],
    establishes:
      'The conservatory candle burnt forty minutes from the power cut and was then snuffed, not blown out.',
  },
  deed: {
    id: 'deed',
    name: 'The deed of release',
    room: 'soiree',
    requires: [],
    establishes:
      'A payment to each of the nine families, against a waiver of every claim arising from 1962, for ever. Unsigned.',
  },
  schedule: {
    id: 'schedule',
    name: 'The confidential schedule',
    room: 'soiree',
    requires: ['deed'],
    establishes:
      'The recital behind the waiver: what was done to the three barges, and the four people it names. An administration charge is folded into the sums.',
  },
  decanter: {
    id: 'decanter',
    name: 'The full decanter',
    room: 'soiree',
    requires: [],
    establishes: 'Dosed, and untouched. Nobody drank from it, and he had not drunk for a month.',
    exonerates: 'theodora',
  },
  'sheet-one': {
    id: 'sheet-one',
    name: 'Veyle Plans, Sheet 1',
    room: 'soiree',
    requires: [],
    establishes:
      'The ground floor: the Long Room, the conservatory, the lily basin. No stair, no roof, no lantern — those are on the other sheet.',
  },
  'claim-file': {
    id: 'claim-file',
    name: 'The 1962 claim file',
    room: 'hall',
    requires: [],
    establishes: 'Three hulls, one claim, paid in full, in her hand throughout.',
  },
  certificates: {
    id: 'certificates',
    name: 'The nine certificates',
    room: 'hall',
    requires: [],
    establishes: 'Nine deaths, one week, one signature, no bodies.',
  },
  'fee-ledger': {
    id: 'fee-ledger',
    name: 'The fee ledger',
    room: 'hall',
    requires: ['certificates'],
    establishes: 'What the nine signatures were worth to the man who wrote them.',
  },
  tablets: {
    id: 'tablets',
    name: 'The heart tablets',
    room: 'hall',
    requires: [],
    establishes:
      'Chalk, in a bottle a week old — and a standing instruction, in the same hand, that he was to take nothing with wine.',
  },
  survey: {
    id: 'survey',
    name: 'The wreck survey',
    room: 'desert',
    requires: [GLYPHS],
    establishes: 'The seacocks on all three barges were opened from inside.',
  },
  hatch: {
    id: 'hatch',
    name: 'The third barge’s hatch',
    room: 'desert',
    requires: [GLYPHS],
    establishes: 'Dogged shut from the outside, with eight men under it.',
  },
  knife: {
    id: 'knife',
    name: 'Her grandfather’s knife',
    room: 'desert',
    requires: [],
    establishes:
      'Carried into the house, and carried out of the conservatory again, with the sheath left behind.',
    exonerates: 'maren',
  },
  logbook: {
    id: 'logbook',
    name: 'The storm logbook',
    room: 'corridor',
    requires: [GLYPHS],
    establishes:
      'Candles at 23:00, the cellar bolted at 23:20, and at 23:00, in her own hand, the lantern light attended to.',
  },
  'sheet-two': {
    id: 'sheet-two',
    name: 'Veyle Plans, Sheet 2',
    room: 'corridor',
    requires: [],
    establishes:
      'The first floor and the roof: the service stair, the terrace, and the glazed lantern set into the conservatory ceiling.',
  },
  stub: {
    id: 'stub',
    name: 'The cigarette end',
    room: 'corridor',
    requires: [],
    establishes: 'Smoked to the cork on the eighth step of the service stair, and trodden out there.',
  },
  cord: {
    id: 'cord',
    name: 'The curtain cord',
    room: 'corridor',
    requires: [],
    establishes: 'Cast off and coiled, and still holding the shape of a knot that was tied under load.',
  },
  'crew-list': {
    id: 'crew-list',
    name: 'The 1962 crew list',
    room: 'bulb',
    requires: [],
    establishes: 'Twenty-seven names across three barges, and one of them still breathing.',
  },
  water: {
    id: 'water',
    name: 'The water',
    room: 'bulb',
    requires: [],
    establishes: 'In him and not on him. He drowned, and he was dry when he was found.',
  },
  hitch: {
    id: 'hitch',
    name: 'The rolling hitch',
    room: 'bulb',
    requires: ['cord'],
    establishes:
      'The knot the cord was holding is a hitch for hauling a load along a spar. It is tied by seamen and by nobody else in this house.',
  },
} as const;

/* ---------------------------------------------------------- the attempts */

/**
 * Seven people tried. Six failed.
 *
 * This table is the spine of the game. The player's task is not to find the
 * one person who wanted him dead — it is to find seven, and then to tell the
 * six failures apart from the success. An attempt is *set aside* by proving
 * what stopped it, which is why every failed attempt carries a `failed` clue
 * as well as the finding that establishes it.
 */
export interface Attempt {
  readonly who: SuspectId;
  readonly slot: SlotId;
  readonly where: LocationId;
  /** What they did, in one line. */
  readonly method: string;
  /** Why it did not work. Empty for the one that did. */
  readonly failed: string;
  /** The finding that establishes this attempt. */
  readonly finding: string;
  readonly succeeded: boolean;
}

export const ATTEMPTS: readonly Attempt[] = [
  {
    who: 'austra',
    slot: '23:00',
    where: 'terrace',
    method:
      'Picked the putty out of the lantern light over his chair and drew the glazing pins, so the gale would bring forty pounds of glass down on him.',
    failed:
      'He was not in the chair. The pane came down at five past midnight into an empty seat — and the pane she loosened is how somebody else got in.',
    finding: 'attempt-austra',
    succeeded: false,
  },
  {
    who: 'theodora',
    slot: '23:00',
    where: 'pantry',
    method: 'Dosed the decanter.',
    failed: 'He had not drunk for a month, on his physician’s instruction. The decanter is still full.',
    finding: 'attempt-theodora',
    succeeded: false,
  },
  {
    who: 'rauch',
    slot: '23:20',
    where: 'augustes-room',
    method: 'Replaced his heart tablets with chalk, a week before.',
    failed:
      'Too slow to matter tonight — and it is in the body now, where a post-mortem will find it.',
    finding: 'attempt-rauch',
    succeeded: false,
  },
  {
    who: 'ocampo',
    slot: '23:20',
    where: 'service-stair',
    method:
      'Waited on the service stair for an old man with a stick and a bad heart to come down it.',
    failed: 'Lost his nerve, and smoked a cigarette to the cork on the eighth step while doing it.',
    finding: 'attempt-ocampo',
    succeeded: false,
  },
  {
    who: 'maren',
    slot: '23:20',
    where: 'conservatory',
    method: 'Went down to him with her grandfather’s knife.',
    failed: 'Could not. Took the knife away again and left the sheath behind.',
    finding: 'attempt-maren',
    succeeded: false,
  },
  {
    who: 'sunde',
    slot: '23:40',
    where: 'conservatory',
    method:
      'Lifted the loosened pane out of the lantern, lowered himself in on the terrace rail, and drowned him in four inches of water in the lily basin.',
    failed: '',
    finding: 'sunde-in-conservatory',
    succeeded: true,
  },
  {
    who: 'moreau',
    slot: '00:00',
    where: 'conservatory',
    method: 'Found him, and said nothing to anybody for twenty minutes.',
    failed: 'He was already dead. It is the only sin in the house with no weapon in it.',
    finding: 'attempt-moreau',
    succeeded: false,
  },
] as const;

/** The one that worked. */
export function succeededAttempt(): Attempt {
  return ATTEMPTS.find((a) => a.succeeded)!;
}

/* ---------------------------------------------------------- the findings */

export interface Finding {
  readonly id: string;
  /**
   * What the finding says, once it is proven. This is an *answer*, and the
   * journal must not show it before the player has earned it: printing
   * "He died at 23:40" in a list of things to do gives away the hour of death
   * on the title screen. Until then the journal shows `question`.
   */
  readonly text: string;
  /**
   * The same finding as an open question. Names what has to be settled
   * without settling it, so a list of outstanding work reads as a list of
   * work and not as a solution.
   */
  readonly question: string;
  /**
   * Sufficient citation sets. Holding every clue in *any one* of these proves
   * the finding. More than one set means more than one route to the same
   * conclusion.
   *
   * A finding with a single set is irreducible: that evidence is mandatory and
   * the case cannot be closed around it.
   */
  readonly proofs: readonly (readonly ClueId[])[];
  readonly about?: SuspectId;
}

export const FINDINGS: readonly Finding[] = [
  {
    id: 'time-of-death',
    question: 'Establish the hour he died.',
    text: 'He died at 23:40, twenty minutes before he was to sign.',
    proofs: [['candle', 'logbook']],
  },
  {
    id: 'the-waiver',
    question: 'Establish what was actually to be signed at midnight.',
    text:
      'Not a confession. A waiver: payment against the extinction of every claim arising from 1962, for ever.',
    proofs: [['deed', 'schedule']],
  },
  {
    id: 'true-crime',
    question: 'Establish what happened to the three barges.',
    text: 'The barges were scuttled for the insurance, and nine men went down with them.',
    proofs: [
      ['claim-file', 'survey'],
      ['certificates', 'survey'],
    ],
  },
  {
    id: 'attempt-theodora',
    question: 'Account for the decanter.',
    text: 'Theodora dosed the decanter at 23:00. He had not drunk for a month.',
    proofs: [['decanter', 'tablets']],
    about: 'theodora',
  },
  {
    id: 'attempt-rauch',
    question: 'Account for the tablets.',
    text: 'Rauch had been feeding him chalk for a week. It was too slow to kill him tonight.',
    proofs: [['tablets', 'fee-ledger']],
    about: 'rauch',
  },
  {
    id: 'attempt-ocampo',
    question: 'Account for the service stair.',
    text: 'Ocampo waited on the stair for him and did not go through with it.',
    proofs: [['stub', 'schedule']],
    about: 'ocampo',
  },
  {
    id: 'attempt-austra',
    question: 'Account for the lantern.',
    text: 'Austra drew the pins from the lantern pane at 23:00, so the gale would bring it down on him.',
    proofs: [['logbook', 'sheet-two']],
    about: 'austra',
  },
  {
    id: 'attempt-maren',
    question: 'Account for the sheath.',
    text: 'Maren went down to him at 23:20 with a knife, and came away without using it.',
    proofs: [['knife', 'survey']],
    about: 'maren',
  },
  {
    id: 'attempt-moreau',
    question: 'Account for the twenty minutes before the body was found.',
    text: 'Moreau found him at midnight and said nothing until somebody else did.',
    proofs: [['candle', 'water']],
    about: 'moreau',
  },
  {
    id: 'moved-the-body',
    question: 'Establish where in that room he died.',
    text: 'He drowned, and he was dry. He was lifted out of the lily basin and laid on the tiles.',
    proofs: [['water', 'cord']],
  },
  {
    id: 'sunde-is-ninth',
    question: 'Establish who opened the seacocks.',
    text:
      'Sunde opened them and came up. The eight who did not come up were under a hatch he dogged shut from his side.',
    proofs: [
      ['hatch', 'crew-list'],
      ['hatch', 'survey'],
    ],
    about: 'sunde',
  },
  {
    id: 'the-way-in',
    question: 'Establish how anybody reached that room without crossing the Long Room.',
    text: 'Down through the lantern, on the terrace rail, by way of the pane Austra had loosened.',
    proofs: [['sheet-one', 'sheet-two']],
  },
  {
    id: 'sunde-in-conservatory',
    question: 'Place somebody in that room at that hour.',
    // The hitch says a seaman hauled a load out of that basin. Sheet 2 says a
    // seaman on the terrace could reach it. Neither alone names him, which is
    // why both are mandatory.
    text: 'Sunde was in the conservatory at 23:40, and he is the one who lifted him out.',
    proofs: [['hitch', 'sheet-two']],
    about: 'sunde',
  },
] as const;

/* -------------------------------------------------------- the accusation */

export interface Accusation {
  readonly who: SuspectId;
  readonly where: AccusableLocation;
  readonly when: SlotId;
  readonly provenBy: ClueId;
}

/** 7 suspects x 7 locations x 6 slots x 19 clues. A blind guess is 0.006%. */
export const ACCUSATION_COMBINATIONS =
  SUSPECTS.length * ACCUSABLE_LOCATIONS.length * SLOTS.length * CLUE_IDS.length;

export const SOLUTION: Accusation = {
  who: 'sunde',
  where: 'conservatory',
  when: '23:40',
  provenBy: 'hitch',
} as const;

/**
 * An accusation is only accepted when these findings are all logged. Being
 * right is not enough; the case has to stand up — and in this house standing
 * up means having set aside six other people who all tried.
 */
export const SOLUTION_REQUIRES: readonly string[] = [
  'time-of-death',
  'sunde-in-conservatory',
  'sunde-is-ninth',
  'moved-the-body',
  'attempt-theodora',
  'attempt-rauch',
  'attempt-ocampo',
  'attempt-austra',
  'attempt-maren',
  'attempt-moreau',
] as const;

/* ------------------------------------------------------------- derivation */

/** Everything obtainable from a starting state, by repeated closure. */
export function reachableClues(
  held: readonly Prerequisite[] = [],
  disabled: readonly Prerequisite[] = [],
): Set<Prerequisite> {
  const have = new Set<Prerequisite>(held);
  if (!disabled.includes(GLYPHS)) have.add(GLYPHS);

  let grew = true;
  while (grew) {
    grew = false;
    for (const id of CLUE_IDS) {
      if (have.has(id) || disabled.includes(id)) continue;
      const clue = CLUES[id];
      if (clue.requires.every((r) => have.has(r))) {
        have.add(id);
        grew = true;
      }
    }
  }
  return have;
}

/** The findings a given set of clues supports. */
export function availableFindings(have: ReadonlySet<Prerequisite>): Finding[] {
  return FINDINGS.filter((f) => f.proofs.some((set) => set.every((c) => have.has(c))));
}

/** Whether the case can actually be closed from a given starting state. */
export function isSolvable(disabled: readonly Prerequisite[] = []): boolean {
  const have = reachableClues([], disabled);
  if (!have.has(SOLUTION.provenBy)) return false;
  const ids = new Set(availableFindings(have).map((f) => f.id));
  return SOLUTION_REQUIRES.every((r) => ids.has(r));
}

/** Where the suspect's account departs from the truth, slot by slot. */
export function liesOf(who: SuspectId): SlotId[] {
  return SLOTS.filter((s) => {
    const claim = CLAIMS[who][s];
    return claim !== null && claim !== TRUTH[who][s];
  });
}

/** Slots the suspect asserted nothing about. */
export function omissionsOf(who: SuspectId): SlotId[] {
  return SLOTS.filter((s) => CLAIMS[who][s] === null);
}

/** Everyone alone, and therefore unaccounted for, in a given slot. */
export function unwitnessedIn(slot: SlotId): SuspectId[] {
  return SUSPECTS.filter((who) => {
    const where = TRUTH[who][slot];
    const others = (Object.keys(TRUTH) as PersonId[]).filter((p) => p !== who && p !== VICTIM);
    return !others.some((o) => TRUTH[o][slot] === where);
  });
}

/* --------------------------------------------------------------- the acts */

/**
 * The order the house opens in.
 *
 * The same order as `ROOMS`, named separately because one is the set of rooms
 * that exist and the other is a claim about sequence, and a later edit to one
 * should not silently be an edit to the other.
 */
export const ACT_ORDER: readonly RoomId[] = ROOMS;

/** Which act a room is, counting from zero. */
export function actOf(room: RoomId): number {
  return ACT_ORDER.indexOf(room);
}

/** Every clue that is found in this room. */
export function cluesIn(room: RoomId): ClueId[] {
  return CLUE_IDS.filter((id) => CLUES[id].room === room);
}

/**
 * What an act still owes you: the clues in this room you could take right now
 * and have not.
 *
 * A clue whose prerequisites are not yet met is not owed — it belongs to a
 * later visit, and the door behind you is always open.
 */
export function outstandingIn(room: RoomId, held: readonly Prerequisite[]): ClueId[] {
  return cluesIn(room).filter(
    (id) => !held.includes(id) && CLUES[id].requires.every((r) => held.includes(r)),
  );
}

/**
 * What each act must have given up before the next door opens.
 *
 * Declared, not derived. The obvious rule — "take everything in the room" —
 * cannot be used, because several clues in a room are deliberately locked
 * behind something a later room teaches; the player is meant to come back for
 * them. So each act names the few things that are its actual business, and the
 * rest is reward for returning.
 *
 * The last act names nothing: there is no door after it.
 */
export const ACT_CLOSES_ON: Readonly<Record<RoomId, readonly Prerequisite[]>> = {
  soiree: ['candle', 'sheet-one'],
  hall: ['certificates'],
  desert: [GLYPHS],
  corridor: ['logbook', 'sheet-two'],
  bulb: [],
} as const;

/** An act closes when it has told you what it is for. */
export function actClosed(room: RoomId, held: readonly Prerequisite[]): boolean {
  return ACT_CLOSES_ON[room].every((need) => held.includes(need));
}

/**
 * How far into the house the player has earned their way, as an index into
 * `ACT_ORDER`. Act 0 is open from the start; act n+1 opens when act n closes.
 */
export function actsOpen(held: readonly Prerequisite[]): number {
  let open = 0;
  while (open + 1 < ACT_ORDER.length && actClosed(ACT_ORDER[open]!, held)) open += 1;
  return open;
}

/** Whether this door will let the player through. */
export function isOpen(room: RoomId, held: readonly Prerequisite[]): boolean {
  return actOf(room) <= actsOpen(held);
}
