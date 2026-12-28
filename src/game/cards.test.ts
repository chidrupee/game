/**
 * The seven cards.
 *
 * Two things matter about the prologue's cast list, and both of them are the
 * kind of thing that rots silently as the story is edited.
 *
 * The first is that the cards and the suspects are the same seven people. A
 * card for somebody who is no longer in the game, or a suspect with no card,
 * means the player is either introduced to a ghost or meets somebody in Act II
 * they were never dealt.
 *
 * The second is that **a card cannot spoil the case.** It is read before the
 * player has looked at anything, so it carries the premise — who these people
 * are and the public facts of 1962 — and never the solution. This is the same
 * discipline `content.test.ts` enforces on the case notes, except that a card
 * has no gating to fall back on: it is shown to everybody, always, first.
 */

import { describe, expect, it } from 'vitest';
import { SUSPECTS } from './mystery';
import { CARDS, CARD_BACK, CARD_CLOSE, cardFor } from './cards';

describe('the seven cards', () => {
  it('deals every suspect exactly once', () => {
    expect([...CARDS.map((c) => c.who)].sort()).toEqual([...SUSPECTS].sort());
  });

  it('finds a card for everybody who has one', () => {
    for (const who of SUSPECTS) expect(cardFor(who), who).toBeDefined();
  });

  it('names a file for every card, and a back to turn it from', () => {
    for (const card of CARDS) expect(card.file).toMatch(/\.(png|jpg|webp)$/);
    expect(CARD_BACK).toMatch(/\.(png|jpg|webp)$/);
    expect(new Set(CARDS.map((c) => c.file)).size).toBe(CARDS.length);
  });

  it('gives every card a trade short enough to stand alone', () => {
    for (const card of CARDS) {
      expect(card.trade.length, card.who).toBeLessThan(26);
      // The trade is a job. A role gives the plot away: "Bosun" is a card,
      // "The survivor" is the answer to Act V.
      expect(card.trade.toLowerCase(), card.who).not.toMatch(/^the /);
    }
  });

  it('tells the player nothing they have not earned', () => {
    /**
     * Words that belong to the case rather than to the premise.
     *
     * The public story of 1962 is that three barges were lost and nine men
     * drowned, and a card may say so — that is what everybody at that dinner
     * already knows. What a card may not do is say they were *scuttled*, name
     * the hour, name a method, or say that anybody tried anything.
     *
     * "confession" and not "confess": Moreau is in the house because Auguste
     * asked for a confessor, which is the premise. That the deed is not a
     * confession is the case.
     */
    const SPOILERS =
      /scuttl|seacock|opened from inside|dogged|ninth man|murder|killed|strangl|poison|chalk|hitch|knot|snuff|unsigned|confession|waiver|release|schedule|basin|glass roof|pane|23:|midnight|the one who|did it/i;

    for (const card of CARDS) {
      for (const [field, text] of Object.entries({
        trade: card.trade,
        from: card.from,
        why: card.why,
      })) {
        expect(SPOILERS.test(text), `${card.who}.${field}: ${text}`).toBe(false);
      }
    }
  });

  it('closes on a line that says the shape of the game without solving it', () => {
    expect(CARD_CLOSE).toMatch(/seven/i);
    expect(CARD_CLOSE).not.toMatch(/sunde|halvard|drown|basin/i);
  });
});
