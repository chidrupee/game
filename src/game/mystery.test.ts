/**
 * The solvability proof.
 *
 * These tests are not here to check that the code runs. They are here to check
 * that the *mystery* works: that the case can be closed from evidence the
 * player can actually reach, that the chokepoints really do choke, that the
 * Ocampo case builds honestly out of true findings before it fails, and that
 * nothing silently breaks solvability when a clue is renamed or a requirement
 * moves.
 */

import { describe, it, expect } from 'vitest';
import {
  ACCUSABLE_LOCATIONS,
  ACCUSATION_COMBINATIONS,
  CLUES,
  CLUE_IDS,
  FINDINGS,
  GLYPHS,
  HOUR_OF_DEATH,
  LEAKS,
  OBJECTS,
  OMITTED,
  PLANT,
  ROOMS,
  ROOM_NARRATOR,
  SIGHTLINES,
  SLOTS,
  SOLUTION,
  SOLUTION_REQUIRES,
  SUSPECTS,
  TRUTH,
  availableFindings,
  canObserve,
  isSolvable,
  liesOf,
  omissionsOf,
  reachableClues,
  unwitnessedIn,
  type ClueId,
  type Prerequisite,
} from './mystery';

/* ------------------------------------------------------------ the morph */

describe('the morph', () => {
  it('gives every room eleven objects and exactly one deliberate gap', () => {
    for (const room of ROOMS) {
      const gap = OMITTED[room];
      const present = OBJECTS.filter((o) => o !== gap);
      expect(present).toHaveLength(room === 'soiree' ? 12 : 11);
    }
  });

  it('leaves the soirée complete, because it is the only room that is not an account', () => {
    expect(OMITTED.soiree).toBeNull();
    expect(ROOM_NARRATOR.soiree).toBeNull();
    for (const room of ROOMS) {
      if (room === 'soiree') continue;
      expect(OMITTED[room]).not.toBeNull();
      expect(ROOM_NARRATOR[room]).not.toBeNull();
    }
  });

  it('never drops the same object twice', () => {
    const gaps = ROOMS.map((r) => OMITTED[r]).filter((g): g is NonNullable<typeof g> => g !== null);
    expect(new Set(gaps).size).toBe(gaps.length);
  });
});

/* ------------------------------------------------------------- the leaks */

describe('the leaks', () => {
  it('never leaves an object in its own room', () => {
    for (const leak of [...LEAKS, PLANT]) {
      expect(leak.from).not.toBe(leak.foundIn);
    }
  });

  it('runs one way only — no two rooms leak into each other', () => {
    const edges = LEAKS.map((l) => `${l.from}->${l.foundIn}`);
    for (const leak of LEAKS) {
      expect(edges).not.toContain(`${leak.foundIn}->${leak.from}`);
    }
  });

  it('leaks only between accounts, never out of the true room', () => {
    for (const leak of LEAKS) {
      expect(ROOM_NARRATOR[leak.from]).not.toBeNull();
      expect(ROOM_NARRATOR[leak.foundIn]).not.toBeNull();
    }
  });

  it('has exactly one planted object, and it is the only one the narration mentions', () => {
    const mentioned = [...LEAKS, PLANT].filter((l) => l.narratorMentions);
    expect(mentioned).toHaveLength(1);
    expect(mentioned[0]?.id).toBe(PLANT.id);
  });

  it('plants it in the planter’s own account', () => {
    // Theodora frames Ocampo by putting one of his objects in her own room.
    expect(ROOM_NARRATOR[PLANT.foundIn]).toBe('theodora');
    expect(ROOM_NARRATOR[PLANT.from]).toBe('ocampo');
  });

  it('only ever claims a witness the house actually permits', () => {
    // A leak says the narrator of `foundIn` was in `from`'s scene. At that
    // slot the two of them must share a room, or stand either end of a
    // sightline. Without this, a leak is a cheat dressed as a clue.
    for (const leak of LEAKS) {
      const witness = ROOM_NARRATOR[leak.foundIn];
      const subject = ROOM_NARRATOR[leak.from];
      expect(witness).not.toBeNull();
      expect(subject).not.toBeNull();
      const here = TRUTH[witness!][leak.slot];
      const there = TRUTH[subject!][leak.slot];
      expect(
        canObserve(here, there),
        `${leak.id}: ${witness} in ${here}, ${subject} in ${there} at ${leak.slot}`,
      ).toBe(true);
    }
  });

  it('does not extend that courtesy to the plant, which proves nothing', () => {
    // Theodora's own account points at it, and no sightline backs it up.
    const here = TRUTH[ROOM_NARRATOR[PLANT.foundIn]!][PLANT.slot];
    const there = TRUTH[ROOM_NARRATOR[PLANT.from]!][PLANT.slot];
    expect(canObserve(here, there)).toBe(false);
  });

  it('is the only route by which Austra’s world leaks anywhere', () => {
    // Only Ocampo registers the housekeeper. That is what makes her ledger admissible.
    const fromCorridor = LEAKS.filter((l) => l.from === 'corridor');
    expect(fromCorridor).toHaveLength(1);
    expect(ROOM_NARRATOR[fromCorridor[0]!.foundIn]).toBe('ocampo');
  });
});

/* ------------------------------------------------------- clue reachability */

describe('the clues', () => {
  it('only ever requires things that exist', () => {
    const known = new Set<Prerequisite>([...CLUE_IDS, GLYPHS]);
    for (const id of CLUE_IDS) {
      for (const need of CLUES[id].requires) {
        expect(known.has(need)).toBe(true);
      }
    }
  });

  it('never requires itself, directly or through a chain', () => {
    const depth = (id: ClueId, seen: Set<ClueId>): void => {
      expect(seen.has(id)).toBe(false);
      seen.add(id);
      for (const need of CLUES[id].requires) {
        if (need !== GLYPHS) depth(need, new Set(seen));
      }
    };
    for (const id of CLUE_IDS) depth(id, new Set());
  });

  it('makes all sixteen obtainable from nothing', () => {
    const have = reachableClues();
    for (const id of CLUE_IDS) {
      expect(have.has(id)).toBe(true);
    }
  });

  it('has exactly two clues that clear somebody', () => {
    const clearing = CLUE_IDS.filter((id) => CLUES[id].exonerates);
    expect(clearing).toHaveLength(2);
    expect(new Set(clearing.map((id) => CLUES[id].exonerates))).toEqual(
      new Set(['ocampo', 'rauch']),
    );
  });

  it('never clears Theodora, who has no physical trace anywhere', () => {
    for (const id of CLUE_IDS) {
      expect(CLUES[id].exonerates).not.toBe('theodora');
    }
  });
});

/* ------------------------------------------------------------ solvability */

describe('solvability', () => {
  it('can be solved', () => {
    expect(isSolvable()).toBe(true);
  });

  it('supports every finding the accusation demands', () => {
    const available = new Set(availableFindings(reachableClues()).map((f) => f.id));
    for (const need of SOLUTION_REQUIRES) {
      expect(available.has(need)).toBe(true);
    }
  });

  it('names a real suspect, place, hour and clue', () => {
    expect(SUSPECTS).toContain(SOLUTION.who);
    expect(ACCUSABLE_LOCATIONS).toContain(SOLUTION.where);
    expect(SLOTS).toContain(SOLUTION.when);
    expect(CLUE_IDS).toContain(SOLUTION.provenBy);
  });

  it('accuses the person the truth table actually places there', () => {
    expect(TRUTH[SOLUTION.who][SOLUTION.when]).toBe(SOLUTION.where);
    expect(TRUTH.auguste[SOLUTION.when]).toBe(SOLUTION.where);
    expect(SOLUTION.when).toBe(HOUR_OF_DEATH);
  });

  it('is a four-slot sentence of 2,688 combinations', () => {
    expect(ACCUSATION_COMBINATIONS).toBe(2688);
    expect(1 / ACCUSATION_COMBINATIONS).toBeLessThan(0.0005);
  });
});

/* ------------------------------------------------------------ chokepoints */

describe('the chokepoints', () => {
  it('cannot be solved without the candle', () => {
    expect(isSolvable(['candle'])).toBe(false);
  });

  it('cannot be solved without the ledger', () => {
    expect(isSolvable(['ledger'])).toBe(false);
  });

  it('cannot be solved without the glyphs, which gate the ledger', () => {
    expect(isSolvable([GLYPHS])).toBe(false);
  });

  it('cannot be solved without the bolted hatch, because Ocampo must be cleared', () => {
    expect(isSolvable(['hatch'])).toBe(false);
  });

  it('rests on ten irreducible pieces of evidence, in five spines', () => {
    // Computed, not hand-written. If an edit makes the case rest on more
    // evidence than this, or on less, that is a design change and this test is
    // the thing that should say so.
    //
    //   the housekeeper   glyphs -> ledger -> scratch, hatch
    //   the hour          candle
    //   the motive        safe -> will
    //   the architecture  sheets -> register
    //   her own hand      glyphs -> token
    const mandatory = ([GLYPHS, ...CLUE_IDS] as Prerequisite[]).filter((id) => !isSolvable([id]));
    expect(mandatory.sort()).toEqual(
      [GLYPHS, 'candle', 'hatch', 'ledger', 'register', 'safe', 'scratch', 'sheets', 'token', 'will'].sort(),
    );
  });

  it('cannot be solved without the token, which is the only thing that names her', () => {
    // The scratched slot says a scene was erased. On its own it does not say
    // whose. Before the token was citable this was the hole in the case.
    expect(isSolvable(['token'])).toBe(false);
  });

  it('leaves seven clues optional, so two routes can reach the same conclusion', () => {
    const optional = ([GLYPHS, ...CLUE_IDS] as Prerequisite[]).filter((id) => isSolvable([id]));
    expect(optional).toHaveLength(7);
    // The motive is the proof that alternates are real: the disinheritance
    // reads either against the valuation or against the two tickets.
    expect(optional).toContain('valuation');
    expect(optional).toContain('tickets');
    expect(FINDINGS.some((f) => f.proofs.length > 1)).toBe(true);
  });
});

/* ------------------------------------------------------- the architecture */

describe('the house', () => {
  it('draws every sightline between places that exist', () => {
    for (const [a, b] of SIGHTLINES) {
      expect([...ACCUSABLE_LOCATIONS, 'augustes-room', 'theodoras-room', 'austras-room', 'landing', 'off-site']).toContain(a);
      expect([...ACCUSABLE_LOCATIONS, 'augustes-room', 'theodoras-room', 'austras-room', 'landing', 'off-site']).toContain(b);
      expect(a).not.toBe(b);
    }
  });

  it('puts the terrace over the conservatory, which is the whole of Rauch’s problem', () => {
    expect(canObserve('terrace', 'conservatory')).toBe(true);
    expect(TRUTH.auguste[HOUR_OF_DEATH]).toBe('conservatory');
  });

  it('does not connect the bonded cellar to anywhere', () => {
    for (const where of ACCUSABLE_LOCATIONS) {
      if (where === 'cellar') continue;
      expect(canObserve('cellar', where)).toBe(false);
    }
  });
});

/* ------------------------------------------------------- the Ocampo hour */

describe('the Ocampo case', () => {
  const about = FINDINGS.filter((f) => f.about === 'ocampo');

  it('offers at least six findings to build with', () => {
    expect(about.length).toBeGreaterThanOrEqual(6);
  });

  it('makes every one of them true and citable, so the player is never wrong about a fact', () => {
    const have = reachableClues();
    for (const f of about) {
      expect(f.proofs.some((set) => set.every((c) => have.has(c)))).toBe(true);
    }
    // The facts themselves check out against the truth table.
    expect(TRUTH.ocampo['9:40']).toBe('study');
    expect(TRUTH.ocampo['10:20']).toBe('cellar');
    expect(TRUTH.ocampo['11:40']).toBe('cellar');
    expect(liesOf('ocampo')).toHaveLength(4);
  });

  it('collapses on one clue, and that clue clears him', () => {
    expect(CLUES.hatch.exonerates).toBe('ocampo');
    expect(TRUTH.ocampo[HOUR_OF_DEATH]).not.toBe(SOLUTION.where);
  });

  it('is load-bearing rather than a detour — his leak is what validates the ledger', () => {
    const stylus = LEAKS.find((l) => l.id === 'stylus');
    expect(stylus).toBeDefined();
    expect(ROOM_NARRATOR[stylus!.foundIn]).toBe('ocampo');
    expect(stylus!.from).toBe('corridor');
    // And the ledger is a chokepoint, so that validation cannot be skipped.
    expect(isSolvable(['ledger'])).toBe(false);
  });
});

/* ------------------------------------------------------- claims and lies */

describe('the testimony', () => {
  it('has everybody lying — that is the premise', () => {
    for (const who of SUSPECTS) {
      const lies = liesOf(who).length;
      const gaps = omissionsOf(who).length;
      expect(lies + gaps).toBeGreaterThan(0);
    }
  });

  it('has Austra omit rather than lie, exactly once', () => {
    expect(liesOf('austra')).toHaveLength(0);
    expect(omissionsOf('austra')).toEqual([HOUR_OF_DEATH]);
  });

  it('has Theodora lie about the three slots that matter', () => {
    expect(liesOf('theodora')).toEqual(['10:20', '11:00', '11:40']);
  });

  it('has Rauch lie about five, because he keeps putting himself on the terrace', () => {
    // He really was up there at 9:00 — and then claims the drawing room for it,
    // because admitting the terrace early is admitting he knows the way up.
    expect(liesOf('rauch')).toEqual(['9:00', '9:40', '10:20', '11:00', '11:40']);
  });

  it('has Theodora and Rauch agree about 10:20, which is false for both', () => {
    // Agreement is not corroboration. This is the trap that should burn the
    // player early and cheaply.
    expect(TRUTH.theodora['10:20']).not.toBe('drawing-room');
    expect(TRUTH.rauch['10:20']).not.toBe('drawing-room');
  });

  it('leaves the three real suspects each alone at the hour of death', () => {
    const alone = unwitnessedIn(HOUR_OF_DEATH);
    for (const who of ['theodora', 'rauch', 'ocampo'] as const) {
      expect(alone).toContain(who);
    }
  });

  it('leaves Austra alone too, and nobody ever thinks of her', () => {
    // Not a flaw. The housekeeper is unaccounted for at 11:40 and no account,
    // and no player, considers it. That is the whole point of her.
    expect(unwitnessedIn(HOUR_OF_DEATH)).toContain('austra');
  });
});
