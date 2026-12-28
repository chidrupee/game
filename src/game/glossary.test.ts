/**
 * The glossary explains words, not the case.
 *
 * A gloss is read before the player has earned anything — it is attached to
 * the first appearance of a word, which may be in the arrival text of the
 * first room. So it has to be a dictionary entry and nothing more. "Scuttle:
 * to sink a ship on purpose" is a definition. "Scuttle: what was done to the
 * barges in 1962" is the answer to Act II printed on a tooltip.
 *
 * The other half of this is that a glossary nobody meets is dead weight, so
 * every term has to actually occur somewhere in the game's text.
 */

import { describe, expect, it } from 'vitest';
import { GLOSSARY, TERMS, define, gloss } from './glossary';
import { ROOM_CHROME, SIGHTINGS, GLYPH_LESSON, OBJECT_NAMES, PLACE_NAMES } from './discovery';
import { CLUES, CLUE_IDS, ATTEMPTS, FINDINGS, OBJECTS, ROOMS } from './mystery';
import { CASE_NOTES, PEOPLE } from './people';
import { CARDS, CARD_CLOSE, PROLOGUE_BEATS } from './cards';

/**
 * Every word of prose the player can read, in one bucket.
 *
 * Wider than it first looks it needs to be, and deliberately so. The first
 * pass only gathered room text and clue text, and it reported seven terms as
 * unused that the player meets constantly — "causeway" is in the prologue's
 * opening line, "ebb" and "bitts" are the names of objects on the Hundred
 * Mile Table, and "fathom" is the name of the game. A corpus that misses
 * where a word actually lives will quietly delete the gloss for it.
 */
const CORPUS: string = [
  'Nine Fathoms',
  ...Object.values(ROOM_CHROME).flatMap((c) => [c.arrival, c.costume, c.title, c.place]),
  ...Object.values(PLACE_NAMES),
  ...OBJECTS.flatMap((o) => ROOMS.map((r) => OBJECT_NAMES[o][r])),
  ...CLUE_IDS.flatMap((id) => [SIGHTINGS[id].look, SIGHTINGS[id].take, CLUES[id].establishes, CLUES[id].name]),
  GLYPH_LESSON.look,
  GLYPH_LESSON.take,
  ...ATTEMPTS.flatMap((a) => [a.method, a.failed, a.finding]),
  ...FINDINGS.flatMap((f) => [f.question, f.text]),
  ...PROLOGUE_BEATS,
  CARD_CLOSE,
  ...CARDS.flatMap((c) => [c.trade, c.from, c.why, c.title]),
  ...PEOPLE.flatMap((who) => [
    CASE_NOTES[who].first,
    CASE_NOTES[who].tell,
    CASE_NOTES[who].wants,
    CASE_NOTES[who].wantsUntil,
    ...CASE_NOTES[who].notes.map((n) => n.text),
  ]),
].join('\n').toLowerCase();

describe('the glossary', () => {
  it('defines no term twice', () => {
    const seen = TERMS.map((t) => t.match);
    expect(new Set(seen).size, `duplicate: ${seen.filter((m, i) => seen.indexOf(m) !== i)}`).toBe(
      seen.length,
    );
  });

  it('offers the longest match first, so "rolling hitch" beats "hitch"', () => {
    const lengths = TERMS.map((t) => t.match.length);
    expect([...lengths].sort((a, b) => b - a)).toEqual(lengths);
    const runs = gloss('He tied it off with a rolling hitch.');
    expect(runs.find((r) => r.term)?.text.toLowerCase()).toBe('rolling hitch');
  });

  it('glosses a term once per passage, not every time it appears', () => {
    const runs = gloss('A barge is a barge, and three barges are three barges.');
    expect(runs.filter((r) => r.term).length).toBe(1);
  });

  it('leaves text without sea words completely alone', () => {
    const plain = 'She has spent thirty years deciding whether that makes a difference.';
    const runs = gloss(plain);
    expect(runs.map((r) => r.text).join('')).toBe(plain);
    expect(runs.some((r) => r.term)).toBe(false);
  });

  it('never loses or reorders a character of the passage', () => {
    for (const source of [
      ROOM_CHROME.desert.arrival,
      SIGHTINGS.hatch.take,
      SIGHTINGS.hitch.take,
      GLYPH_LESSON.take,
    ]) {
      expect(gloss(source).map((r) => r.text).join('')).toBe(source);
    }
  });

  it('defines every word it claims to, however it is written', () => {
    for (const { match, term } of TERMS) {
      expect(define(match)?.word, match).toBe(term.word);
      expect(define(match.toUpperCase())?.word, match).toBe(term.word);
    }
  });

  it('explains the word and never the case', () => {
    // Names, dates and the shape of the solution. None of this belongs in a
    // definition the player can read in the first room.
    const CASE_DETAIL =
      /auguste|veyle|th[ée]odora|rauch|ocampo|austra|maren|moreau|sunde|halvard|1962|nine men|ninth|midnight|23:|killer|murder/i;
    for (const term of GLOSSARY) {
      expect(CASE_DETAIL.test(term.means), `${term.word}: ${term.means}`).toBe(false);
      // A definition, not an essay. Past about three lines nobody reads a
      // tooltip, and a long one is usually one that has started explaining
      // the plot.
      expect(term.means.length, term.word).toBeLessThan(320);
    }
  });

  it('only defines words the game actually uses', () => {
    const unused = GLOSSARY.filter(
      (t) => ![t.word, ...(t.also ?? [])].some((m) => CORPUS.includes(m)),
    ).map((t) => t.word);
    expect(unused, `defined but never written: ${unused.join(', ')}`).toEqual([]);
  });
});
