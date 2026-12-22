/**
 * The three states.
 *
 * The one that matters is `thin`: a player who has cited true things and not
 * enough of them must be told so, and must not be told what is missing. If
 * `thin` ever collapses into `unfounded`, the game starts punishing people for
 * being right too early, which is the single worst thing a deduction game can do.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { FINDINGS, GLYPHS, SOLUTION_REQUIRES, reachableClues, type ClueId } from './mystery';
import { findingById, judge, relevantClues, shortestProof } from './citation';
import { canAccuse, heldClues, missingForAccusation, provenIds, useGame } from './store';

const everything = (): Set<ClueId> => new Set([...reachableClues()].filter((c) => c !== 'glyphs') as ClueId[]);

describe('judgement', () => {
  it('proves a finding from any one of its sufficient sets', () => {
    for (const finding of FINDINGS) {
      for (const set of finding.proofs) {
        const j = judge(finding.id, set, everything());
        expect(j.verdict, `${finding.id} by [${set.join(', ')}]`).toBe('proven');
        expect(j.nib).toBe('flourish');
      }
    }
  });

  it('calls a true-but-incomplete citation thin, never wrong', () => {
    // Every proper non-empty subset of a proof set, for every finding that has
    // one. This is the state the player will be in most often.
    let checked = 0;
    for (const finding of FINDINGS) {
      for (const set of finding.proofs) {
        if (set.length < 2) continue;
        for (const clue of set) {
          const j = judge(finding.id, [clue], everything());
          // One clue of a two-clue set is thin unless it alone satisfies some
          // *other* proof set for the same finding, which is still correct.
          if (j.verdict === 'proven') continue;
          expect(j.verdict, `${finding.id} by [${clue}]`).toBe('thin');
          expect(j.nib).toBe('grey');
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(5);
  });

  it('never names what is missing', () => {
    const j = judge('time-of-death', ['candle'], everything());
    expect(j.verdict).toBe('thin');
    expect(j.margin.toLowerCase()).not.toContain('logbook');
  });

  it('blots a citation that brings in something unrelated', () => {
    const j = judge('time-of-death', ['candle', 'logbook', 'knife'], everything());
    expect(j.verdict).toBe('unfounded');
    expect(j.nib).toBe('blot');
  });

  it('does not blot a complete citation merely for being thorough', () => {
    // 'true-crime' is proven by the claim file and the survey. Citing the
    // certificates as well is over-citation, and they are relevant to this
    // finding by its other route, so it holds.
    const j = judge('true-crime', ['claim-file', 'survey', 'certificates'], everything());
    expect(j.verdict).toBe('proven');
  });

  it('refuses a citation of evidence the player does not hold', () => {
    const j = judge('time-of-death', ['candle', 'logbook'], new Set(['candle'] as ClueId[]));
    expect(j.verdict).toBe('unfounded');
  });

  it('treats an empty citation as a feeling', () => {
    const j = judge('true-crime', [], everything());
    expect(j.verdict).toBe('thin');
    expect(j.margin).toContain('feeling');
  });

  it('reads the same way for the same mistake twice', () => {
    const a = judge('true-crime', ['claim-file'], everything());
    const b = judge('true-crime', ['claim-file'], everything());
    expect(a.margin).toBe(b.margin);
  });

  it('knows which clues are relevant to a finding at all', () => {
    const crime = findingById('true-crime')!;
    expect([...relevantClues(crime)].sort()).toEqual(['certificates', 'claim-file', 'survey']);
  });

  it('picks the shortest honest proof for the case file', () => {
    const crime = findingById('true-crime')!;
    expect(shortestProof(crime, everything())).toHaveLength(2);
    expect(shortestProof(crime, new Set([] as ClueId[]))).toBeNull();
  });
});

/* ------------------------------------------------------------- the store */

describe('the diary', () => {
  beforeEach(() => {
    useGame.getState().abandon();
  });

  it('starts in the Long Room, holding nothing', () => {
    const s = useGame.getState();
    expect(s.room).toBe('soiree');
    expect(s.held).toHaveLength(0);
    expect(s.diary).toHaveLength(0);
  });

  it('refuses a clue whose gate is not open', () => {
    useGame.getState().take('logbook'); // needs the chart marks
    expect(useGame.getState().held).toHaveLength(0);

    useGame.getState().take('glyphs');
    useGame.getState().take('logbook');
    expect(heldClues(useGame.getState())).toContain('logbook');
  });

  it('refuses a clue whose prerequisite clue is not held', () => {
    useGame.getState().take('schedule'); // needs the deed it is stitched into
    expect(useGame.getState().held).toHaveLength(0);
    useGame.getState().take('deed');
    useGame.getState().take('schedule');
    expect(heldClues(useGame.getState())).toContain('schedule');
  });

  it('writes every citation down, including the ones that fail', () => {
    useGame.getState().take('candle');
    useGame.getState().cite('time-of-death', ['candle']);
    useGame.getState().cite('time-of-death', ['candle']);
    expect(useGame.getState().diary).toHaveLength(2);
    expect(provenIds(useGame.getState()).size).toBe(0);
  });

  it('does not let a worse citation undo a proven finding', () => {
    const g = useGame.getState();
    g.take('glyphs');
    g.take('candle');
    g.take('logbook');
    expect(g.cite('time-of-death', ['candle', 'logbook']).verdict).toBe('proven');
    const before = useGame.getState().diary.length;
    g.cite('time-of-death', ['candle']);
    expect(useGame.getState().diary).toHaveLength(before);
    expect(provenIds(useGame.getState())).toContain('time-of-death');
  });

  it('will not let the case be presented until it stands up', () => {
    expect(canAccuse(useGame.getState())).toBe(false);
    expect(missingForAccusation(useGame.getState())).toEqual([...SOLUTION_REQUIRES]);
  });

  it('opens the accusation once every required finding is proven, and only then', () => {
    const g = useGame.getState();
    for (const clue of reachableClues()) g.take(clue);
    for (const id of SOLUTION_REQUIRES) {
      const finding = findingById(id)!;
      const proof = shortestProof(finding, heldClues(useGame.getState()))!;
      expect(g.cite(id, proof).verdict, id).toBe('proven');
    }
    expect(canAccuse(useGame.getState())).toBe(true);
    expect(missingForAccusation(useGame.getState())).toHaveLength(0);
  });

  it('marks the sentence right only when all four parts are', () => {
    const g = useGame.getState();
    const wrong = g.accuse({ who: 'ocampo', where: 'cellar', when: '23:40', provenBy: 'hatch' });
    expect(wrong.correct).toBe(false);
    expect(wrong.parts.when).toBe(true);
    expect(wrong.parts.who).toBe(false);

    const right = g.accuse({
      who: 'sunde',
      where: 'conservatory',
      when: '23:40',
      provenBy: 'hitch',
    });
    expect(right.correct).toBe(true);
  });

  it('remembers where it has been without remembering it twice', () => {
    const g = useGame.getState();
    // The house opens in order now, so this has to be earned before it can be
    // walked: the hall and the desert are acts two and three.
    g.take(GLYPHS);
    g.take('candle');
    g.take('sheet-one');
    g.take('certificates');
    g.enter('hall');
    g.enter('hall');
    g.enter('desert');
    g.enter('hall');
    expect(useGame.getState().visited).toEqual(['soiree', 'hall', 'desert']);
    expect(useGame.getState().room).toBe('hall');
  });
});
