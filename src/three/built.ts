/**
 * Which rooms have been built.
 *
 * Deliberately its own file with no three.js import. The UI asks this question
 * on every render, and asking it of `kit.ts` or the builder registry would
 * pull the whole 3D stack into the main bundle and undo the lazy import that
 * keeps three.js off the title screen.
 *
 * `rooms/index.test.ts` checks this list against the registry, so the cheap
 * answer here cannot drift from the real one.
 */

import type { RoomId } from '@/game/mystery';

export const BUILT_ROOMS: readonly RoomId[] = ['corridor', 'bulb', 'desert', 'hall', 'soiree'];

export function isBuilt(room: RoomId): boolean {
  return BUILT_ROOMS.includes(room);
}
