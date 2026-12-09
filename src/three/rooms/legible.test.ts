/**
 * Is every object big enough on screen to be clicked?
 *
 * `reach.test.ts` proves an object is near enough to somewhere walkable.
 * That is not the same as being findable: a clue can sit twelve metres down a
 * corridor at the correct angle and still be four pixels wide, and four pixels
 * is not a thing a player clicks, it is a thing a player never learns exists.
 *
 * A sweep of a real browser bore this out — a grid of clicks over every room
 * found thirteen of the sixteen clues, and the three it missed were on the two
 * smallest carriers in the game. That is a measurement about grid spacing, so
 * this measures the thing itself: how wide each object is, in degrees, from the
 * best place the player can stand.
 *
 * The camera's yaw is not clamped, so direction never makes anything
 * unreachable. Size does.
 */

import { Box3, Sphere, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { OBJECT_NAMES, objectsIn } from '@/game/discovery';
import { ROOMS, type ObjectId } from '@/game/mystery';
import { disposeBuild, type Pickable } from '../kit';
import { BUILDERS } from './index';

/**
 * The smallest an object may appear and still be fair.
 *
 * At a 60-degree field of view across a 1280-pixel window, one degree is about
 * twenty-one pixels. Half a degree is ten, which is a small but honest target
 * for a mouse — and the hover lift means the player gets told what it is before
 * committing to the click.
 */
const SMALLEST = 0.5;

const BUILT = ROOMS.filter((room) => BUILDERS[room]);

describe.each(BUILT)('%s', (room) => {
  it('shows every object at a size a mouse can hit', () => {
    const entries: Pickable[] = objectsIn(room).map((id: ObjectId) => ({
      pick: id,
      label: OBJECT_NAMES[id][room],
    }));
    const build = BUILDERS[room]!(entries);
    const [near, far] = build.range;
    const [left, right] = build.span ?? [0, 0];

    const bounds = new Map<string, Sphere>();
    build.root.traverse((node) => {
      const pick = (node.userData as { pick?: string }).pick;
      if (!pick || bounds.has(pick)) return;
      bounds.set(pick, new Box3().setFromObject(node).getBoundingSphere(new Sphere()));
    });

    const tight: string[] = [];
    for (const entry of entries) {
      const ball = bounds.get(entry.pick);
      expect(ball, `${entry.pick} was not built`).toBeDefined();

      // Stand as close to it as the room allows, at eye height.
      const eye = new Vector3(
        Math.min(Math.max(ball!.center.x, left), right),
        build.eye,
        Math.min(Math.max(ball!.center.z, near), far),
      );
      const distance = Math.max(eye.distanceTo(ball!.center), 0.001);
      // Half-angle doubled: how wide it looks, in degrees.
      const degrees = 2 * Math.atan(ball!.radius / distance) * (180 / Math.PI);

      if (degrees < SMALLEST) tight.push(`${entry.pick} (${entry.label}) ${degrees.toFixed(2)}°`);
    }

    expect(tight, `too small to find: ${tight.join(', ')}`).toEqual([]);
    disposeBuild(build.root);
  });
});
