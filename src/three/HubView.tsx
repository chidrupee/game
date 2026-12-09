/**
 * The common room, and the five ways out of it.
 *
 * Two ways through a door, because both are things a player will try: click
 * it, or simply walk into it. The proximity check is the reason this room
 * replaced a row of tabs — a door you walk through is a decision, and a tab
 * is a menu.
 */

import { useMemo, type ReactNode } from 'react';
import { ROOM_CHROME } from '@/game/discovery';
import { ROOMS, type RoomId } from '@/game/mystery';
import { Stage } from './Stage';
import { buildCommon } from './rooms/common';
import type { Pickable } from './kit';

export function HubView({
  onEnter,
  children,
}: {
  onEnter: (room: RoomId) => void;
  children?: ReactNode;
}) {
  const entries = useMemo<Pickable[]>(
    () =>
      ROOMS.map((id) => ({
        pick: 'door' as const,
        label: ROOM_CHROME[id].title,
        doorTo: id,
      })),
    [],
  );

  return (
    <Stage
      // The hall is part of the real house, so it wears the true room's dress.
      room="soiree"
      builder={buildCommon}
      entries={entries}
      onPick={(p) => {
        if (p.pick === 'door' && p.doorTo) onEnter(p.doorTo as RoomId);
      }}
      onCross={onEnter}
      hint="WASD or arrows to walk · walk into a door, or click it"
    >
      {children}
    </Stage>
  );
}
