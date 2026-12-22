/**
 * The mystery, checked as a machine.
 *
 * Three things these tests exist to prove, because play-testing finds none of
 * them reliably:
 *
 *   1. The case can be closed. Every finding the accusation demands is
 *      reachable from an empty hand.
 *   2. The chokepoints are chokepoints. Removing any one of a named few makes
 *      the case unclosable — so the player cannot stumble past the spine of it.
 *   3. The Ocampo case builds honestly and then fails. Every finding about him
 *      is true and citable; the error is in the inference, never in a fact.
 */

import { describe, expect, it } from 'vitest';
import {
  ATTEMPTS,
  CLAIMS,
  CLUES,
  CLUE_IDS,
  FINDINGS,
  GLYPHS,
  HOUR_OF_DEATH,
  HOUR_OF_SIGNING,
  LEAKS,
  PLANT,
  ROOM_NARRATOR,
  SLOTS,
  SOLUTION,
  SOLUTION_REQUIRES,
  SUSPECTS,
  TRUTH,
  VICTIM,
  availableFindings,
  canObserve,
  isSolvable,
  liesOf,
  omissionsOf,
  reachableClues,
  succeededAttempt,
  unwitnessedIn,
  type Prerequisite,
} from './mystery';

/* ------------------------------------------------------------ solvability */

describe('the case', () => {
  it('can be closed from an empty hand', () => {
    expect(isSolvable()).toBe(true);
  });

  it('reaches every clue, so nothing in the house is unreachable', () => {
    const have = reachableClues();
    for (const id of CLUE_IDS) expect(have.has(id), `${id} is unreachable`).toBe(true);
  });

  it('can prove every finding the accusation demands', () => {
    const ids = new Set(availableFindings(reachableClues()).map((f) => f.id));
    for (const need of SOLUTION_REQUIRES) {
      expect(ids.has(need), `${need} cannot be proven`).toBe(true);
    }
  });

  it('names a solution the truth table agrees with', () => {
    expect(TRUTH[SOLUTION.who][SOLUTION.when]).toBe(SOLUTION.where);
    expect(TRUTH[VICTIM][HOUR_OF_DEATH]).toBe(SOLUTION.where);
    expect(SOLUTION.when).toBe(HOUR_OF_DEATH);
  });

  it('kills him before he can sign', () => {
    expect(SLOTS.indexOf(HOUR_OF_DEATH)).toBeLessThan(SLOTS.indexOf(HOUR_OF_SIGNING));
  });

  it('refers every finding to a clue that exists', () => {
    for (const f of FINDINGS) {
      for (const set of f.proofs) {
        for (const c of set) expect(CLUE_IDS, `${f.id} cites ${c}`).toContain(c);
      }
    }
  });
});

/* -------------------------------------------------------------- attempts */

describe('the attempts', () => {
  it('is one per suspect, and everybody tried', () => {
    expect(ATTEMPTS).toHaveLength(SUSPECTS.length);
    expect([...ATTEMPTS.map((a) => a.who)].sort()).toEqual([...SUSPECTS].sort());
  });

  it('has exactly one that worked', () => {
    expect(ATTEMPTS.filter((a) => a.succeeded)).toHaveLength(1);
    expect(succeededAttempt().who).toBe(SOLUTION.who);
  });

  it('gives the six failures a reason they failed, and the success none', () => {
    for (const a of ATTEMPTS) {
      if (a.succeeded) expect(a.failed).toBe('');
      else expect(a.failed.length, `${a.who} fails for no stated reason`).toBeGreaterThan(20);
    }
  });

  it('puts each attempt where the truth table puts that person', () => {
    for (const a of ATTEMPTS) expect(TRUTH[a.who][a.slot]).toBe(a.where);
  });

  it('can prove every one of them', () => {
    const ids = new Set(availableFindings(reachableClues()).map((f) => f.id));
    for (const a of ATTEMPTS) {
      expect(ids.has(a.finding), `${a.who}'s attempt cannot be proven`).toBe(true);
    }
  });

  it('demands all six failures be set aside before the accusation stands', () => {
    for (const a of ATTEMPTS) {
      if (!a.succeeded) expect(SOLUTION_REQUIRES).toContain(a.finding);
    }
  });
});

/* ------------------------------------------------------------ chokepoints */

describe('the chokepoints', () => {
  const must: Prerequisite[] = [GLYPHS, 'candle', 'logbook', 'cord', 'hitch', 'sheet-two', 'water'];

  for (const id of must) {
    it(`cannot be solved without ${id}`, () => {
      expect(isSolvable([id])).toBe(false);
    });
  }

  it('gates the logbook behind the chart marks, so Act IV needs Act III', () => {
    expect(CLUES.logbook.requires).toContain(GLYPHS);
    expect(CLUES.survey.requires).toContain(GLYPHS);
    expect(CLUES.hatch.requires).toContain(GLYPHS);
  });

  it('gates the hitch behind the cord, because the knot is read off the coil', () => {
    expect(CLUES.hitch.requires).toContain('cord');
  });

  it('leaves some clues optional, so more than one route reaches a conclusion', () => {
    const optional = ([GLYPHS, ...CLUE_IDS] as Prerequisite[]).filter((id) => isSolvable([id]));
    expect(optional.length).toBeGreaterThan(0);
    expect(optional.length).toBeLessThan(CLUE_IDS.length);
  });
});

/* ------------------------------------------------------- the Ocampo trap */

describe('the case against Ocampo', () => {
  const about = FINDINGS.filter((f) => f.about === 'ocampo');

  it('exists, and is made of more than one finding', () => {
    expect(about.length).toBeGreaterThan(0);
  });

  it('is true and citable, so the player is never wrong about a fact', () => {
    const have = reachableClues();
    for (const f of about) {
      expect(f.proofs.some((set) => set.every((c) => have.has(c))), `${f.id}`).toBe(true);
    }
    expect(TRUTH.ocampo['23:20']).toBe('service-stair');
    expect(liesOf('ocampo')).toEqual(['23:20']);
  });

  it('puts him on the stair and not in the room, which is the whole of the error', () => {
    expect(TRUTH.ocampo[HOUR_OF_DEATH]).not.toBe(SOLUTION.where);
    expect(SOLUTION.who).not.toBe('ocampo');
  });

  it('gives the stair a sightline to the room, so suspecting him is reasonable', () => {
    expect(canObserve('service-stair', 'conservatory')).toBe(true);
  });
});

/* ------------------------------------------------------- claims and lies */

describe('the accounts', () => {
  it('has every suspect lie, or strike a slot out, but not both', () => {
    for (const who of SUSPECTS) {
      const lies = liesOf(who).length;
      const gaps = omissionsOf(who).length;
      expect(lies + gaps, `${who} accounts for the evening without a flaw`).toBeGreaterThan(0);
      expect(Math.min(lies, gaps), `${who} both lies and strikes out`).toBe(0);
    }
  });

  it('has exactly one person strike a slot out', () => {
    const strikers = SUSPECTS.filter((w) => omissionsOf(w).length > 0);
    expect(strikers).toEqual(['moreau']);
  });

  it('has the killer lie about the hour of death and nothing else', () => {
    expect(liesOf(SOLUTION.who)).toEqual([HOUR_OF_DEATH]);
    expect(CLAIMS[SOLUTION.who][HOUR_OF_DEATH]).toBe('terrace');
  });

  it('leaves the killer alone with him at that hour', () => {
    expect(unwitnessedIn(HOUR_OF_DEATH)).toContain(SOLUTION.who);
  });

  it('puts the terrace over the conservatory, which is the killer’s whole problem', () => {
    expect(canObserve('terrace', 'conservatory')).toBe(true);
  });
});

/* ----------------------------------------------------------------- leaks */

describe('the leaks', () => {
  it('only claims things the house permits', () => {
    for (const leak of LEAKS) {
      const narrator = ROOM_NARRATOR[leak.foundIn];
      const other = ROOM_NARRATOR[leak.from];
      if (!narrator || !other) continue;
      const a = TRUTH[narrator][leak.slot];
      const b = TRUTH[other][leak.slot];
      expect(canObserve(a, b), `${leak.id}: ${narrator} could not have seen ${other}`).toBe(true);
    }
  });

  it('is never found in the room it comes from', () => {
    for (const leak of LEAKS) expect(leak.from).not.toBe(leak.foundIn);
  });

  it('has exactly one planted object, and it proves nothing', () => {
    expect(PLANT.narratorMentions).toBe(true);
    expect(LEAKS.every((l) => !l.narratorMentions)).toBe(true);
    expect(PLANT.proves.startsWith('Nothing')).toBe(true);
  });
});
