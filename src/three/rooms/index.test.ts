/**
 * The registry and the cheap list of built rooms must agree.
 *
 * `built.ts` exists so the UI can ask "is this room 3D?" without importing
 * three.js. The cost of that is two sources of truth, so this is the test that
 * makes them one: build a room, forget to list it, and this fails.
 */

import { describe, it, expect } from 'vitest';
import { ROOMS } from '@/game/mystery';
import { BUILT_ROOMS } from '../built';
import { BUILDERS, HINTS, builderFor } from './index';

describe('the room registry', () => {
  it('lists exactly the rooms that have a builder', () => {
    expect([...BUILT_ROOMS].sort()).toEqual(Object.keys(BUILDERS).sort());
  });

  it('only ever names real rooms', () => {
    for (const room of [...BUILT_ROOMS, ...Object.keys(BUILDERS)]) {
      expect(ROOMS).toContain(room);
    }
  });

  it('gives every built room its own way of saying how to move', () => {
    for (const room of BUILT_ROOMS) {
      expect(HINTS[room], room).toBeTruthy();
    }
    expect(new Set(Object.values(HINTS)).size).toBe(Object.values(HINTS).length);
  });

  it('returns null rather than throwing for a room that is still prose', () => {
    const unbuilt = ROOMS.filter((r) => !BUILT_ROOMS.includes(r));
    for (const room of unbuilt) expect(builderFor(room)).toBeNull();
  });
});
