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
import { useDoorsOpen } from '@/game/store';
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
  const open = useDoorsOpen();
  const entries = useMemo<Pickable[]>(
    () =>
      ROOMS.map((id) => ({
        pick: 'door' as const,
        // A shut door says what it is and that it is shut, because a door with
        // no name is a wall and the point of this room is to show the player
        // how much house is left.
        label: open[id] ? ROOM_CHROME[id].title : `${ROOM_CHROME[id].title} \u2014 shut`,
        doorTo: id,
        shut: !open[id],
      })),
    [open],
  );

  return (
    <Stage
      // The hall is part of the real house, so it wears the true room's dress.
      room="soiree"
      builder={buildCommon}
      entries={entries}
      onPick={(p) => {
        if (p.pick === 'door' && p.doorTo && open[p.doorTo as RoomId]) {
          onEnter(p.doorTo as RoomId);
        }
      }}
      onCross={(room) => {
        if (open[room as RoomId]) onEnter(room as RoomId);
      }}
      hint="WASD or arrows to walk · walk into a door, or click it"
    >
      {children}
    </Stage>
  );
}
