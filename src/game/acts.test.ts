/**
 * The house opens in order, and it opens all the way.
 *
 * The one failure mode worth a test: an act that can never close, because a
 * clue in its room needs something only a later room gives. That would lock
 * the player out of their own game, and no amount of play-testing finds it
 * reliably.
 */

import { describe, expect, it } from 'vitest';
import {
  ACT_ORDER,
  ACT_CLOSES_ON,
  CLUES,
  GLYPHS,
  ROOMS,
  actClosed,
  actOf,
  actsOpen,
  cluesIn,
  isOpen,
  outstandingIn,
  type Prerequisite,
} from './mystery';

/** Take everything this room will currently give, repeatedly, until it stops. */
function playRoom(room: string, held: Prerequisite[]): void {
  for (;;) {
    const owed = outstandingIn(room as never, held);
    if (owed.length === 0) return;
    held.push(...owed);
  }
}

describe('the sequence', () => {
  it('is every room, once', () => {
    expect([...ACT_ORDER].sort()).toEqual([...ROOMS].sort());
    expect(new Set(ACT_ORDER).size).toBe(ACT_ORDER.length);
  });

  it('opens only the first act to a player holding nothing', () => {
    expect(actsOpen([])).toBe(0);
    expect(isOpen(ACT_ORDER[0]!, [])).toBe(true);
    for (const room of ACT_ORDER.slice(1)) expect(isOpen(room, [])).toBe(false);
  });

  it('opens all the way when the acts are played in order', () => {
    const held: Prerequisite[] = [GLYPHS];
    ACT_ORDER.forEach((room, act) => {
      expect(isOpen(room, held), `act ${act + 1} (${room}) never opened`).toBe(true);
      playRoom(room, held);
      expect(actClosed(room, held), `act ${act + 1} (${room}) cannot close`).toBe(true);
    });
    expect(actsOpen(held)).toBe(ACT_ORDER.length - 1);
  });

  it('never opens a door more than one act ahead', () => {
    const held: Prerequisite[] = [GLYPHS];
    for (const room of ACT_ORDER) {
      const open = actsOpen(held);
      for (const other of ACT_ORDER) {
        expect(isOpen(other, held)).toBe(actOf(other) <= open);
      }
      playRoom(room, held);
    }
  });

  it('closes each act on something that act can actually give', () => {
    const held: Prerequisite[] = [GLYPHS];
    for (const room of ACT_ORDER) {
      playRoom(room, held);
      for (const need of ACT_CLOSES_ON[room]) {
        expect(held, `${room} closes on ${need}, which it cannot give`).toContain(need);
      }
    }
  });

  it('asks nothing of the last act, because there is no door after it', () => {
    expect(ACT_CLOSES_ON[ACT_ORDER[ACT_ORDER.length - 1]!]).toEqual([]);
  });

  it('agrees with the clue table about where clues are', () => {
    for (const room of ROOMS) {
      for (const id of cluesIn(room)) expect(CLUES[id].room).toBe(room);
    }
  });
});
