# The Unobserved Hour

A murder mystery in five rooms, for the browser.

A man is found dead in his own conservatory at 12:20 at night, during a small
soirée at his house. Four people were in the house, and all four lie — not
wholesale, but in parts, and each for a different reason. The job is not to
catch a liar. Everyone is a liar. The job is to work out which specific claims
are false, and what the true shape of the evening was underneath them.

You are never told when he died.

## Playing it

```
npm install
npm run dev
```

All six spaces are built. You begin in the entrance hall, which has five doors
in it; walk into one and you are in that account of the evening.

| | |
|---|---|
| Walk | `W` `A` `S` `D` or the arrow keys, or scroll |
| Look | drag |
| Examine | click — anything that lifts under the pointer can be clicked |
| Case book | `J` |
| Playbook | `P` |
| Back to the hall | `Esc`, or the button |

There is no room switcher, and that is deliberate: a row of tabs made the game
read as a website with a 3D widget in it.

The Corridor of Figures is the exception to all of the above. It is an
elevation under an orthographic camera rather than a space: you pan along it
with `A` and `D` and you cannot turn, because it is a drawing and a drawing
has to be looked at square on.

| Layer | File | What it is |
|---|---|---|
| Model | `src/game/mystery.ts` | Truth, claims, clues, findings, leaks. Canonical. |
| Content | `src/game/people.ts`, `src/game/discovery.ts` | Case notes, testimony, the look and take of every clue |
| Rules | `src/game/citation.ts` | proven / thin / unfounded |
| State | `src/game/store.ts` | Only what the player did; the rest is selectors |
| Stage | `src/three/Stage.tsx` | One Canvas, the walker, the dressing, picking, the lights |
| Spaces | `src/three/rooms/*` | A builder each, plus `common.ts` for the hall |
| View | `src/ui/*` | App, Room, Journal, Playbook, Ending |

A room is a pure function from its clickable entries to a `RoomBuild`: geometry,
where the camera may walk, its own lighting, and an optional `tick` for whatever
moves in it. That is why they can be tested headless, and they are.
| Door | `middleware.ts` | The free password gate. `GAME_PASSWORD` in Vercel only |

`npm test` runs 92 tests. They are not there to check the code runs — they are
there to check the *mystery* works: that it is solvable, that the chokepoints
choke, that no clue is unreachable, and that no leak claims a witness the house
does not physically permit.

### Not yet built

- **Audio.** `src/engine/audio.ts` expects `public/audio/*.webm`, which do not
  exist yet. Nothing breaks without them; the rooms are simply silent.
- **The 3D.** `src/engine/dress.ts` is written and unused until meshes land.
- **Models and paintings.** See `CREDITS.md` for the licence rules and the
  empty rows waiting to be filled.

## Design

Five playable rooms, each in a completely different aesthetic. One of them —
the soirée — is the house as it actually was. The other four are *accounts* of
that evening, each narrated by one suspect and rendered in their own world:
a mythological hall, a desert of veiled faces, a flat painted corridor, and an
interrogation room with one bulb.

Twelve objects exist in all five rooms, re-dressed. A champagne flute is a
bronze goblet, a sealed water flask, a painted cup, a whisky tumbler. Because
the player handles the same object in four rooms, a **leaked** object — one
wearing the wrong room's clothes — is recognised instantly without being taught.
A leak means the narrator of that room was present in a scene belonging to
another. Leaks run one way, and exactly one object in the whole game was
planted.

Every finding in the diary must cite its evidence, which makes a correct guess
literally unenterable. The accusation is a sentence rather than a name — who,
where, when, proven by — across 2,352 combinations.

## Design boards

`docs/` holds the design work. Each board is a self-contained HTML file; open it
in a browser, no build step.

| Board | What it covers |
| --- | --- |
| `reference-board.html` | Palette, cast, ground-truth timeline, per-room light and post recipes |
| `character-turntable.html` | Live 3D cast study — cel shading, outlines, procedural motion |
| `evidence-matrix.html` | Ground truth against each suspect's claims, the three paths, difficulty levers |
| `room-dressing.html` | Hall and soirée elevations, object ledgers, the public-domain artwork manifest |
| `five-dresses.html` | Desert, corridor and interrogation rooms, plus the morph matrix |
| `veyle-plans.html` | Two floor plans on a shared grid, with overlay and sightlines |
| `prop-turntable.html` | Live 3D props shown in all five room dresses |

## Stack

React Three Fiber on Three.js, TypeScript in strict mode, Vite, Tailwind for
2D UI only, zustand for game state, `postprocessing` for the per-room effect
stacks. Howler for audio beds, `@use-gesture/react` for the plan overlay.
Dev-only: vitest for the mystery solvability proof, leva for live tuning,
`@gltf-transform/cli` for the asset pipeline. Every version pinned exactly.

## Deploying

Deploys to Vercel as a static bundle: `vercel.json` sets the build command,
the output directory, the SPA rewrite and the cache headers, so there is
nothing to configure in the dashboard except one thing.

**Set `GAME_PASSWORD` in the Vercel project's environment variables.** It is
the only piece of configuration the game has, it is never in this repository,
and while it is unset the door stands open — which is what makes `vite dev`
and `vite preview` work locally without ceremony, and what would make a
deployment public by accident. `middleware.ts` runs at the edge, so a visitor
without the word is never sent the HTML, the bundle or the artwork.

```bash
npm install
npm run dev
```

## Artwork

**No generated imagery is used anywhere in this project**, and none ever will
be. Every image was supplied by the owner.

There is no statuary. The Hall of the Nine was nine carved figures on plinths
and is now nine framed gods, each lit from below and named on a brass plate —
the count is the clue. Two more hang in the Long Room. They are in
`public/paintings/` and documented in `docs/paintings.md`.

The seven Major Arcana the prologue turns are in `public/cards/`, documented
in `docs/cards.md`. Both notes files live in `docs/` rather than beside the
images, because everything under `public/` is served at a public URL and those
notes explain the puzzle.

## Branches

`storyline` holds an earlier and now superseded direction, in which the player
turns out to be the killer. It is kept for reference. The canon is this branch.

## Status

Scaffold and design only. No game code yet. The next step is `src/game/mystery.ts`
— the truth table, the leak ledger and the fourteen clues as typed data — with a
vitest solvability proof on top of it.
