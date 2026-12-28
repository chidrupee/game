/**
 * The conservatory, on screen.
 *
 * A thin wrapper so the prologue can stay a UI component and still get the
 * same stage, dresser and post-processing as every room. It wears the Long
 * Room's dress, because the conservatory is part of the real house rather
 * than part of anybody's account of it — the same reason the entrance hall
 * does.
 *
 * Nothing in it is pickable: `entries` is empty, so there is nothing for a
 * hit to resolve to and `onPick` is never called.
 */

import { Stage } from './Stage';
import { buildConservatory } from './prologue';

export function PrologueScene() {
  return (
    <Stage
      room="soiree"
      builder={buildConservatory}
      entries={[]}
      onPick={() => {}}
      // No instructions. There is nothing to do in here and nowhere to go.
      hint=""
    />
  );
}
