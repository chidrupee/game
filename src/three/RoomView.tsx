/** Whichever room has been built. One lazy import for the whole 3D stack. */

import type { RoomId } from '@/game/mystery';
import { Stage } from './Stage';
import { HINTS, builderFor } from './rooms';
import type { Pickable } from './kit';

export function RoomView({ room, onPick }: { room: RoomId; onPick: (p: Pickable) => void }) {
  const builder = builderFor(room);
  if (!builder) return null;
  return <Stage room={room} builder={builder} onPick={onPick} hint={HINTS[room]} />;
}
