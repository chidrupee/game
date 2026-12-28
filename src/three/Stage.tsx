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
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { Color, Fog, Group, MathUtils, type Object3D } from 'three';
import type { Leak } from '@/game/discovery';
import type { RoomId } from '@/game/mystery';
import { dress, dressAsLeak, undress } from '@/engine/dress';
import {
  disposeBuild,
  leakProp,
  type Lights,
  type Pickable,
  type RoomBuild,
  type RoomBuilder,
} from './kit';

/**
 * What the player is doing with the keyboard and the mouse.
 *
 * Held in a ref and mutated, never in state: a key going down must not cause
 * React to re-render the room, and the look angles change every frame.
 */
interface Controls {
  keys: Set<string>;
  /** Where the mouse has dragged the view to. The walker damps toward these. */
  yaw: number;
  pitch: number;
  /** Set once a pointer has moved far enough to be a look rather than a click. */
  dragged: boolean;
  /**
   * Metres the wheel has asked for since the last frame, along where you face.
   *
   * Accumulated rather than applied directly, because a trackpad fires wheel
   * events faster than frames and the last one would win. This is a laptop
   * game before it is anything else, so two fingers has to walk.
   */
  nudge: number;
}

const WALK = 3.1; // metres per second
const TURN = 2.2; // radians of damping per second

/**
 * The camera, walked.
 *
 * Movement is camera-relative and on two axes: forward and back along where
 * you are facing, and strafing across it. The room says how far it will let
 * you go in each — `range` along z and `span` across x — and a room that
 * names no span keeps the old behaviour of a rail down the middle.
 */
function Walker({
  build,
  controls,
  onCross,
}: {
  build: RoomBuild;
  controls: React.MutableRefObject<Controls>;
  /** Called once when the player walks within reach of a door. */
  onCross?: (room: string) => void;
}) {
  const { camera } = useThree();
  const at = useRef({ x: 0, z: build.start });
  const look = useRef({ yaw: 0, pitch: 0 });
  // Latched, so arriving at a door fires once and not sixty times a second.
  const crossed = useRef(false);

  // A new room is a new floor to stand on. Without this the camera keeps the
  // last room's corner and can start inside a wall.
  const { size } = useThree();
  useLayoutEffect(() => {
    // A flat room starts in the middle of its wall; a space starts where it
    // says. Either way the camera does not keep the last room's corner.
    at.current = { x: build.flat ? 0 : 0, z: build.start };
    look.current = { yaw: 0, pitch: 0 };
    controls.current.yaw = 0;
    controls.current.pitch = 0;
    if (build.flat && 'isOrthographicCamera' in camera) {
      // R3F sizes an orthographic frustum in pixels and leaves the scale to
      // `zoom`, so setting left/right/top/bottom here is overwritten on the
      // next resize. Zoom is pixels per metre: this frames exactly `height`
      // metres of wall vertically, at any window size.
      camera.zoom = size.height / build.flat.height;
      camera.updateProjectionMatrix();
    } else if ('fov' in camera) {
      camera.fov = build.fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, build, controls, size]);

  useFrame((_, delta) => {
    const c = controls.current;
    const held = c.keys;

    look.current.yaw = MathUtils.damp(look.current.yaw, c.yaw, TURN, delta);
    look.current.pitch = MathUtils.damp(look.current.pitch, c.pitch, TURN, delta);
    const { yaw, pitch } = look.current;

    let forward = (held.has('forward') ? 1 : 0) - (held.has('back') ? 1 : 0);
    let strafe = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
    if (build.flat) {
      // Up and down pan along the wall too. In a drawing there is no forward,
      // and a key that does nothing reads as a key that is broken.
      strafe += forward;
      forward = 0;
    }
    if (forward !== 0 || strafe !== 0) {
      // Normalised, so walking a diagonal is not faster than walking a wall.
      const length = Math.hypot(forward, strafe);
      forward /= length;
      strafe /= length;
      const sin = Math.sin(yaw);
      const cos = Math.cos(yaw);
      const by = WALK * delta;
      at.current.x += (forward * sin + strafe * cos) * by;
      at.current.z += (forward * cos - strafe * sin) * by;
    }

    if (c.nudge !== 0) {
      if (build.flat) at.current.x += c.nudge;
      else {
        at.current.x += Math.sin(yaw) * c.nudge;
        at.current.z += Math.cos(yaw) * c.nudge;
      }
      c.nudge = 0;
    }

    const [near, far] = build.range;
    const [left, right] = build.span ?? [0, 0];
    at.current.z = MathUtils.clamp(at.current.z, near, far);
    at.current.x = MathUtils.clamp(at.current.x, left, right);

    const { x, z } = at.current;
    camera.position.set(x, build.eye, z);
    // Square on, always, and from the side the drawing faces. Turning an
    // elevation is how you stop being able to read it, so a flat room simply
    // does not turn.
    if (build.flat) camera.lookAt(x, build.lookY, z - 4);
    else camera.lookAt(x + Math.sin(yaw) * 4, build.lookY + pitch * 4, z + Math.cos(yaw) * 4);

    if (!onCross || crossed.current) return;
    for (const door of build.thresholds ?? []) {
      if (Math.hypot(door.x - x, door.z - z) > door.within) continue;
      crossed.current = true;
      onCross(door.to);
      return;
    }
  });

  return null;
}

/**
 * The light the five rooms shipped with.
 *
 * Kept as the fallback rather than deleted: it is what makes a leak legible
 * in a room that has gone dramatic, and it is what an untouched room expects.
 */
const FLAT: Lights = {
  ambient: 0.58,
  key: { colour: 0xffffff, intensity: 0.5, at: [4, 7, -3] },
};

/** The room's light, declared by the room and rendered here. */
function Lamps({ lights }: { lights: Lights }) {
  return (
    <>
      <ambientLight intensity={lights.ambient} color={lights.ambientColour ?? 0xffffff} />
      {lights.hemisphere ? (
        <hemisphereLight
          args={[lights.hemisphere.sky, lights.hemisphere.ground, lights.hemisphere.intensity]}
        />
      ) : null}
      <directionalLight
        position={lights.key.at as unknown as [number, number, number]}
        intensity={lights.key.intensity}
        color={lights.key.colour}
      />
      {lights.rim ? (
        <directionalLight
          position={lights.rim.at as unknown as [number, number, number]}
          intensity={lights.rim.intensity}
          color={lights.rim.colour}
        />
      ) : null}
    </>
  );
}

/** The room's own motion, if it has any. */
function Motion({ build }: { build: RoomBuild }) {
  // Reused, not rebuilt: this runs sixty times a second and a fresh array
  // each frame is sixty throwaway allocations a second for nothing.
  const eye = useRef<number[]>([0, 0, 0]);
  useFrame((state, delta) => {
    if (!build.tick) return;
    const { x, y, z } = state.camera.position;
    eye.current[0] = x;
    eye.current[1] = y;
    eye.current[2] = z;
    build.tick(state.clock.elapsedTime, delta, eye.current);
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

/** Climb from whatever was hit to the thing that calls itself pickable. */
function climb(from: Object3D): [Object3D, Pickable] | null {
  let node: Object3D | null = from;
  while (node) {
    const data = node.userData as Partial<Pickable>;
    if (data.pick) return [node, data as Pickable];
    node = node.parent;
  }
  return null;
}

function Scene({
  room,
  builder,
  entries,
  leaks,
  onPick,
  onHover,
  onCross,
  controls,
  onReady,
}: {
  /** Whose look this space wears. The hub wears the true room's. */
  room: RoomId;
  builder: RoomBuilder;
  entries: readonly Pickable[];
  leaks: readonly Leak[];
  onPick: (p: Pickable) => void;
  onHover: (label: string | null) => void;
  onCross?: (room: string) => void;
  controls: React.MutableRefObject<Controls>;
  onReady: (b: RoomBuild) => void;
}) {
  const built = useMemo(() => builder(entries), [builder, entries]);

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
    for (const [i, leak] of leaks.entries()) {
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
  }, [room, leaks, built]);

  const handle = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    // A drag is a look, not a click. Without this, turning to face something
    // also opens whatever happened to be under the pointer when you let go.
    if (controls.current.dragged) return;
    const found = climb(e.object);
    if (found) onPick(found[1]);
  };

  /**
   * What the pointer is over, lifted a centimetre and a half.
   *
   * The rooms were unreadable to a newcomer before this: nothing answered the
   * pointer, so the only way to find out what was clickable was to click the
   * whole room. The lift is small enough that it reads as the object noticing
   * you rather than as an animation.
   */
  const lifted = useRef<{ node: Object3D; y: number } | null>(null);

  const drop = () => {
    const was = lifted.current;
    if (was) was.node.position.y = was.y;
    lifted.current = null;
  };

  /**
   * Hovering, driven by pointer *movement* rather than by enter and leave.
   *
   * This was `onPointerOver` / `onPointerOut` on the group that wraps the
   * whole room, and it made everything in every room twitch. Those two fire
   * per *mesh*, and a pickable thing is a group of ten or twenty meshes — so
   * sliding the pointer two pixels from a curtain fall onto the pelmet beside
   * it fired out-then-over, which dropped the group and lifted it again, once
   * per mesh crossed. Against a wall the lift and drop fought the wall for
   * depth and the whole surface flickered.
   *
   * A move event carries whatever is under the pointer right now, so the only
   * question is whether the *pickable* has changed. Crossing between two
   * meshes of the same object is not a change, and crossing onto a wall is a
   * change to nothing.
   */
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const found = climb(e.object);

    if (!found) {
      // A wall, a floor, a ceiling: something real, and nothing to say about
      // it. Put back whatever was lifted and stop claiming it is clickable.
      if (lifted.current) {
        drop();
        onHover(null);
        document.body.style.cursor = '';
      }
      return;
    }

    const [node, data] = found;
    if (lifted.current?.node === node) return;
    drop();
    lifted.current = { node, y: node.position.y };
    node.position.y += 0.015;
    onHover(data.label);
    document.body.style.cursor = 'pointer';
  };

  const leave = () => {
    drop();
    onHover(null);
    document.body.style.cursor = '';
  };

  // Hovering is a pointer position, not a React concern; and the cursor must
  // not be left as a pointer by a room that unmounts under the mouse.
  useEffect(() => () => {
    document.body.style.cursor = '';
  }, []);

  return (
    <>
      <Lamps lights={built.lights ?? FLAT} />
      {built.glow ? (
        <EffectComposer>
          {/* Only the brightest pixels: candle flames, the bare bulb, the cut
              glass, the water. A threshold low enough to catch a lit wall
              turns the whole room into fog. */}
          <Bloom
            mipmapBlur
            intensity={built.glow.strength}
            luminanceThreshold={0.86}
            luminanceSmoothing={0.3}
          />
          <Vignette eskil={false} offset={0.28} darkness={built.glow.vignette} />
        </EffectComposer>
      ) : null}
      <Air build={built} />
      <Motion build={built} />
      <group onClick={handle} onPointerMove={over} onPointerLeave={leave}>
        <primitive object={built.root} />
      </group>
      <group ref={leakHost} />
      <Walker build={built} controls={controls} onCross={onCross} />
    </>
  );
}

/** Which of the four walking keys a key event means, if any. */
const KEYMAP: Readonly<Record<string, string>> = {
  ArrowUp: 'forward',
  ArrowDown: 'back',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'forward',
  s: 'back',
  a: 'left',
  d: 'right',
};

export function Stage({
  room,
  builder,
  entries,
  leaks = [],
  onPick,
  onCross,
  flat,
  hint,
  children,
}: {
  room: RoomId;
  builder: RoomBuilder;
  /** Everything clickable in this space. */
  entries: readonly Pickable[];
  /** Objects wearing another room's dress. The hub has none. */
  leaks?: readonly Leak[];
  onPick: (p: Pickable) => void;
  /** Walking into a threshold, for the one space that has any. */
  onCross?: (room: RoomId) => void;
  /**
   * Whether this room is an elevation. Passed in rather than read off the
   * build, because the camera type is settled when the Canvas is made and the
   * build does not exist yet at that point.
   */
  flat?: boolean;
  hint?: string;
  /** The HUD. Floated over the room rather than laid out beneath it. */
  children?: React.ReactNode;
}) {
  const [, setBuild] = useState<RoomBuild | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const controls = useRef<Controls>({
    keys: new Set(),
    yaw: 0,
    pitch: 0,
    dragged: false,
    nudge: 0,
  });

  useEffect(() => {
    const c = controls.current;
    const onDown = (e: KeyboardEvent) => {
      const which = KEYMAP[e.key];
      if (!which) return;
      // Walking the room must not also scroll the page out from under it.
      e.preventDefault();
      c.keys.add(which);
    };
    const onUp = (e: KeyboardEvent) => {
      const which = KEYMAP[e.key];
      if (which) c.keys.delete(which);
    };
    // A key held down when the tab loses focus would otherwise walk forever.
    const onBlur = () => c.keys.clear();
    window.addEventListener('keydown', onDown, { passive: false });
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
      c.keys.clear();
    };
  }, []);

  // Drag to look. Tracked in a ref so a turn costs no renders.
  const pressed = useRef<{ x: number; y: number } | null>(null);
  const start = useRef({ yaw: 0, pitch: 0 });

  const onPointerDown = (e: React.PointerEvent) => {
    pressed.current = { x: e.clientX, y: e.clientY };
    start.current = { yaw: controls.current.yaw, pitch: controls.current.pitch };
    controls.current.dragged = false;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const from = pressed.current;
    if (!from) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    // Four pixels of slack, or an ordinary click on a small object reads as a
    // drag and the object never opens.
    if (!controls.current.dragged && Math.hypot(dx, dy) < 4) return;
    controls.current.dragged = true;
    if (flat) {
      // Drag the drawing past you, the way you would slide a sheet of paper.
      controls.current.nudge += (from.x - e.clientX) * 0.012;
      pressed.current = { x: e.clientX, y: e.clientY };
      return;
    }
    controls.current.yaw = start.current.yaw - dx * 0.004;
    controls.current.pitch = MathUtils.clamp(start.current.pitch - dy * 0.0022, -0.5, 0.5);
  };

  const release = () => {
    pressed.current = null;
    // Cleared on the next frame: the click that ends a drag has not fired yet.
    requestAnimationFrame(() => {
      controls.current.dragged = false;
    });
  };

  return (
    <div
      className="fixed inset-0 cursor-grab select-none overflow-hidden active:cursor-grabbing"
      onWheel={(e) => {
        controls.current.nudge -= Math.sign(e.deltaY) * 0.5;
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerLeave={release}
    >
      <Canvas
        orthographic={flat}
        camera={flat ? { near: -50, far: 200, zoom: 1 } : { fov: 58, near: 0.1, far: 400 }}
        gl={{ antialias: true }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <Scene
            room={room}
            builder={builder}
            entries={entries}
            leaks={leaks}
            onPick={onPick}
            onHover={setHover}
            onCross={onCross as ((room: string) => void) | undefined}
            controls={controls}
            onReady={setBuild}
          />
        </Suspense>
      </Canvas>
      {/* The HUD sits in the same stacking context as the canvas and lets the
          pointer through except where a control actually is, so floating a
          panel over the room never costs you the room underneath. */}
      <div className="pointer-events-none absolute inset-0">{children}</div>

      {/* What the pointer is on, named. Centre-bottom, where the eye already
          is when it is hunting for something to click. */}
      {hover ? (
        <p className="over pointer-events-none absolute bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap px-3.5 py-1.5 text-[0.72rem] smallcaps uppercase tracking-wide text-[var(--accent)]">
          {hover}
        </p>
      ) : null}

      {/* An empty hint means a space with nothing to be told: the prologue
          passes one, because a room you cannot walk in must not print
          instructions for walking. */}
      {hint === '' ? null : (
        <p className="over-text pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-center text-[0.6rem] smallcaps uppercase opacity-50">
          {hint ??
            (flat
              ? 'A and D, arrows or scroll to read along \u00b7 click a panel'
              : 'WASD or arrows to walk \u00b7 drag to look \u00b7 click to examine')}
        </p>
      )}
    </div>
  );
}
