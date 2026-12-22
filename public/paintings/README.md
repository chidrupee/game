# The seven paintings

These files are **not** in the repository, and the game runs without them: each
frame in the Hall of the Nine hangs with a plate naming the work that belongs
in it. Drop the files in here and the plates become paintings on the next load.

| File | Work | Painter | Died |
|---|---|---|---|
| `charon.jpg` | Charon Crossing the Styx | Joachim Patinir | 1524 |
| `dante.jpg` | Dante and Virgil in Hell | William-Adolphe Bouguereau | 1905 |
| `sisyphus.jpg` | Sisyphus | Titian | 1576 |
| `prometheus.jpg` | Prometheus Bound | Peter Paul Rubens | 1640 |
| `hydra.jpg` | Hercules and the Hydra | Gustave Moreau | 1898 |
| `orpheus.jpg` | Orpheus | Gustave Moreau | 1898 |
| `perseus.jpg` | Perseus and Andromeda | Frederic Leighton | 1896 |

Every painter died before 1920, so all seven works are in the public domain
worldwide, and a straight photograph of a flat painting adds no new copyright
of its own. Wikimedia Commons is the easiest source. Around 1200 px on the long
edge is plenty — they hang three metres up and the player never gets closer
than about two metres.

## The one rule

**No artwork in this game is machine generated, ever.** An empty frame is the
correct state of a frame whose painting has not been downloaded yet. If a file
is missing, leave it missing.

The exact aspect ratios are declared in `src/three/paintings.ts` so each frame
is cut to its picture; if a scan you find is cropped differently, change the
`ratio` there rather than stretching the image.

These are also the only textures in the game the dresser does not touch. Every
other surface is stripped and re-tinted in the room's palette on load, which on
a painting would mean recolouring a Titian to match the marble.

## The gods

Every statue in this house is now a painting. The Hall of the Nine carries
nine framed gods round the fountain, each with its name on a brass plate, and
the count is the clue: nine paintings for nine drowned men. She hung gods
where the names should have been.

| File | Plate | Why it is on that wall |
|---|---|---|
| `poseidon.png` | Poseidon | The sea. The one that took them |
| `zeus.png` | Zeus | Authority, and the storm |
| `nyx.webp` | Nyx | Night, which is the hour it happened in |
| `athena.png` | Athena | The one who plans it beforehand |
| `hades.png` | Hades | Lord of the dead, at the head of the hall, facing the fountain |
| `demeter.png` | Demeter | Grief that will not thaw |
| `artemis.webp` | Artemis | The hunt, and the thing hunted |
| `aphrodite.png` | Aphrodite | What a marriage is for |
| `dionysus.png` | Dionysus | The decanter, and who filled it |
| `hermes.webp` | Hermes | Spare, for the Long Room: messenger, and the god of thieves |

The nine on the wall are Hades, Poseidon, Zeus, Nyx, Athena, Demeter,
Artemis, Aphrodite and Dionysus. Ares and Hermes are spares for the Long Room.

Seven of the files arrived as cutouts on flat white. The white has been
flood-filled out from the edges rather than keyed globally, so white *inside*
the artwork — Athena's robes, Demeter's furs — survives, and every figure now
sits on whatever ground the frame gives it.
| `ares.webp` | Ares | Spare: doing it, rather than arranging it |

Supplied by the owner of this project. None of it is generated.
