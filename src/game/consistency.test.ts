/**
 * Does the game agree with itself?
 *
 * The other suites prove the mystery is *solvable* and the rooms are *built*.
 * This one asks a different question: does every piece of writing agree with
 * every other piece, and with the data underneath both?
 *
 * It exists because a story that has been rewritten four times leaves debris
 * that no solvability proof can see. All of these were live in the shipped
 * game and every one of them reads perfectly well on its own:
 *
 *   - nineteen glasses on the table in a house the tide had cut off, left
 *     over from a soirée that no longer happens;
 *   - an object called "the lone champagne flute" whose clue text describes a
 *     decanter on a tray;
 *   - an object called "the valuation letter, unopened" whose clue text
 *     describes a schedule stitched into the back of a deed;
 *   - two rooms whose header named the wrong narrator;
 *   - a room full of statues in a game that had none left.
 *
 * Nothing here checks prose quality. Every check is a fact that is stated in
 * two places and has to match.
 */

import { describe, expect, it } from 'vitest';
import {
  ATTEMPTS,
  CLUES,
  CLUE_IDS,
  FINDINGS,
  HOUR_OF_DEATH,
  OMITTED,
  ROOMS,
  ROOM_NARRATOR,
  SLOTS,
  SOLUTION,
  SUSPECTS,
  TRUTH,
  VICTIM,
  succeededAttempt,
} from './mystery';
import { OBJECT_NAMES, ROOM_CHROME, SIGHTINGS, objectsIn } from './discovery';
import { CASE_NOTES, PEOPLE } from './people';
import { CARDS } from './cards';

describe('the rooms say whose account they are', () => {
  it('names the narrator the data says tells it', () => {
    for (const room of ROOMS) {
      const narrator = ROOM_NARRATOR[room];
      const place = ROOM_CHROME[room].place;
      if (!narrator) continue;
      const surname = CASE_NOTES[narrator].name.split(' ').pop()!;
      const first = CASE_NOTES[narrator].name.split(' ')[0]!;
      expect(
        place.includes(surname) || place.includes(first),
        `${room} is ${narrator}'s account but its header reads "${place}"`,
      ).toBe(true);
    }
  });

  it('does not claim a narrator for the one room nobody tells', () => {
    const open = ROOMS.filter((r) => ROOM_NARRATOR[r] === null);
    for (const room of open) {
      const named = PEOPLE.filter((who) => ROOM_CHROME[room].place.includes(CASE_NOTES[who].name));
      expect(named, `${room} has no narrator but its header names ${named}`).toEqual([]);
    }
  });
});

describe('the house has no statues in it', () => {
  it('never says statue, sculpture or plinth anywhere the player can read', () => {
    const banned = /\bstatue|sculpt|plinth\b/i;
    for (const room of ROOMS) {
      expect(banned.test(ROOM_CHROME[room].arrival), `${room} arrival`).toBe(false);
      for (const id of objectsIn(room)) {
        expect(banned.test(OBJECT_NAMES[id][room]), `${room}.${id}`).toBe(false);
      }
    }
    for (const id of CLUE_IDS) {
      expect(banned.test(SIGHTINGS[id].look), `${id}.look`).toBe(false);
      expect(banned.test(SIGHTINGS[id].take), `${id}.take`).toBe(false);
    }
  });
});

describe('the house is the size the story says', () => {
  /**
   * Seven people came to dinner and Auguste made eight. The causeway floods
   * at ten and the telephone dies with it, so there is no larger party and
   * there are no other guests — any count bigger than eight in the Long Room
   * is debris from the version of this story that had a soirée in it.
   */
  it('never counts more people at dinner than there were', () => {
    const tooMany = /\bnineteen\b|\btwenty\b|\bguests\b/i;
    for (const room of ROOMS) {
      expect(tooMany.test(ROOM_CHROME[room].arrival), `${room} arrival`).toBe(false);
      for (const id of objectsIn(room)) {
        expect(tooMany.test(OBJECT_NAMES[id][room]), `${room}.${id}`).toBe(false);
      }
    }
  });

  it('has one suspect per card and one card per suspect', () => {
    expect([...CARDS.map((c) => c.who)].sort()).toEqual([...SUSPECTS].sort());
  });

  it('agrees on how old everybody is', () => {
    for (const card of CARDS) {
      expect(card.age, `${card.who}: card says ${card.age}`).toBe(CASE_NOTES[card.who].age);
    }
  });

  it('agrees on every name', () => {
    for (const card of CARDS) {
      expect(card.name, card.who).toBe(CASE_NOTES[card.who].name);
    }
  });
});

describe('an object is what its clue says it is', () => {
  /**
   * The name of the object and the first line of the clue on it are read one
   * after the other, in the same card, by the same person. They have to be
   * describing the same thing — and twice they were not, because the clue was
   * rewritten and the name was not.
   */
  /**
   * Clues whose name and sighting agree without sharing a word.
   *
   * The check below is a proxy: two pieces of writing about the same object
   * almost always have a noun in common, and when they do not it is usually
   * because one of them was rewritten and the other was not. But not always —
   * a sighting that *defines* the object's name shares nothing with it and is
   * perfectly good writing. Those are listed here with the reason, so the
   * exception is visible rather than the rule being quietly loosened.
   */
  const AGREE_ANYWAY: Readonly<Record<string, string>> = {
    logbook: '"the ledger" is defined by "a long book, ruled in columns" — the same thing, said twice',
  };

  it('shares at least one real word between the name and the sighting', () => {
    const dull = new Set([
      'the','a','an','of','on','in','at','and','or','to','is','it','its','that','this','with',
      'for','from','by','one','two','its','has','was','been','which','what','not','no','his',
      'her','their','there','here','out','up','down','over','under','into','onto','still','all',
    ]);
    const words = (s: string) =>
      new Set(
        s.toLowerCase().replace(/[^a-z\s-]/g, ' ').split(/\s+/)
          .map((w) => w.replace(/s$/, ''))
          .filter((w) => w.length > 2 && !dull.has(w)),
      );

    // Collected rather than asserted one at a time: this is an audit, and an
    // audit that stops at the first finding takes as many runs as there are
    // findings.
    const adrift: string[] = [];
    for (const id of CLUE_IDS) {
      if (AGREE_ANYWAY[id]) continue;
      const clue = CLUES[id];
      const object = SIGHTINGS[id].on;
      const name = OBJECT_NAMES[object][clue.room];
      const shared = [...words(name)].filter((w) => words(SIGHTINGS[id].look).has(w));
      if (shared.length === 0) {
        adrift.push(
          `\n  ${clue.room}.${object} is "${name}"\n    but ${id} reads "${SIGHTINGS[id].look.slice(0, 80)}..."`,
        );
      }
    }
    expect(adrift, `object names and their clue text have drifted apart:${adrift.join('')}`).toEqual(
      [],
    );
  });

  it('never hangs a clue on the object its own room leaves out', () => {
    for (const id of CLUE_IDS) {
      expect(SIGHTINGS[id].on, id).not.toBe(OMITTED[CLUES[id].room]);
    }
  });
});

describe('the attempts and the solution agree', () => {
  it('has exactly one that worked, and it is the solution', () => {
    const worked = ATTEMPTS.filter((a) => a.succeeded);
    expect(worked.length).toBe(1);
    expect(succeededAttempt().who).toBe(SOLUTION.who);
    expect(succeededAttempt().where).toBe(SOLUTION.where);
    expect(succeededAttempt().slot).toBe(SOLUTION.when);
  });

  it('kills him at the hour the rest of the game calls the hour of death', () => {
    expect(SOLUTION.when).toBe(HOUR_OF_DEATH);
    expect(succeededAttempt().slot).toBe(HOUR_OF_DEATH);
  });

  it('puts every attempt where its person actually was at that hour', () => {
    for (const attempt of ATTEMPTS) {
      const slot = attempt.slot;
      if (!SLOTS.includes(slot)) continue;
      expect(
        TRUTH[attempt.who][slot],
        `${attempt.who} attempts in the ${attempt.where} at ${slot} but was in the ${TRUTH[attempt.who][slot]}`,
      ).toBe(attempt.where);
    }
  });

  it('gives the six that failed a reason, and the one that worked none', () => {
    for (const attempt of ATTEMPTS) {
      if (attempt.succeeded) expect(attempt.failed, attempt.who).toBe('');
      else expect(attempt.failed.length, attempt.who).toBeGreaterThan(10);
    }
  });

  it('puts the victim where he was killed, at the hour he was killed', () => {
    expect(TRUTH[VICTIM][HOUR_OF_DEATH]).toBe(SOLUTION.where);
  });
});

describe('the ending tells this story', () => {
  /**
   * The ending is the one screen nobody reaches by accident. It is reached
   * after an accusation, which is reached after the whole case — so a
   * playthrough that stops short of it never sees it, and a rewrite that
   * forgets it leaves the payoff of the game describing a different crime.
   *
   * That is exactly what happened. For four story versions the correct ending
   * congratulated the player and then told them, in six paragraphs, that
   * Théodora did it with a safe and a gold token.
   *
   * So: the prose that states the solution has to name the person who did it,
   * the place, and the hour, and must not name the people who did not.
   */
  it('names the killer, the place and the hour, and no other culprit', async () => {
    const source: string = await import('node:fs').then((fs) =>
      fs.readFileSync(new URL('../ui/Ending.tsx', import.meta.url), 'utf8'),
    );
    const killer = CASE_NOTES[SOLUTION.who];

    expect(source, 'the ending does not name the killer').toContain(killer.name);
    expect(source, 'the ending does not say where').toContain(SOLUTION.where);
    // Either the hour itself or the constant that holds it. Referring to
    // HOUR_OF_DEATH is better than writing 23:40 into prose, so the check
    // must not push the file the wrong way to satisfy itself.
    expect(
      source.includes(SOLUTION.when) || source.includes('HOUR_OF_DEATH'),
      'the ending does not say when',
    ).toBe(true);

    // Nobody else may be described as having done it. Named in passing is
    // fine — six of them tried — so this looks for the claim, not the name.
    for (const who of SUSPECTS) {
      if (who === SOLUTION.who) continue;
      const name = CASE_NOTES[who].name;
      const didIt = new RegExp(`${name}[^.]{0,80}\\b(killed|murdered|did it|was the one)`, 'i');
      expect(didIt.test(source), `the ending says ${name} did it`).toBe(false);
    }
  });

  it('does not still be called by the old name', async () => {
    const source: string = await import('node:fs').then((fs) =>
      fs.readFileSync(new URL('../ui/Ending.tsx', import.meta.url), 'utf8'),
    );
    expect(source).not.toMatch(/The Unobserved Hour/);
  });
});

describe('every finding can be reached', () => {
  it('asks for clues that exist', () => {
    for (const finding of FINDINGS) {
      for (const set of finding.proofs) {
        for (const clue of set) {
          expect(CLUE_IDS.includes(clue), `${finding.id} wants ${clue}`).toBe(true);
        }
      }
    }
  });
});
