/**
 * Can the player actually get to the things the room claims to contain?
 *
 * `coverage.test.ts` proves every object was built and is clickable. It does
 * not prove any of them can be *seen*: an object behind the camera, or a
 * hundred metres past where the camera is allowed to walk, passes that test
 * and fails the game. The desert shipped exactly that way once — built
 * entirely behind the player — and every test was green.
 *
 * So: for each object, find the nearest point the camera may stand, and check
 * the object is in front of it and close enough to resolve.
 */

import { Box3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { OBJECT_NAMES, objectsIn } from '@/game/discovery';
import { ROOMS, type ObjectId } from '@/game/mystery';
import { disposeBuild, type Pickable } from '../kit';
import { BUILDERS } from './index';

/** Past this, a clue is a smudge on the horizon rather than a thing. */
const LEGIBLE = 42;

const BUILT = ROOMS.filter((room) => BUILDERS[room]);

describe.each(BUILT)('%s', (room) => {
  it('puts every object in front of somewhere the player can stand', () => {
    const entries: Pickable[] = objectsIn(room).map((id: ObjectId) => ({
      pick: id,
      label: OBJECT_NAMES[id][room],
    }));
    const build = BUILDERS[room]!(entries);
    const [near, far] = build.range;
    const [left, right] = build.span ?? [0, 0];

    const found = new Map<string, Vector3>();
    build.root.traverse((node) => {
      const pick = (node.userData as { pick?: string }).pick;
      if (!pick || found.has(pick)) return;
      found.set(pick, new Box3().setFromObject(node).getCenter(new Vector3()));
    });

    for (const entry of entries) {
      const at = found.get(entry.pick);
      expect(at, `${entry.pick} was not built`).toBeDefined();

      // The closest the camera may come, on each axis independently.
      const x = Math.min(Math.max(at!.x, left), right);
      const z = Math.min(Math.max(at!.z, near), far);
      const distance = Math.hypot(at!.x - x, at!.z - z);

      expect(
        distance,
        `${entry.pick} (${entry.label}) is ${distance.toFixed(1)}m from anywhere the player can stand`,
      ).toBeLessThan(LEGIBLE);

      // In a space the camera looks toward +z, so an object behind the
      // furthest point it may walk to can never be faced. In an elevation it
      // stands off the wall and looks back at it, so the test is the same
      // check in the other direction.
      if (build.flat) {
        expect(at!.z, `${entry.pick} is behind the camera in a flat room`).toBeLessThan(near + 1);
      } else {
        expect(at!.z, `${entry.pick} is behind the player everywhere in the room`).toBeGreaterThan(
          near - 1,
        );
      }
    }

    disposeBuild(build.root);
  });
});
