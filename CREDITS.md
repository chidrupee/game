# Credits and licences

This is a private, non-commercial game. Nothing here cost anything, and nothing
here is licensed in a way that asks for money. What some of it asks for is a
name, and this file is where those names go.

Fill a row in as each asset actually lands. An empty row is a reminder that
something is in the build without a provenance, which is the only licence
problem this project can realistically create.

## The rule of thumb

| Licence | What it wants | Where it is safe |
|---|---|---|
| **CC0 / Public Domain** | nothing | anywhere, forever |
| **CC BY** | the creator's name, below | anywhere, with the row filled in |
| **CC BY-NC** | a name, and no selling | fine — this game is private |
| **CC BY-NC-SA** | a name, no selling, **and share-alike** | fine here, but see the note |

**The share-alike note.** `src/engine/dress.ts` strips every imported material
and re-dresses the mesh in the room's own look. That is plausibly a derivative
work, so a ShareAlike model pulls ShareAlike onto what comes out the other end.
It changes nothing about shipping this privately. It does mean a ShareAlike
asset can never quietly become part of something relicensed later, so where a
CC0 model will do the job, prefer the CC0 model — Smithsonian Open Access,
Poly Haven and Quaternius are all CC0 and ask for nothing at all.

## Paintings

All seven are public domain; every painter died before 1920. A photograph of a
flat painting adds no new copyright, so the reproductions are free too.

| Work | Painter | Hangs in |
|---|---|---|
| Dante and Virgil in Hell | William-Adolphe Bouguereau | hall |
| Charon Crossing the Styx | Joachim Patinir | hall |
| Sisyphus | Titian | hall |
| Prometheus Bound | Peter Paul Rubens | hall |
| Hercules and the Hydra | Gustave Moreau | hall |
| Orpheus | Gustave Moreau | hall |
| Perseus and Andromeda | Frederic Leighton | hall |

No artwork in this game is machine-generated. That is a standing constraint,
not a preference.

The files themselves are not in this repository. `public/paintings/README.md`
lists what to download and where each one hangs; until they are there, the
frames in the hall hang with a plate naming the work that belongs in them,
which is the correct state of an empty frame.

## Models

Every model in the game so far is built in code, in `src/three/rooms/`, and
owned by nobody. That includes the statues in the hall: the museum scans that
would have suited them are CC BY-NC-SA, and the ShareAlike arm travels into
whatever the dresser does to them, which `src/engine/dress.ts` does a lot of.

| Asset | Source | Licence | Creator | Credited |
|---|---|---|---|---|
| All room geometry | built in `src/three/rooms/` | n/a | — | n/a |

## Audio

| Bed or foley | Source | Licence | Creator | Credited |
|---|---|---|---|---|
| _(none yet)_ | | | | |

## Code

Three.js, React Three Fiber, Drei, Postprocessing, Zustand, Tailwind, Vite,
Howler, Vitest, Leva and `@gltf-transform/cli` are all MIT or similarly
permissive, and are listed in `package.json` with exact versions. Blender, if
it is used for the statues, is GPL — which binds Blender itself, not the meshes
that come out of it.
