/**
 * The Unobserved Hour — the mystery, as data.
 *
 * Nothing in this file renders, animates or reacts. It is the whole of what is
 * true, what each person claims, what can be found, and what can be proven from
 * what. Every other part of the game reads from here.
 *
 * Two rules this file exists to enforce:
 *
 *   1. A finding must cite clues. The player cannot log a conclusion they have
 *      not earned, which is what stops a correct guess from being enterable.
 *   2. Clues gate other clues. You cannot read the ledger before you can read
 *      the glyphs, and you cannot know the floor register exists before the two
 *      plan sheets are stacked.
 *
 * `mystery.test.ts` proves the result is solvable, that the chokepoints really
 * are chokepoints, and that the Ocampo case builds honestly and then fails.
 */

/* ------------------------------------------------------------------ people */

export const SUSPECTS = ['theodora', 'rauch', 'ocampo', 'austra'] as const;
export type SuspectId = (typeof SUSPECTS)[number];

export const VICTIM = 'auguste' as const;
export type PersonId = SuspectId | typeof VICTIM;

/* --------------------------------------------------------------- the house */

/** Locations the accusation may name: where a murder could have happened. */
export const ACCUSABLE_LOCATIONS = [
  'drawing-room',
  'study',
  'conservatory',
  'terrace',
  'cellar',
  'service-stair',
  'kitchen',
] as const;
export type AccusableLocation = (typeof ACCUSABLE_LOCATIONS)[number];

/** Places that appear in evidence but are never accusation options. */
export const EVIDENCE_LOCATIONS = [
  'augustes-room',
  'theodoras-room',
  'austras-room',
  'landing',
  'off-site',
] as const;
export type EvidenceLocation = (typeof EVIDENCE_LOCATIONS)[number];

export type LocationId = AccusableLocation | EvidenceLocation;

/* ----------------------------------------------------------------- the hour */

export const SLOTS = ['9:00', '9:40', '10:20', '11:00', '11:40', '12:20'] as const;
export type SlotId = (typeof SLOTS)[number];

/** The hour of death. Withheld from the player; the first puzzle is finding it. */
export const HOUR_OF_DEATH: SlotId = '11:40';

/* ------------------------------------------------------------ ground truth */

export type Timeline = Readonly<Record<SlotId, LocationId>>;

/** What actually happened. The player never sees this. */
export const TRUTH: Readonly<Record<PersonId, Timeline>> = {
  auguste: {
    '9:00': 'drawing-room',
    '9:40': 'study',
    '10:20': 'drawing-room',
    '11:00': 'conservatory',
    '11:40': 'conservatory', // killed
    '12:20': 'conservatory', // found
  },
  theodora: {
    '9:00': 'drawing-room',
    '9:40': 'drawing-room',
    '10:20': 'service-stair', // passes the study door, sees Rauch at the desk
    '11:00': 'conservatory',
    '11:40': 'conservatory', // alone with him
    '12:20': 'drawing-room',
  },
  rauch: {
    '9:00': 'terrace', // he genuinely was up there, once, early. That is the seed of the lie.
    '9:40': 'study', // Ocampo arrives; the two of them talk terms
    '10:20': 'study',
    '11:00': 'study', // working the safe
    '11:40': 'study',
    '12:20': 'drawing-room',
  },
  ocampo: {
    '9:00': 'off-site',
    '9:40': 'study',
    '10:20': 'cellar',
    '11:00': 'cellar', // bolted in at 11:00 and does not know it
    '11:40': 'cellar',
    '12:20': 'drawing-room',
  },
  austra: {
    '9:00': 'drawing-room',
    '9:40': 'study',
    '10:20': 'kitchen',
    '11:00': 'augustes-room', // beds; hears the safe through the floor register
    '11:40': 'service-stair', // descending; the hatch is still bolted
    '12:20': 'kitchen',
  },
} as const;

/**
 * What each suspect says. `null` means the slot was asserted and then struck
 * out — only Austra does this, and only once.
 */
export const CLAIMS: Readonly<Record<SuspectId, Readonly<Record<SlotId, LocationId | null>>>> = {
  theodora: {
    '9:00': 'drawing-room',
    '9:40': 'drawing-room',
    '10:20': 'drawing-room',
    '11:00': 'drawing-room',
    '11:40': 'drawing-room',
    '12:20': 'drawing-room',
  },
  rauch: {
    '9:00': 'drawing-room',
    '9:40': 'terrace',
    '10:20': 'drawing-room',
    '11:00': 'terrace',
    '11:40': 'terrace',
    '12:20': 'drawing-room',
  },
  ocampo: {
    '9:00': 'drawing-room',
    '9:40': 'study',
    '10:20': 'drawing-room',
    '11:00': 'drawing-room',
    '11:40': 'drawing-room',
    '12:20': 'drawing-room',
  },
  austra: {
    '9:00': 'drawing-room',
    '9:40': 'study',
    '10:20': 'kitchen',
    '11:00': 'augustes-room',
    // Scratched out to protect Theodora. The winter Austra's hands failed,
    // Theodora kept her on and quietly did her work for a month without
    // telling the household. Austra has never mentioned it and never forgotten
    // it. She does not know about the barges.
    '11:40': null,
    '12:20': 'kitchen',
  },
} as const;

/* ----------------------------------------------------------------- the rooms */

export const ROOMS = ['soiree', 'hall', 'desert', 'corridor', 'bulb'] as const;
export type RoomId = (typeof ROOMS)[number];

/** Which suspect's account each room is. The soirée belongs to nobody: it is true. */
export const ROOM_NARRATOR: Readonly<Record<RoomId, SuspectId | null>> = {
  soiree: null,
  hall: 'theodora',
  desert: 'ocampo',
  corridor: 'austra',
  bulb: 'rauch',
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
 * Each account drops exactly one object, and the gap is the tell. The soirée
 * is complete because it is the only room that is not an account.
 */
export const OMITTED: Readonly<Record<RoomId, ObjectId | null>> = {
  soiree: null,
  hall: 'aperture', // nothing can be seen in or out of what she built
  desert: 'ceiling', // nothing above him, nothing watching
  corridor: 'vessel', // she was never offered a drink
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
    id: 'drain',
    object: 'an iron drain set into the marble',
    from: 'bulb',
    foundIn: 'hall',
    slot: '10:20',
    narratorMentions: false,
    proves: 'Theodora was present when Rauch was at the study desk.',
  },
  {
    id: 'stylus',
    object: 'a bronze stylus under the mat',
    from: 'corridor',
    foundIn: 'desert',
    slot: '9:40', // all three of them are in the study; he is the only one who sees her
    narratorMentions: false,
    proves:
      'Ocampo registered the housekeeper. He is the only one who does, which is what makes her ledger admissible.',
  },
  {
    id: 'token',
    object: 'a gold Olympus token, in the empty frame',
    from: 'hall',
    foundIn: 'corridor',
    slot: '11:40', // from the foot of the stair, which opens on the conservatory passage
    narratorMentions: false,
    proves: 'Theodora was in the scene Austra erased. The leak the erasure could not reach.',
  },
  {
    id: 'flask-in-bulb',
    object: "Ocampo's sealed flask on the steel table",
    from: 'desert',
    foundIn: 'bulb',
    slot: '9:40',
    narratorMentions: false,
    proves: 'Rauch was with Ocampo in the study when he arrived.',
  },
] as const;

/** Exactly one. Placed by Theodora, in her own account, to frame Ocampo. */
export const PLANT: Leak = {
  id: 'flask-plant',
  object: "a traveller's flask, stoppered, beside the pool",
  from: 'desert',
  foundIn: 'hall',
  slot: '11:40',
  narratorMentions: true,
  proves: 'Nothing. It was put there, and her own narration points at it.',
} as const;

/* --------------------------------------------------------- the sightlines */

/**
 * Who can see or hear whom, across rooms, in this house.
 *
 * A leak is a claim that one person was in another's scene — so at that slot
 * the two of them must either share a room in `TRUTH`, or stand either end of
 * one of these. Four of them exist, and all four are drawn from the plan
 * sheets rather than invented: the house has to permit every leak the game
 * leans on, or the leak is a cheat.
 */
export const SIGHTLINES: readonly (readonly [LocationId, LocationId])[] = [
  // The stair runs past the study door, which stands open all evening.
  ['service-stair', 'study'],
  // The glazed lantern. This is the whole of Rauch's problem.
  ['terrace', 'conservatory'],
  // The floor register, four feet from the safe.
  ['augustes-room', 'study'],
  // The foot of the stair opens on the conservatory passage.
  ['service-stair', 'conservatory'],
] as const;

/** Whether these two places are the same place, or either end of a sightline. */
export function canObserve(a: LocationId, b: LocationId): boolean {
  if (a === b) return true;
  return SIGHTLINES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

/* ------------------------------------------------------------- the clues */

/**
 * `glyphs` is not a clue and cannot be cited — it is a skill, learned from the
 * inscribed palm trunks in the desert. It gates the two clues that are written
 * in Austra's notation.
 */
export const GLYPHS = 'glyphs' as const;
export type Prerequisite = ClueId | typeof GLYPHS;

export const CLUE_IDS = [
  'candle',
  'ledger',
  'scratch',
  'hatch',
  'register',
  'safe',
  'will',
  'valuation',
  'tickets',
  'agreement',
  'ribbon',
  'token',
  'sheets',
  'flute',
  'frame-date',
  'company-record',
] as const;
export type ClueId = (typeof CLUE_IDS)[number];

export interface Clue {
  readonly id: ClueId;
  readonly name: string;
  readonly room: RoomId;
  /** What must already be held before this clue can be obtained or read. */
  readonly requires: readonly Prerequisite[];
  readonly establishes: string;
  /** Clues that clear somebody. Two of the sixteen do. */
  readonly exonerates?: SuspectId;
}

export const CLUES: Readonly<Record<ClueId, Clue>> = {
  candle: {
    id: 'candle',
    name: 'The burnt candle',
    room: 'soiree',
    requires: [],
    establishes: 'A candle in the conservatory burnt roughly forty minutes.',
  },
  ledger: {
    id: 'ledger',
    name: "Austra's ledger",
    room: 'corridor',
    requires: [GLYPHS],
    establishes:
      'A timed record of movement through the house, including the 11:00 routine that lights the candle and bolts the hatch.',
  },
  scratch: {
    id: 'scratch',
    name: 'The scratched slot',
    room: 'corridor',
    requires: ['ledger'],
    establishes: 'The 11:40 entry was written and then struck out.',
  },
  hatch: {
    id: 'hatch',
    name: 'The bolted hatch',
    room: 'corridor',
    requires: ['ledger'],
    establishes:
      'The bonded cellar was bolted from the stair side at 11:00 and still bolted at 11:40. It cannot be bolted from inside.',
    exonerates: 'ocampo',
  },
  register: {
    id: 'register',
    name: 'The floor register',
    room: 'soiree',
    requires: ['sheets'],
    establishes:
      "Auguste's room sits directly over the study, four feet from the safe. Austra heard the dial through the floor at 11:00, and still heard a man moving down there when she went back down at 11:40.",
  },
  safe: {
    id: 'safe',
    name: 'The emptied safe',
    room: 'bulb',
    requires: [],
    establishes: 'The study safe was opened and emptied on the night.',
    exonerates: 'rauch',
  },
  will: {
    id: 'will',
    name: 'The will draft',
    room: 'bulb',
    requires: ['safe'],
    establishes:
      'A new will cutting Theodora out entirely and instructing that the company be wound up.',
  },
  valuation: {
    id: 'valuation',
    name: 'The valuation letter',
    room: 'soiree',
    requires: [],
    establishes: 'The estate was being valued for sale.',
  },
  tickets: {
    id: 'tickets',
    name: 'The two tickets',
    room: 'soiree',
    requires: [],
    establishes:
      'Two tickets to Alexandria, 14th of the month: one in his name, one in Theodora\'s. He really was taking her. He was also going to cut her out of the will when they came back.',
  },
  agreement: {
    id: 'agreement',
    name: 'The agreement to Ocampo',
    room: 'bulb',
    requires: [],
    // Deliberately reads as genuine. This is the clue that builds the Ocampo
    // case, and it is the player's own inference that is wrong, never the clue.
    establishes:
      "An agreement in Auguste's name transferring terms to Ocampo, signed and dated the night.",
  },
  ribbon: {
    id: 'ribbon',
    name: 'The study machine’s ribbon',
    room: 'bulb',
    requires: ['agreement'],
    // The hour the Ocampo case took to build is the hour this clue undoes.
    establishes:
      'The signature line sits on a fresher ribbon than the body of the page. The agreement was typed here, after the fact.',
  },
  token: {
    id: 'token',
    name: 'The gold Olympus token',
    room: 'corridor',
    requires: [GLYPHS],
    // The only object in the house that puts Theodora anywhere she denies.
    establishes:
      'Theodora never goes anywhere without it. It was lying in the scene Austra wrote down and then struck out.',
  },
  sheets: {
    id: 'sheets',
    name: 'The stacked plan sheets',
    room: 'hall',
    requires: [GLYPHS],
    establishes:
      'The terrace is the conservatory roof, with a glazed lantern between. The service stair is the only vertical route.',
  },
  flute: {
    id: 'flute',
    name: 'The lone champagne flute',
    room: 'soiree',
    requires: [],
    // NOT the hour of death. That is the candle's job. This dates when its
    // owner put it down and left the room she claims she never left.
    establishes:
      'Theodora\'s glass, abandoned half full on the piano and gone flat. Champagne holds its bubbles about forty minutes.',
  },
  'frame-date': {
    id: 'frame-date',
    name: 'The ceiling cartouche',
    room: 'soiree',
    requires: [],
    establishes:
      'The Long Room ceiling was painted and paid for in the year of the scuttlings, and dated in gold where the room could see it.',
  },
  'company-record': {
    id: 'company-record',
    name: 'The company record',
    room: 'corridor',
    requires: [GLYPHS, 'will'],
    establishes: 'Three barges scuttled for the insurance. Nine men drowned. The scheme was hers.',
  },
} as const;

/* ---------------------------------------------------------- the findings */

export interface Finding {
  readonly id: string;
  /**
   * What the finding says, once it is proven. This is an *answer*, and the
   * journal must not show it before the player has earned it: printing
   * "He died at 11:40" in a list of things to do gives away the hour of death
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
   * conclusion, which is what lets the Clockmaker and the Translator arrive at
   * the same place by different evidence.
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
    text: 'He died at 11:40.',
    proofs: [['candle', 'ledger']],
  },
  {
    id: 'ocampo-cleared',
    question: 'Account for Ocampo during that hour.',
    text: 'Ocampo could not have left the cellar.',
    proofs: [['hatch', 'ledger']],
    about: 'ocampo',
  },
  {
    id: 'rauch-in-study',
    question: 'Account for Rauch during that hour.',
    text: 'Rauch was in the study at 11:00, not on the terrace.',
    // Only the register ever places Rauch below. Both routes go through it;
    // what differs is what fixes the hour — Austra's times, or the safe itself.
    proofs: [
      ['register', 'ledger'],
      ['register', 'safe'],
    ],
    about: 'rauch',
  },
  {
    id: 'rauch-theft',
    question: 'Establish who opened the safe, and what left it.',
    text: 'Rauch emptied the safe and took the will draft.',
    proofs: [['safe', 'will']],
    about: 'rauch',
  },
  {
    id: 'rauch-alibi-impossible',
    question: 'Work out what the terrace actually is.',
    text: 'The terrace is the conservatory roof. His alibi puts him above the body.',
    proofs: [
      ['sheets', 'register'],
      ['sheets', 'ledger'],
    ],
    about: 'rauch',
  },
  {
    id: 'motive',
    question: 'Find a reason worth killing for.',
    text: 'She was being cut out of the will and the estate sold.',
    proofs: [
      ['will', 'valuation'],
      ['will', 'tickets'], // the trip plus the disinheritance says the same thing
    ],
    about: 'theodora',
  },
  {
    id: 'trip-was-real',
    question: 'Establish who the second ticket was for.',
    text: 'The second ticket was Theodora\'s. He meant to take her, and to disinherit her after.',
    proofs: [['tickets']],
  },
  {
    id: 'frame-exposed',
    question: 'Establish where the agreement was typed.',
    text: 'The agreement implicating Ocampo was typed in this house, after the fact.',
    proofs: [['ribbon']],
    about: 'theodora',
  },
  {
    id: 'theodora-in-conservatory',
    question: 'Place somebody with him when he died.',
    text: 'Theodora was in the conservatory at 11:40.',
    // The scratch says a scene was erased; the token says whose. Neither alone
    // names her, which is why both are mandatory.
    proofs: [['scratch', 'token']],
    about: 'theodora',
  },
  {
    id: 'true-crime',
    question: 'Establish where the fortune came from.',
    text: 'The fortune came from three scuttled barges and nine drowned men, and the scheme was hers.',
    proofs: [
      ['company-record', 'frame-date'],
      ['company-record', 'valuation'],
    ],
    about: 'theodora',
  },
  /* The Ocampo case. Every one of these is true and citable. The error the
     player makes is not in any finding — it is in the inference. */
  {
    id: 'ocampo-agreement-exists',
    question: 'Establish what Ocampo stood to be given.',
    text: 'An agreement exists transferring terms to Ocampo.',
    proofs: [['agreement']],
    about: 'ocampo',
  },
  {
    id: 'ocampo-in-study',
    question: 'Place Ocampo early in the evening.',
    text: 'Ocampo was in the study at 9:40.',
    proofs: [['ledger']],
    about: 'ocampo',
  },
  {
    id: 'ocampo-in-cellar',
    question: 'Place Ocampo later in the evening.',
    text: 'Ocampo was in the cellar from 10:20.',
    proofs: [['ledger']],
    about: 'ocampo',
  },
  {
    id: 'ocampo-lied',
    question: 'Test Ocampo’s account against the record.',
    text: 'Ocampo claims the drawing room for four slots he was not in it.',
    proofs: [['ledger']],
    about: 'ocampo',
  },
  {
    id: 'ocampo-stood-to-gain',
    question: 'Establish what Ocampo stood to gain.',
    text: 'The estate was being valued, and Ocampo had terms on it.',
    proofs: [['valuation', 'agreement']],
    about: 'ocampo',
  },
  {
    id: 'theodora-left-drawing-room',
    question: 'Test Theodora’s account against the record.',
    text: 'Theodora left the drawing room long before the body was found.',
    proofs: [['flute', 'ledger']],
    about: 'theodora',
  },
  {
    id: 'ocampo-unwitnessed',
    question: 'Find who was unaccounted for, and when.',
    text: 'Nobody saw Ocampo between 10:20 and 12:20.',
    proofs: [['ledger']],
    about: 'ocampo',
  },
] as const;

/* -------------------------------------------------------- the accusation */

export interface Accusation {
  readonly who: SuspectId;
  readonly where: AccusableLocation;
  readonly when: SlotId;
  readonly provenBy: ClueId;
}

/** 4 suspects x 7 locations x 6 slots x 16 clues = 2,688. A blind guess is 0.037%. */
export const ACCUSATION_COMBINATIONS =
  SUSPECTS.length * ACCUSABLE_LOCATIONS.length * SLOTS.length * CLUE_IDS.length;

export const SOLUTION: Accusation = {
  who: 'theodora',
  where: 'conservatory',
  when: '11:40',
  provenBy: 'scratch',
} as const;

/**
 * An accusation is only accepted when these findings are all logged. Being right
 * is not enough; the case has to stand up.
 */
export const SOLUTION_REQUIRES: readonly string[] = [
  'time-of-death',
  'theodora-in-conservatory',
  'ocampo-cleared',
  'rauch-in-study',
  'motive',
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
  soiree: ['candle', 'flute'],
  hall: ['sheets'],
  desert: [GLYPHS],
  corridor: ['ledger', 'hatch'],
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
