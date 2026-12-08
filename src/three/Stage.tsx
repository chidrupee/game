/**
 * The stage.
 *
 * One Canvas for all five rooms. A room supplies geometry and a camera; this
 * supplies the dolly, the dressing, the leaks and the picking — so a new room
 * is a builder file and a line in the registry, not another copy of this.
 *
 * Everything is built imperatively and handed over as a `<primitive />`, so
 * React never owns those meshes and no re-render can undo the dressing.
 */

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Color, Fog, Group, MathUtils, type Object3D } from 'three';
import { OBJECT_NAMES, leaksIn, objectsIn } from '@/game/discovery';
import type { ObjectId, RoomId } from '@/game/mystery';
import { dress, dressAsLeak, undress } from '@/engine/dress';
import { disposeBuild, leakProp, type Pickable, type RoomBuild, type RoomBuilder } from './kit';

function Dolly({ build, target }: { build: RoomBuild; target: number }) {
  const { camera } = useThree();
  const at = useRef(build.start);

  // The room decides the lens, not the Canvas default.
  useLayoutEffect(() => {
    if ('fov' in camera) {
      camera.fov = build.fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, build]);

  useFrame((_, delta) => {
    at.current = MathUtils.damp(at.current, target, 2.4, delta);
    camera.position.set(0, build.eye, at.current);
    camera.lookAt(0, build.lookY, at.current + 4);
  });

  return null;
}

/** The room's own air. Set imperatively: fog is a scene property, not a node. */
function Air({ build }: { build: RoomBuild }) {
  const { scene } = useThree();
  useLayoutEffect(() => {
    scene.background = new Color(build.sky);
    scene.fog = build.fog ? new Fog(build.fog.colour, build.fog.near, build.fog.far) : null;
    return () => {
      scene.fog = null;
    };
  }, [scene, build]);
  return null;
}

function Scene({
  room,
  builder,
  onPick,
  target,
  onReady,
}: {
  room: RoomId;
  builder: RoomBuilder;
  onPick: (p: Pickable) => void;
  target: number;
  onReady: (b: RoomBuild) => void;
}) {
  const built = useMemo(() => {
    const entries: Pickable[] = objectsIn(room).map((id: ObjectId) => ({
      pick: id,
      label: OBJECT_NAMES[id][room],
    }));
    return builder(entries);
  }, [room, builder]);

  useEffect(() => onReady(built), [built, onReady]);

  // Dressed before the first paint, stripped and freed on the way out.
  useLayoutEffect(() => {
    dress(built.root, room);
    return () => {
      undress(built.root);
      disposeBuild(built.root);
    };
  }, [built, room]);

  // The leaks: same dresser, another room's look. That *is* the mechanic.
  const leakHost = useRef<Group>(null);
  useLayoutEffect(() => {
    const group = leakHost.current;
    if (!group) return;
    const build = built;
    const made: Object3D[] = [];
    for (const [i, leak] of leaksIn(room).entries()) {
      const piece = leakProp({ pick: 'leak', label: leak.object, leakId: leak.id });
      // Far enough ahead to be seen whole. At arm's length a leak fills the
      // frame and reads as a bug rather than as something out of place.
      piece.position.set(i % 2 === 0 ? -1.25 : 1.25, 0, build.start + 4.6 + i * 3.2);
      dressAsLeak(piece, leak.from, room);
      group.add(piece);
      made.push(piece);
    }
    return () => {
      for (const piece of made) {
        undress(piece);
        disposeBuild(piece);
        piece.removeFromParent();
      }
    };
  }, [room, builder, built]);

  const handle = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    // Climb until something says it is pickable.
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
      {/* Toon materials quantise brightness, so anything much over 1.0 of
          combined light pins every band to white and the room turns into a
          silhouette on paper. The desert washed out completely at 1.3. The
          flat rooms ignore this entirely; it is here for the shaded ones and
          for the leaks, which would otherwise render black. */}
      <ambientLight intensity={0.58} />
      <directionalLight position={[4, 7, -3]} intensity={0.5} />
      <Air build={built} />
      <group onClick={handle}>
        <primitive object={built.root} />
      </group>
      <group ref={leakHost} />
      <Dolly build={built} target={target} />
    </>
  );
}

export function Stage({
  room,
  builder,
  onPick,
  hint,
}: {
  room: RoomId;
  builder: RoomBuilder;
  onPick: (p: Pickable) => void;
  hint?: string;
}) {
  const [build, setBuild] = useState<RoomBuild | null>(null);
  const [target, setTarget] = useState(0);

  useEffect(() => {
    if (build) setTarget(build.start);
  }, [build]);

  const [near, far] = build?.range ?? [-12, 12];
  const step = (by: number) => setTarget((t) => MathUtils.clamp(t + by, near, far));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown' && e.key !== 'w' && e.key !== 's') return;
      // Walking the room must not also scroll the page out from under it.
      e.preventDefault();
      step(e.key === 'ArrowUp' || e.key === 'w' ? 2.4 : -2.4);
    };
    window.addEventListener('keydown', onKey, { passive: false });
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div
      className="relative h-[58vh] min-h-[360px] w-full cursor-pointer select-none border border-current/15"
      onWheel={(e) => step(Math.sign(e.deltaY) * 1.2)}
    >
      <Canvas camera={{ fov: 58, near: 0.1, far: 400 }} gl={{ antialias: true }} dpr={[1, 2]}>
        <Suspense fallback={null}>
          <Scene room={room} builder={builder} onPick={onPick} target={target} onReady={setBuild} />
        </Suspense>
      </Canvas>
      <p className="pointer-events-none absolute bottom-2 left-3 text-[0.6rem] smallcaps uppercase opacity-40">
        {hint ?? 'Scroll or arrow keys to move · click to look'}
      </p>
    </div>
  );
}
