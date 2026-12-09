/**
 * The hall is the only way into the game, so the ways out of it are the one
 * thing in this file that cannot be allowed to rot.
 *
 * Every one of these failed at least once while the room was being built. The
 * doors were twelve metres away and the camera clamped at four, so walking
 * forward stopped short of every threshold and nothing opened — which looked
 * exactly like a broken click handler and was not.
 */

import { describe, expect, it } from 'vitest';
import { ROOMS } from '@/game/mystery';
import { ROOM_CHROME } from '@/game/discovery';
import { buildCommon, DOOR_PLACES } from './common';
import { disposeBuild, type Pickable } from '../kit';

const doors: Pickable[] = ROOMS.map((id) => ({
  pick: 'door',
  label: ROOM_CHROME[id].title,
  doorTo: id,
}));

describe('the entrance hall', () => {
  it('has a door for every room in the house', () => {
    expect(DOOR_PLACES).toHaveLength(ROOMS.length);
    const build = buildCommon(doors);
    expect(build.thresholds?.map((t) => t.to).sort()).toEqual([...ROOMS].sort());
    disposeBuild(build.root);
  });

  it('puts every threshold where the player can actually stand', () => {
    const build = buildCommon(doors);
    const [near, far] = build.range;
    const [left, right] = build.span ?? [0, 0];

    for (const door of build.thresholds ?? []) {
      // The nearest point of the walkable box to this threshold.
      const x = Math.min(Math.max(door.x, left), right);
      const z = Math.min(Math.max(door.z, near), far);
      const gap = Math.hypot(door.x - x, door.z - z);
      expect(
        gap,
        `${door.to} sits ${gap.toFixed(2)}m outside walking reach, so it can never be entered`,
      ).toBeLessThan(door.within);
    }
    disposeBuild(build.root);
  });

  it('keeps the doors far enough apart to be chosen one at a time', () => {
    const build = buildCommon(doors);
    const places = build.thresholds ?? [];
    for (const a of places) {
      for (const b of places) {
        if (a === b) continue;
        const gap = Math.hypot(a.x - b.x, a.z - b.z);
        expect(gap, `${a.to} and ${b.to} overlap`).toBeGreaterThan(a.within);
      }
    }
    disposeBuild(build.root);
  });

  it('starts you inside the room, facing the doors', () => {
    const build = buildCommon(doors);
    const [near, far] = build.range;
    expect(build.start).toBeGreaterThanOrEqual(near);
    expect(build.start).toBeLessThanOrEqual(far);
    // Every door is ahead: the camera looks toward +z.
    for (const door of build.thresholds ?? []) expect(door.z).toBeGreaterThan(build.start);
    disposeBuild(build.root);
  });

  it('has nothing in it to take, because nobody is telling you anything here', () => {
    const build = buildCommon(doors);
    const picks: string[] = [];
    build.root.traverse((node) => {
      const pick = (node.userData as { pick?: string }).pick;
      if (pick) picks.push(pick);
    });
    expect(new Set(picks)).toEqual(new Set(['door']));
    disposeBuild(build.root);
  });
});
