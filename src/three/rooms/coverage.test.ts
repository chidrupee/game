/**
 * Every built room must contain everything the game says is in it.
 *
 * This is the one test that matters for a new room. A room is eleven or twelve
 * canonical objects, and a clue hangs on one of them — so a builder that
 * forgets `house-model` does not merely look wrong, it makes a clue
 * unreachable and the case unsolvable, exactly the way the corridor did when
 * two clues shared a carrier.
 *
 * It runs against the registry, so a room becomes covered by this the moment
 * it is listed, with no test to remember to write.
 */

import { describe, it, expect } from 'vitest';
import type { Object3D } from 'three';
import { OBJECT_NAMES, objectsIn } from '@/game/discovery';
import { OMITTED, type ObjectId, type RoomId } from '@/game/mystery';
import { disposeBuild, type Pickable } from '../kit';
import { BUILDERS } from './index';

const ROOMS_BUILT = Object.keys(BUILDERS) as RoomId[];

function picksOf(root: Object3D): Set<string> {
  const found = new Set<string>();
  root.traverse((n) => {
    const data = n.userData as Partial<Pickable>;
    if (data.pick) found.add(data.pick);
  });
  return found;
}

describe.each(ROOMS_BUILT)('%s', (room) => {
  const entries = (): Pickable[] =>
    objectsIn(room).map((id: ObjectId) => ({ pick: id, label: OBJECT_NAMES[id][room] }));

  it('puts every one of its objects somewhere clickable', () => {
    const build = BUILDERS[room]!(entries());
    const picks = picksOf(build.root);
    for (const id of objectsIn(room)) {
      expect(picks.has(id), `${room} is missing ${id} (${OBJECT_NAMES[id][room]})`).toBe(true);
    }
    disposeBuild(build.root);
  });

  it('does not build the one object this account leaves out', () => {
    const build = BUILDERS[room]!(entries());
    const gap = OMITTED[room];
    if (gap) expect(picksOf(build.root).has(gap)).toBe(false);
    disposeBuild(build.root);
  });

  it('gives the camera somewhere to stand and something to look at', () => {
    const build = BUILDERS[room]!(entries());
    expect(build.eye).toBeGreaterThan(0.3);
    expect(build.fov).toBeGreaterThan(20);
    expect(build.fov).toBeLessThan(110);
    const [near, far] = build.range;
    const [left, right] = build.span ?? [0, 0];

    // A room has to give the camera somewhere to go. A space gives it depth;
    // an elevation gives it width and holds the depth still, because there is
    // no moving toward or away from a drawing.
    if (build.flat) {
      expect(far).toBe(near);
      expect(right).toBeGreaterThan(left);
    } else {
      expect(far).toBeGreaterThan(near);
    }

    // The start must lie inside the range the stage clamps to, or the room
    // lurches the instant it opens as the camera slides to the nearest bound.
    expect(build.start).toBeGreaterThanOrEqual(near);
    expect(build.start).toBeLessThanOrEqual(far);
    disposeBuild(build.root);
  });

  it('builds the same room twice, so walking out and back finds it unchanged', () => {
    const a = BUILDERS[room]!(entries());
    const b = BUILDERS[room]!(entries());
    expect(picksOf(a.root)).toEqual(picksOf(b.root));
    let countA = 0;
    let countB = 0;
    a.root.traverse(() => (countA += 1));
    b.root.traverse(() => (countB += 1));
    expect(countA).toBe(countB);
    disposeBuild(a.root);
    disposeBuild(b.root);
  });
});
