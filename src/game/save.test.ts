/**
 * A save is untrusted input.
 *
 * It lives in the player's own browser, it survives every rename this game has
 * been through, and it can be edited by hand. `SAVE_VERSION` catches a save of
 * a *different shape*; it does not catch a save of the right shape holding a
 * room that no longer exists.
 *
 * One of those took the whole game down. `room` was read straight into
 * `ROOM_CHROME[room]`, which was undefined, and the app threw on first render
 * — a white screen, on every reload, with no way back short of knowing to
 * clear site data. An end-to-end run found it by loading a save that named a
 * room from an older version of the house.
 */

import { describe, expect, it } from 'vitest';
import { ROOMS } from './mystery';
import { repairSave } from './store';

const WHOLE = {
  visited: ['soiree'] as const,
  room: 'soiree' as const,
  inHub: true,
  examined: [],
  held: [],
  marked: [],
  heard: [],
  diary: [],
  accusation: null,
  outcome: null,
  started: true,
  seenPrologue: true,
};

describe('loading a save', () => {
  it('keeps a good one exactly as it was', () => {
    const s = repairSave({ ...WHOLE, room: 'hall', inHub: false, held: ['candle'] });
    expect(s.room).toBe('hall');
    expect(s.inHub).toBe(false);
    expect(s.held).toEqual(['candle']);
  });

  it('refuses to stand the player in a room that does not exist', () => {
    const s = repairSave({ ...WHOLE, room: 'cellar', inHub: false });
    expect(ROOMS).toContain(s.room);
    // And puts them somewhere they can be: the hall.
    expect(s.inHub).toBe(true);
  });

  it('keeps what the player earned even when the room is bad', () => {
    const s = repairSave({ ...WHOLE, room: 'boathouse', held: ['candle', 'deed'], examined: ['a:b'] });
    expect(s.held).toEqual(['candle', 'deed']);
    expect(s.examined).toEqual(['a:b']);
  });

  it('drops rooms from the visited list that are no longer real', () => {
    const s = repairSave({ ...WHOLE, visited: ['soiree', 'scullery', 'hall'] });
    for (const room of s.visited ?? []) expect(ROOMS).toContain(room);
  });

  it('never leaves the visited list empty', () => {
    expect((repairSave({ ...WHOLE, visited: ['scullery'] }).visited ?? []).length).toBeGreaterThan(0);
  });

  it('survives a save that is empty, or not an object at all', () => {
    for (const junk of [null, undefined, {}, 0, 'nonsense', []]) {
      const s = repairSave(junk);
      expect(ROOMS, String(junk)).toContain(s.room);
      expect((s.visited ?? []).length, String(junk)).toBeGreaterThan(0);
    }
  });

  it('never trusts a room, even one that merely looks plausible', () => {
    for (const room of ['conservatory', 'terrace', 'boathouse', 'gallery', '', '__proto__']) {
      expect(ROOMS, room).toContain(repairSave({ ...WHOLE, room }).room);
    }
  });
});
