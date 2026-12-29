/**
 * One object, lifted out of its room and put under a light.
 *
 * The rooms are dark on purpose and the things in them are small on purpose —
 * a curtain cord coiled on a floor is a curtain cord, not a label. But the
 * game then asks the player to reason from exactly those objects, and reading
 * a four-line paragraph about a knot while squinting at nine pixels of rope
 * across a lit room is not examining anything.
 *
 * So examining an object brings it here: the same mesh, out of the same
 * builder, wearing the same room's dress, alone on a dark ground and filling
 * the frame. Nothing is re-modelled and nothing is faked — it is the object,
 * close.
 *
 * ## How it finds the thing
 *
 * It runs the room's own builder and takes the subtree that calls itself the
 * object we want. That is wasteful on the face of it — a whole room built to
 * show one cup — but it is the only way to be sure the close-up is the same
 * geometry the player clicked, and it happens once, when a card opens, on a
 * machine that is otherwise doing nothing.
 *
 * The clone is detached from the room's transforms and re-centred on its own
 * bounding box, so an object that sits at the far end of a thirty-metre hall
 * arrives at the origin like everything else.
 */

import { useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Box3, Group, Object3D, Sphere, Vector3 } from 'three';
import { dress, undress } from '@/engine/dress';
import type { ObjectId, RoomId } from '@/game/mystery';
import { OBJECT_NAMES, objectsIn } from '@/game/discovery';
import { builderFor } from './rooms';
import { disposeBuild, type Lights, type Pickable } from './kit';

/** The lens. Long enough not to distort, wide enough to hold a couch. */
const FOV = 34;

/** Pull the subtree that calls itself `want` out of a built room. */
function extract(root: Object3D, want: ObjectId): Object3D | null {
  let found: Object3D | null = null;
  root.traverse((node) => {
    if (found) return;
    if ((node.userData as { pick?: string }).pick === want) found = node;
  });
  return found;
}

/** The object, centred, scaled to a sensible size, and turning very slowly. */
function Piece({ node, spin }: { node: Object3D; spin: boolean }) {
  const holder = useRef<Group>(null);

  useFrame((_, delta) => {
    if (spin && holder.current) holder.current.rotation.y += delta * 0.22;
  });

  return (
    <group ref={holder}>
      <primitive object={node} />
    </group>
  );
}

function Lamps({ lights }: { lights: Lights }) {
  return (
    <>
      <ambientLight intensity={lights.ambient} color={lights.ambientColour ?? 0xffffff} />
      <directionalLight
        color={lights.key.colour}
        intensity={lights.key.intensity}
        position={[2.2, 3.4, 2.6]}
      />
      {lights.rim ? (
        <directionalLight
          color={lights.rim.colour}
          intensity={lights.rim.intensity}
          position={[-2.6, 1.2, -2.2]}
        />
      ) : null}
    </>
  );
}

export function Closeup({
  room,
  object,
  spin = true,
}: {
  room: RoomId;
  object: ObjectId;
  spin?: boolean;
}) {
  const built = useMemo(() => {
    const builder = builderFor(room);
    if (!builder) return null;
    const entries: Pickable[] = objectsIn(room).map((id) => ({
      pick: id,
      label: OBJECT_NAMES[id][room],
    }));
    return builder(entries);
  }, [room, object]);

  const prepared = useMemo(() => {
    if (!built) return null;
    const node = extract(built.root, object);
    if (!node) return null;

    // Off the room's tree and into its own, so none of the room's placement
    // comes with it. Cloned rather than moved: the built room is disposed on
    // the way out, and disposing a tree one of whose branches is on screen is
    // how you get a black rectangle.
    const piece = node.clone(true);
    piece.position.set(0, 0, 0);
    piece.rotation.set(0, 0, 0);
    piece.scale.copy(node.scale);
    piece.updateMatrixWorld(true);

    /**
     * Centred on its own bounds, and then the *camera* is moved to fit it.
     *
     * Scaling the object to a unit size was the first attempt and it did not
     * survive contact with the dresser, which adds an inverted-hull outline
     * as a child and re-measures nothing: a cigarette end came out the size
     * of a cigarette end and a twenty-six-metre ceiling came out a sliver.
     * Fitting the camera leaves the geometry exactly as the room built it,
     * which is the whole promise of this view.
     */
    const box = new Box3().setFromObject(piece);
    const centre = box.getCenter(new Vector3());
    const ball = box.getBoundingSphere(new Sphere());
    const holder = new Group();
    piece.position.sub(centre);
    holder.add(piece);

    const radius = Math.max(ball.radius, 0.02);
    // How far back a 34-degree lens has to stand to hold a sphere of this
    // radius, with a little air round it.
    const distance = (radius / Math.sin((FOV / 2) * (Math.PI / 180))) * 1.12;
    // A raised three-quarter view. Level, the camera sees a flat object
    // edge-on, and half the things in this game are flat: a ceiling, a drain,
    // a map drawn in sand, a plan sheet.
    const dir = new Vector3(0.52, 0.47, 0.71).normalize().multiplyScalar(distance);

    return { holder, lights: built.lights, at: dir, distance };
  }, [built, object]);

  // Dressed in the room's own look, and freed on the way out. The whole room
  // is built to get one object, so the whole room has to be disposed.
  useLayoutEffect(() => {
    if (!prepared || !built) return;
    dress(prepared.holder, room);
    return () => {
      undress(prepared.holder);
      disposeBuild(prepared.holder);
      disposeBuild(built.root);
    };
  }, [prepared, built, room]);

  if (!prepared) return null;

  const lights: Lights = prepared.lights ?? {
    ambient: 0.5,
    key: { colour: 0xfff0d8, intensity: 0.7, at: [2, 3, 2] },
  };

  return (
    <Canvas
      // No alpha: the sheet behind it supplies the ground, and a transparent
      // canvas over a gradient makes the toon bands fringe.
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
      /**
       * A raised three-quarter view, not a level one.
       *
       * Level, the camera sees a flat object edge-on: the painted ceiling is
       * an eleven-by-twenty-six-metre plane, and examining it showed a bright
       * sliver four pixels tall. Half the things in this game are flat — a
       * ceiling, a drain, a map drawn in sand, a plan sheet — so the close-up
       * has to look *down* on them as well as at them.
       *
       * The distance is set so a normalised object (radius 1) fits inside a
       * 34-degree field with a little air: 1 / sin(17 degrees) is about 3.4,
       * and this stands a shade further back than that.
       */
      camera={{
        fov: FOV,
        position: [prepared.at.x, prepared.at.y, prepared.at.z],
        // Clipping planes sized to the object, or a cigarette end at 8 cm is
        // inside the near plane and a thirty-metre wall is past the far one.
        near: prepared.distance / 100,
        far: prepared.distance * 12,
      }}
      onCreated={({ camera }) => {
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
      }}
    >
      {/* Lit harder than the room it came from. A room is lit to be
          atmospheric and a thing on a bench is lit to be seen, and the whole
          reason for this view is the second one. */}
      <Lamps
        lights={{
          ...lights,
          ambient: Math.min(1, lights.ambient * 0.6 + 0.62),
          ambientColour: 0xfff4e4,
          key: { ...lights.key, intensity: Math.min(1, lights.key.intensity * 0.5 + 0.55) },
        }}
      />
      <Piece node={prepared.holder} spin={spin} />
    </Canvas>
  );
}
