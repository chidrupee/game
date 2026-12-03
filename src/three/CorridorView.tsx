/**
 * The corridor, rendered.
 *
 * The geometry is built imperatively and handed over as a `<primitive />`, so
 * React never owns those meshes and no re-render can undo the dressing. That
 * is the whole arrangement: the game decides *what* is in the room, `dress.ts`
 * decides what it *looks* like, and this file only puts a camera in front of it.
 *
 * Which means the leak mechanic needs no special rendering path. A leaked
 * object is dressed with `dressAsLeak`, by the same dresser, and comes out
 * wearing another room's shading — not a highlight, not an outline colour, the
 * actual material language of somewhere else.
 */

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Group, MathUtils, type Object3D } from 'three';
import { OMITTED, type ObjectId, type RoomId } from '@/game/mystery';
import { OBJECT_NAMES, leaksIn, objectsIn } from '@/game/discovery';
import { dress, dressAsLeak, undress } from '@/engine/dress';
import { buildCorridor, disposeCorridor, type Pickable } from './corridor';

const ROOM: RoomId = 'corridor';

/** Walk the length of it. Nothing here is a 3D platformer; it is a dolly. */
function Dolly({ length, target }: { length: number; target: number }) {
  const { camera } = useThree();
  const at = useRef(-length / 2 + 3);

  useFrame((_, delta) => {
    at.current = MathUtils.damp(at.current, target, 2.4, delta);
    camera.position.set(0, 1.62, at.current);
    camera.lookAt(0, 1.5, at.current + 4);
  });

  return null;
}

function Scene({
  onPick,
  target,
  markedLeaks,
}: {
  onPick: (p: Pickable) => void;
  target: number;
  markedLeaks: readonly string[];
}) {
  const host = useRef<Group>(null);

  // Built once. `entries` comes from the game, so the room's contents are not
  // decided in this file.
  const built = useMemo(() => {
    const entries: Pickable[] = objectsIn(ROOM).map((id: ObjectId) => ({
      pick: id,
      label: OBJECT_NAMES[id][ROOM],
    }));
    return buildCorridor(entries);
  }, []);

  // Dress on mount, strip on unmount. useLayoutEffect so nothing is ever
  // painted wearing the throwaway materials.
  useLayoutEffect(() => {
    dress(built.root, ROOM);
    return () => {
      undress(built.root);
      disposeCorridor(built.root);
    };
  }, [built]);

  // The leaks. Same dresser, other room's look — that *is* the mechanic.
  const leakHost = useRef<Group>(null);
  useLayoutEffect(() => {
    const group = leakHost.current;
    if (!group) return;
    const here = leaksIn(ROOM);
    const made: Object3D[] = [];
    for (const [i, leak] of here.entries()) {
      const piece = buildCorridor([{ pick: 'leak', label: leak.object, leakId: leak.id }]).root;
      piece.scale.setScalar(0.085);
      piece.position.set(i % 2 === 0 ? -1.3 : 1.3, 0.5, -6 + i * 9);
      dressAsLeak(piece, leak.from, ROOM);
      group.add(piece);
      made.push(piece);
    }
    return () => {
      for (const piece of made) {
        undress(piece);
        disposeCorridor(piece);
        piece.removeFromParent();
      }
    };
  }, [markedLeaks]);

  const handle = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    // Walk up from whatever was hit until something says it is pickable.
    let node: Object3D | null = e.object;
    while (node) {
      const data = node.userData as Partial<Pickable>;
      if (data.pick) {
        onPick(data as Pickable);
        return;
      }
      node = node.parent;
    }
  };

  return (
    <>
      {/* The corridor takes no light: its look is flat by design. The lights
          are here for the leaks, which are not flat and would render black. */}
      <ambientLight intensity={1.4} />
      <directionalLight position={[3, 6, 2]} intensity={0.9} />
      <group ref={host} onClick={handle}>
        <primitive object={built.root} />
      </group>
      <group ref={leakHost} />
      <Dolly length={built.length} target={target} />
    </>
  );
}

export function CorridorView({ onPick }: { onPick: (p: Pickable) => void }) {
  const [target, setTarget] = useState(-14);

  // Walking is the arrow keys and the wheel, and nothing else. There is no
  // looking around: this room is a drawing and a drawing has one angle.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w') setTarget((t) => Math.min(t + 2.4, 14));
      if (e.key === 'ArrowDown' || e.key === 's') setTarget((t) => Math.max(t - 2.4, -14));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div
      className="relative h-[60vh] min-h-[380px] w-full cursor-pointer select-none border border-current/15"
      onWheel={(e) => setTarget((t) => MathUtils.clamp(t + Math.sign(e.deltaY) * 1.2, -14, 14))}
    >
      <Canvas
        camera={{ fov: 58, near: 0.1, far: 120, position: [0, 1.62, -14] }}
        gl={{ antialias: true }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <Scene onPick={onPick} target={target} markedLeaks={[]} />
        </Suspense>
      </Canvas>
      <p className="pointer-events-none absolute bottom-2 left-3 text-[0.6rem] smallcaps uppercase opacity-40">
        Scroll or arrow keys to walk &middot; click a panel
      </p>
      {OMITTED[ROOM] ? (
        <p className="pointer-events-none absolute bottom-2 right-3 text-[0.6rem] smallcaps uppercase opacity-30">
          eleven panels
        </p>
      ) : null}
    </div>
  );
}
