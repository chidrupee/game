/**
 * The game state.
 *
 * One store, persisted, versioned. Everything the player has done lives here
 * and nothing else does — no derived sets kept in sync by hand, because the
 * two bugs that would cost a day are a held-clue list that disagrees with the
 * proven-findings list, and a save from an older build loading into a newer
 * one and half-working.
 *
 * So: the state holds only what the player *did*. Everything that can be
 * computed from that is computed, by selectors, on read.
 *
 * `version` is bumped whenever the shape changes. `migrate` returns a fresh
 * game rather than attempting repair — a half-migrated mystery is worse than a
 * lost one, and a player who has to start over at least plays a game that works.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  CLUES,
  GLYPHS,
  ROOMS,
  SOLUTION,
  SOLUTION_REQUIRES,
  ACT_ORDER,
  actClosed,
  isOpen,
  outstandingIn,
  availableFindings,
  type AccusableLocation,
  type ClueId,
  type Prerequisite,
  type RoomId,
  type SlotId,
  type SuspectId,
} from './mystery';
import { judge, type Judgement, type Verdict } from './citation';

/* ------------------------------------------------------------- the record */

/** One line in the diary, in the order it was written. */
export interface Entry {
  readonly id: string;
  readonly findingId: string;
  readonly cited: readonly ClueId[];
  readonly verdict: Verdict;
  readonly margin: string;
  readonly at: number;
}

export interface Accusation {
  readonly who: SuspectId;
  readonly where: AccusableLocation;
  readonly when: SlotId;
  readonly provenBy: ClueId;
}

export interface Verdict_ {
  readonly correct: boolean;
  /** Which of the four parts of the sentence were right. */
  readonly parts: Readonly<Record<'who' | 'where' | 'when' | 'provenBy', boolean>>;
  readonly at: number;
}

export interface GameState {
  /** Rooms entered at least once. The Long Room is where the game starts. */
  readonly visited: readonly RoomId[];
  readonly room: RoomId;
  /**
   * True while the player is standing in the common room rather than in any
   * account of the evening.
   *
   * `room` still holds the last room entered while this is true, because the
   * palette, the audio and the costume all key off it and the hall should feel
   * like the house you just stepped out of rather than a reset.
   */
  readonly inHub: boolean;
  /** Objects examined, as `${room}:${object}`. Looking is remembered per room. */
  readonly examined: readonly string[];
  /** Clues taken, and whether the glyphs have been learned. */
  readonly held: readonly Prerequisite[];
  /** Leaks the player has marked as foreign. Marking a non-leak costs nothing. */
  readonly marked: readonly string[];
  /** Testimony slots the player has heard. */
  readonly heard: readonly string[];
  readonly diary: readonly Entry[];
  readonly accusation: Accusation | null;
  readonly outcome: Verdict_ | null;
  /** False until the player has clicked something, so audio can unlock. */
  readonly started: boolean;
  /**
   * Whether the prologue has been watched.
   *
   * Separate from `started` because they answer different questions. `started`
   * is "has the player touched the page", which is what the audio context
   * needs; this is "has the player been shown the body", which is what the
   * house needs. Persisted, so a player who closes the tab in the middle of
   * Act III does not get the conservatory again on the way back in.
   */
  readonly seenPrologue: boolean;
}

export interface GameActions {
  enter: (room: RoomId) => void;
  /** Back out to the common room. */
  leave: () => void;
  examine: (room: RoomId, object: string) => void;
  take: (clue: Prerequisite) => void;
  mark: (leakId: string) => void;
  hear: (who: SuspectId, slot: SlotId) => void;
  cite: (findingId: string, cited: readonly ClueId[]) => Judgement;
  accuse: (accusation: Accusation) => Verdict_;
  begin: () => void;
  /** The prologue has been watched, or skipped. Either way it does not return. */
  finishPrologue: () => void;
  abandon: () => void;
}

const FRESH: GameState = {
  visited: ['soiree'],
  room: 'soiree',
  inHub: true,
  examined: [],
  held: [],
  marked: [],
  heard: [],
  diary: [],
  accusation: null,
  outcome: null,
  started: false,
  seenPrologue: false,
};

/**
 * Make a loaded save safe to render.
 *
 * A save is untrusted input: it lives in the player's own browser, it survives
 * every rename this game has been through, and it can be edited by hand.
 * `version` catches a save of a *different shape*; it does not catch a save of
 * the right shape holding a room that no longer exists.
 *
 * One of those took the whole game down. `room` was read straight into
 * `ROOM_CHROME[room]`, which was undefined, and the app threw on first render:
 * a white screen, on every reload, with no way back short of knowing to clear
 * site data. An end-to-end run found it by loading a save naming a room from
 * an older version of the house.
 *
 * So anything used as a key is checked, and a save that fails a check is
 * corrected rather than honoured. The player keeps their clues and their
 * diary; they merely start in the hall.
 *
 * Pure, and exported, so it can be tested without a browser.
 */
export function repairSave(persisted: unknown): GameState {
  const saved = (persisted ?? {}) as Partial<GameState>;

  // Anything used as a key into a table is checked against the real list.
  const room = ROOMS.includes(saved.room as RoomId) ? (saved.room as RoomId) : FRESH.room;
  const visited = (saved.visited ?? FRESH.visited).filter((r) => ROOMS.includes(r));

  // Written out field by field rather than spread, so that every value the
  // game will run on has been looked at once, on purpose, in one place. A
  // spread of a partial save silently carries `undefined` into a field the
  // rest of the code has been told is always an array.
  return {
    room,
    // A room that is not real is not a room you can be standing in.
    inHub: saved.room === room ? (saved.inHub ?? true) : true,
    visited: visited.length > 0 ? visited : FRESH.visited,
    examined: saved.examined ?? FRESH.examined,
    held: saved.held ?? FRESH.held,
    marked: saved.marked ?? FRESH.marked,
    heard: saved.heard ?? FRESH.heard,
    diary: saved.diary ?? FRESH.diary,
    accusation: saved.accusation ?? FRESH.accusation,
    outcome: saved.outcome ?? FRESH.outcome,
    started: saved.started ?? FRESH.started,
    seenPrologue: saved.seenPrologue ?? FRESH.seenPrologue,
  };
}

/** Bump on any shape change. Saves from older versions are discarded. */
export const SAVE_VERSION = 4;
const SAVE_KEY = 'veyle.case';

/**
 * Storage that cannot throw.
 *
 * `localStorage` is absent under test and can throw on access in a private
 * window or with site data blocked. An unsaveable game is a real cost; a game
 * that will not start because it could not save is a bug. So the save falls
 * back to memory and the session simply does not survive a reload.
 */
function safeStorage(): Storage {
  try {
    const probe = '__veyle_probe';
    globalThis.localStorage.setItem(probe, '1');
    globalThis.localStorage.removeItem(probe);
    return globalThis.localStorage;
  } catch {
    const memory = new Map<string, string>();
    return {
      get length() {
        return memory.size;
      },
      clear: () => memory.clear(),
      getItem: (k) => memory.get(k) ?? null,
      key: (i) => [...memory.keys()][i] ?? null,
      removeItem: (k) => void memory.delete(k),
      setItem: (k, v) => void memory.set(k, v),
    };
  }
}

/* -------------------------------------------------------------- the store */

export const useGame = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...FRESH,

      begin: () => set({ started: true }),

      finishPrologue: () => set({ seenPrologue: true }),

      enter: (room) =>
        set((s) => {
          // The house opens in order. A locked door is not an error and not a
          // message: the player simply does not go through it, and the hall
          // says why when they try.
          if (!isOpen(room, s.held)) return s;
          return {
            room,
            inHub: false,
            visited: s.visited.includes(room) ? s.visited : [...s.visited, room],
          };
        }),

      leave: () => set({ inHub: true }),

      examine: (room, object) =>
        set((s) => {
          const key = `${room}:${object}`;
          return s.examined.includes(key) ? s : { examined: [...s.examined, key] };
        }),

      take: (clue) =>
        set((s) => {
          if (s.held.includes(clue)) return s;
          // A clue whose prerequisites are not met cannot be taken. The UI
          // should not offer it, and this is the backstop that makes sure a
          // stale save or a bad link cannot skip a gate.
          if (clue !== GLYPHS) {
            const needed = CLUES[clue].requires;
            if (!needed.every((n) => s.held.includes(n))) return s;
          }
          return { held: [...s.held, clue] };
        }),

      mark: (leakId) =>
        set((s) => (s.marked.includes(leakId) ? s : { marked: [...s.marked, leakId] })),

      hear: (who, slot) =>
        set((s) => {
          const key = `${who}:${slot}`;
          return s.heard.includes(key) ? s : { heard: [...s.heard, key] };
        }),

      cite: (findingId, cited) => {
        const judgement = judge(findingId, cited, heldClues(get()));
        set((s) => {
          // Once a finding is proven the page is closed on it. Nothing later —
          // a worse citation, a stray click, a second thought — writes under
          // it again, or a proven conclusion could be followed by a blot that
          // reads as though it had come undone.
          if (provenIds(s).has(findingId)) return s;
          const entry: Entry = {
            id: `${findingId}-${s.diary.length}`,
            findingId,
            cited: [...new Set(cited)],
            verdict: judgement.verdict,
            margin: judgement.margin,
            at: Date.now(),
          };
          return { diary: [...s.diary, entry] };
        });
        return judgement;
      },

      accuse: (accusation) => {
        const parts = {
          who: accusation.who === SOLUTION.who,
          where: accusation.where === SOLUTION.where,
          when: accusation.when === SOLUTION.when,
          provenBy: accusation.provenBy === SOLUTION.provenBy,
        } as const;
        const outcome: Verdict_ = {
          correct: parts.who && parts.where && parts.when && parts.provenBy,
          parts,
          at: Date.now(),
        };
        set({ accusation, outcome });
        return outcome;
      },

      abandon: () => set({ ...FRESH, started: true }),
    }),
    {
      name: SAVE_KEY,
      version: SAVE_VERSION,
      storage: createJSONStorage(() => safeStorage()),
      // Actions are not state. Persisting them would serialise functions as
      // null and quietly break the store on reload.
      partialize: (s): GameState => ({
        visited: s.visited,
        room: s.room,
        inHub: s.inHub,
        examined: s.examined,
        held: s.held,
        marked: s.marked,
        heard: s.heard,
        diary: s.diary,
        accusation: s.accusation,
        outcome: s.outcome,
        started: s.started,
        seenPrologue: s.seenPrologue,
      }),
      // No repair. A save from another shape of the game starts over.
      migrate: () => FRESH,
      /**
       * A save is untrusted input.
       *
       * It lives in the player's own browser, it survives renames, and it can
       * be edited by hand. `version` catches a *different shape* of the game;
       * it does not catch a save of the right shape holding a room that no
       * longer exists. One of those took the whole game down: `room` was read
       * straight into `ROOM_CHROME[room]`, which was undefined, and the app
       * threw on the first render — a white screen, on every reload, with no
       * way back short of knowing to clear site data.
       *
       * So anything that is used as a key is checked here, and a save that
       * fails a check is corrected rather than honoured. The player keeps
       * their clues and their diary; they merely start in the hall.
       */
      merge: (persisted, current) => ({ ...current, ...repairSave(persisted) }),
    },
  ),
);

/* ------------------------------------------------------------- selectors */

/** The held clues, without the glyphs, which are a skill and not evidence. */
export function heldClues(s: Pick<GameState, 'held'>): Set<ClueId> {
  return new Set(s.held.filter((h): h is ClueId => h !== GLYPHS));
}

export function canRead(s: Pick<GameState, 'held'>): boolean {
  return s.held.includes(GLYPHS);
}

/** Findings proven so far, by id. */
export function provenIds(s: Pick<GameState, 'diary'>): Set<string> {
  return new Set(s.diary.filter((e) => e.verdict === 'proven').map((e) => e.findingId));
}

/** Findings the player could prove right now, whether or not they have. */
export function provable(s: Pick<GameState, 'held'>): Set<string> {
  return new Set(availableFindings(new Set(s.held)).map((f) => f.id));
}

/** Whether the case is strong enough to be presented at all. */
export function canAccuse(s: Pick<GameState, 'diary'>): boolean {
  const proven = provenIds(s);
  return SOLUTION_REQUIRES.every((id) => proven.has(id));
}

/** Which of the required findings are still missing, for the accusation screen. */
export function missingForAccusation(s: Pick<GameState, 'diary'>): string[] {
  const proven = provenIds(s);
  return SOLUTION_REQUIRES.filter((id) => !proven.has(id));
}

/** Blots on the page. The count is shown; it costs nothing but it is visible. */
export function blots(s: Pick<GameState, 'diary'>): number {
  return s.diary.filter((e) => e.verdict === 'unfounded').length;
}

export function hasExamined(s: Pick<GameState, 'examined'>, room: RoomId, object: string): boolean {
  return s.examined.includes(`${room}:${object}`);
}

export function hasHeard(s: Pick<GameState, 'heard'>, who: SuspectId, slot: SlotId): boolean {
  return s.heard.includes(`${who}:${slot}`);
}

export const ALL_ROOMS: readonly RoomId[] = ROOMS;

/* --------------------------------------------------------------- the acts */

/** Which doors in the hall will open, given what the player is holding. */
export function useDoorsOpen(): Readonly<Record<RoomId, boolean>> {
  const held = useGame((s) => s.held);
  return Object.fromEntries(ROOMS.map((r) => [r, isOpen(r, held)])) as Record<RoomId, boolean>;
}

/** What the room the player is standing in still has to give them. */
export function useOutstanding(): readonly string[] {
  const held = useGame((s) => s.held);
  const room = useGame((s) => s.room);
  return outstandingIn(room, held);
}

/**
 * Which room is holding the house up, and whether it still has anything.
 *
 * A playthrough found the dead end this exists to prevent. The Long Room
 * closes on `candle` and `sheet-one`. The candle is on the chandelier, which
 * is only on screen in the top fifth of the window, and `sheet-one` is behind
 * a painting a metre and a half tall at the far end of a side wall. A player
 * who clicks everything at eye level in the middle of the room comes away
 * with neither, walks back to the hall, finds every door still shut and no
 * reason given — and the game is over for them, in Act I, with nothing wrong.
 *
 * This does not say what is missing or where it is. It says which room has
 * not finished, which is the difference between a hint and a map.
 */
export function useHoldingUp(): { readonly room: RoomId; readonly left: number } | null {
  const held = useGame((s) => s.held);
  for (const room of ACT_ORDER) {
    if (!actClosed(room, held)) {
      return { room, left: outstandingIn(room, held).length };
    }
  }
  return null;
}
