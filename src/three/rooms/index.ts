/**
 * The registry.
 *
 * A room becomes three-dimensional by appearing here. Everything else — the
 * clue list, the leaks, the journal, the case — neither knows nor cares which
 * rooms are built, so they can land one at a time without a migration.
 */

import type { RoomId } from '@/game/mystery';
import type { RoomBuilder } from '../kit';
import { buildCorridor } from './corridor';
import { buildBulb } from './bulb';
import { buildDesert } from './desert';
import { buildHall } from './hall';
import { buildLongRoom } from './longroom';

export const BUILDERS: Partial<Record<RoomId, RoomBuilder>> = {
  corridor: buildCorridor,
  bulb: buildBulb,
  desert: buildDesert,
  hall: buildHall,
  soiree: buildLongRoom,
};

/**
 * How to move, in this room's own terms.
 *
 * Each one names what this particular room lets you do, because the five do
 * not all afford the same thing: you can cross the Long Room and you can only
 * shift in your chair under the bulb.
 */
export const HINTS: Partial<Record<RoomId, string>> = {
  corridor: 'A and D, arrows or scroll to read along the wall \u00b7 click a panel',
  bulb: 'WASD or arrows to lean in \u00b7 drag to look \u00b7 click what is on the table',
  desert: 'WASD or arrows to walk out \u00b7 drag to look \u00b7 click a hull frame to read it',
  hall: 'WASD or arrows to walk the hall \u00b7 drag to look \u00b7 click a painting, the fountain, the floor',
  soiree: 'WASD or arrows to cross the room \u00b7 drag to look \u00b7 click anything',
};

/**
 * Rooms shown as an elevation rather than as a space.
 *
 * Declared here as well as in the build because the camera type is fixed when
 * the Canvas is created, which happens before any builder has run. Kept to a
 * bare list so this file still imports no three.js.
 */
export const FLAT: readonly RoomId[] = ['corridor'];

export function isFlat(room: RoomId): boolean {
  return FLAT.includes(room);
}

export function builderFor(room: RoomId): RoomBuilder | null {
  return BUILDERS[room] ?? null;
}
