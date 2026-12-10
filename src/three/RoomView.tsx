/** Whichever room has been built. One lazy import for the whole 3D stack. */

import { useMemo, type ReactNode } from 'react';
import { OBJECT_NAMES, leaksIn, objectsIn } from '@/game/discovery';
import type { ObjectId, RoomId } from '@/game/mystery';
import { Stage } from './Stage';
import { HINTS, builderFor, isFlat } from './rooms';
import type { Pickable } from './kit';

export function RoomView({
  room,
  onPick,
  children,
}: {
  room: RoomId;
  onPick: (p: Pickable) => void;
  children?: ReactNode;
}) {
  const builder = builderFor(room);

  // Memoised on the room: `entries` is what the scene is built from, so a new
  // array every render would rebuild the whole room every render.
  const entries = useMemo<Pickable[]>(
    () => objectsIn(room).map((id: ObjectId) => ({ pick: id, label: OBJECT_NAMES[id][room] })),
    [room],
  );
  const leaks = useMemo(() => leaksIn(room), [room]);

  if (!builder) return null;
  return (
    <Stage
      room={room}
      builder={builder}
      entries={entries}
      leaks={leaks}
      onPick={onPick}
      flat={isFlat(room)}
      hint={HINTS[room]}
    >
      {children}
    </Stage>
  );
}
