# The Unobserved Hour

A murder mystery in five rooms, for the browser.

A man is found dead in his own conservatory at 12:20 at night, during a small
soirée at his house. Four people were in the house, and all four lie — not
wholesale, but in parts, and each for a different reason. The job is not to
catch a liar. Everyone is a liar. The job is to work out which specific claims
are false, and what the true shape of the evening was underneath them.

You are never told when he died.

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

Deploys to Vercel as a static bundle.

```bash
npm install
npm run dev
```

## Artwork

No generated imagery is used anywhere in this project. The paintings in the
mythological hall are named, attributed public-domain works, listed with their
holding museums in `docs/room-dressing.html`. Statuary is modelled or sourced
from CC0 museum scans rather than photographed, because a photograph of a
sculpture carries its own copyright even when the marble does not.

## Branches

`storyline` holds an earlier and now superseded direction, in which the player
turns out to be the killer. It is kept for reference. The canon is this branch.

## Status

Scaffold and design only. No game code yet. The next step is `src/game/mystery.ts`
— the truth table, the leak ledger and the fourteen clues as typed data — with a
vitest solvability proof on top of it.
