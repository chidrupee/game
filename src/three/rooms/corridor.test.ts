/**
 * The corridor, as geometry.
 *
 * These run without a canvas: three builds object trees perfectly well in
 * node. What is worth checking is not how it looks but that the room's
 * contents come from the game rather than from the builder, that every panel
 * is pickable, and that the dresser leaves nothing behind — a room the player
 * re-enters five times must not leak five corridors' worth of materials.
 */

import { describe, it, expect } from 'vitest';
import { Mesh, type Material } from 'three';
import { OBJECT_NAMES, objectsIn } from '@/game/discovery';
import { OMITTED, type ObjectId } from '@/game/mystery';
import { dress, dressAsLeak, isDressed, undress } from '@/engine/dress';
import { buildCorridor, disposeCorridor } from './corridor';
import type { Pickable } from '../kit';

const entries = (): Pickable[] =>
  objectsIn('corridor').map((id: ObjectId) => ({ pick: id, label: OBJECT_NAMES[id].corridor }));

describe('the corridor', () => {
  it('lays out exactly the objects the room contains, and not the one it drops', () => {
    const { root } = buildCorridor(entries());
    const picks: string[] = [];
    root.traverse((n) => {
      const data = n.userData as Partial<Pickable>;
      if (data.pick) picks.push(data.pick);
    });
    expect(picks.sort()).toEqual([...objectsIn('corridor')].sort());
    expect(picks).not.toContain(OMITTED.corridor);
    disposeCorridor(root);
  });

  it('gives every panel something to pick', () => {
    const { root } = buildCorridor(entries());
    for (const entry of entries()) {
      let found = false;
      root.traverse((n) => {
        if ((n.userData as Partial<Pickable>).pick === entry.pick) found = true;
      });
      expect(found, entry.pick).toBe(true);
    }
    disposeCorridor(root);
  });

  it('is dressed by the same dresser as everything else', () => {
    const { root } = buildCorridor(entries());
    expect(isDressed(root)).toBe(false);
    dress(root, 'corridor');
    expect(isDressed(root)).toBe(true);

    // Flat, two-step, outlined: the look the room is specified to have.
    let basic = 0;
    root.traverse((n) => {
      if (n instanceof Mesh && (n.material as Material).type === 'MeshBasicMaterial') basic += 1;
    });
    expect(basic).toBeGreaterThan(20);

    undress(root);
    expect(isDressed(root)).toBe(false);
    disposeCorridor(root);
  });

  it('can be dressed as a leak, wearing another room entirely', () => {
    const { root } = buildCorridor(entries());
    dressAsLeak(root, 'hall', 'corridor');
    expect(isDressed(root)).toBe(true);
    undress(root);
    disposeCorridor(root);
  });

  it('refuses to be a leak into its own room', () => {
    const { root } = buildCorridor(entries());
    expect(() => dressAsLeak(root, 'corridor', 'corridor')).toThrow();
    disposeCorridor(root);
  });

  it('releases every material it was dressed in', () => {
    // Re-entering a room five times must not leave five corridors resident.
    const { root } = buildCorridor(entries());
    const disposed: Material[] = [];
    dress(root, 'corridor');
    root.traverse((n) => {
      if (n instanceof Mesh) {
        const m = n.material as Material;
        const original = m.dispose.bind(m);
        m.dispose = () => {
          disposed.push(m);
          original();
        };
      }
    });
    undress(root);
    expect(disposed.length).toBeGreaterThan(20);
    disposeCorridor(root);
  });
});
