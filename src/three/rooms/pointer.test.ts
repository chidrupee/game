/**
 * Nothing invisible may stand between the player and the room.
 *
 * The rooms all carry a `Points` cloud — dust in the air, sand on the wind,
 * rain on the glass. three.js raycasts a `Points` cloud by testing each vertex
 * against a `threshold` in world units, and **the default threshold is one
 * metre**. So a two-hundred-speck cloud is two hundred invisible one-metre
 * spheres hanging between the camera and everything it is looking at.
 *
 * A hit on one of them resolves to nothing — a mote carries no `pick` — so the
 * player clicks a painting, the ray lands on dust a metre in front of it, and
 * the game silently does nothing. It cost the entrance hall its only openable
 * door: the Long Room's door sat behind the cloud, so a new player could not
 * start the game by clicking at all, and the door looked perfectly normal
 * while refusing to answer.
 *
 * `coverage` proves an object was built, `reach` proves the player can get to
 * it, `legible` proves it is big enough to hit. This proves nothing is parked
 * in front of it.
 */

import { Points } from 'three';
import { describe, expect, it } from 'vitest';
import { OBJECT_NAMES, objectsIn } from '@/game/discovery';
import { ROOMS, type ObjectId } from '@/game/mystery';
import { buildConservatory } from '../prologue';
import { disposeBuild, type Pickable, type RoomBuilder } from '../kit';
import { BUILDERS } from './index';

const BUILT = ROOMS.filter((room) => BUILDERS[room]);

function entriesFor(room: (typeof BUILT)[number]): Pickable[] {
  return objectsIn(room).map((id: ObjectId) => ({ pick: id, label: OBJECT_NAMES[id][room] }));
}

describe.each(BUILT)('%s', (room) => {
  it('lets the pointer through its dust', () => {
    const build = BUILDERS[room]!(entriesFor(room));
    const clouds: Points[] = [];
    build.root.traverse((n) => {
      if (n instanceof Points) clouds.push(n);
    });

    for (const cloud of clouds) {
      // An empty raycast: the cloud renders and is not geometry to a pointer.
      const hits: unknown[] = [];
      cloud.raycast({} as never, hits as never);
      expect(hits, `${room}: ${cloud.name} answers the raycaster`).toEqual([]);
    }

    disposeBuild(build.root);
  });
});

describe('the prologue', () => {
  it('lets the pointer through its rain', () => {
    const build = (buildConservatory as RoomBuilder)([]);
    const hits: unknown[] = [];
    build.root.traverse((n) => {
      if (n instanceof Points) n.raycast({} as never, hits as never);
    });
    expect(hits).toEqual([]);
    disposeBuild(build.root);
  });
});
