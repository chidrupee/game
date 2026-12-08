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
