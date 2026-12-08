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

/** How to move, in this room's own terms. */
export const HINTS: Partial<Record<RoomId, string>> = {
  corridor: 'Scroll or arrow keys to walk · click a panel',
  bulb: 'Scroll or arrow keys to lean in · click what is on the table',
  desert: 'Scroll or arrow keys to walk out · click a trunk to read it',
  hall: 'Scroll or arrow keys to walk the hall · click the fountain, a statue, the floor',
  soiree: 'Scroll or arrow keys to cross the room · click anything',
};

export function builderFor(room: RoomId): RoomBuilder | null {
  return BUILDERS[room] ?? null;
}
