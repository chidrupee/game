# The paintings

**Every statue in this house is a painting.** There are no carved figures left
in the game: the Hall of the Nine, which was nine bowed statues on plinths,
is now nine framed gods.

These files were supplied by the owner of this project. The art is from the
video game *Hades*.

## The nine on the wall

They hang round the fountain in the Hall of the Nine, each lit from below by
its own brass lamp and named on a brass plate under it. **The count is the
clue:** nine paintings for nine drowned men. She hung gods where the names
should have been, and she has never explained it.

| File | Plate | Why it is on that wall |
|---|---|---|
| `hades.png` | Hades | Lord of the dead. At the head of the hall, facing the fountain — and half again the size of the other eight |
| `poseidon.png` | Poseidon | The sea. The one that took them |
| `zeus.png` | Zeus | Authority, and the storm |
| `nyx.webp` | Nyx | Night, which is the hour it happened in |
| `athena.png` | Athena | The one who plans it beforehand |
| `demeter.png` | Demeter | Grief that will not thaw |
| `artemis.webp` | Artemis | The hunt, and the thing hunted |
| `aphrodite.png` | Aphrodite | What a marriage is for |
| `dionysus.png` | Dionysus | The decanter, and who filled it |

There is a **tenth frame**, hung apart from the rest and facing them, with
nothing in it and no plate under it. Nobody in the game remarks on it.

## The two spares

These hang in the Long Room, which is the real house rather than anybody's
account of it — so they hang as ordinary pictures: no lamp, no plate, nothing
to say they are anything but what a shipowner buys.

| File | Plate | Why |
|---|---|---|
| `ares.webp` | Ares | Doing it, rather than arranging it |
| `hermes.webp` | Hermes | Messenger, and the god of thieves — and he is the one that hangs a half inch out of true, with Sheet 1 of the plans pushed in behind him |

## The one rule

**No artwork in this game is machine generated, ever.** An empty frame is the
correct state of a frame whose file is missing. If a file is missing, leave it
missing — the room still builds, the frame hangs with its gesso ground, and
nothing is invented to fill it.

## How they are hung

The files are **cutouts with transparency**, not rectangular canvases, so a
frame is not cut to the picture. Each frame carries a dark gesso ground and
the figure is fitted inside it at its own aspect ratio, with a constant margin
and a deeper one at the foot where the plate is read from. Hanging a cutout
with no ground behind it puts a god-shaped hole in the wall.

Frame size follows the shape of the picture rather than one portrait format
for all nine. Poseidon is half as tall as he is wide and Nyx is the other way
about; a fixed tall frame left the wide ones floating in two square metres of
empty ground.

Seven of the files arrived as cutouts on flat white. The white has been
**flood-filled out from the edges** rather than keyed globally, so white
*inside* the artwork — Athena's robes, Demeter's furs — survives.

## Sizes

The four `.webp` files are about 1080 px on the long edge; the seven `.png`
files are 440–710 px. In the hall the paintings are life-size on a wall you
walk up to, so the small ones go soft if you get close. Larger versions of the
seven would hold up better.

These are the only textures in the game the dresser does not touch. Every
other surface is stripped and re-tinted in the room's palette on load, which
on a painting would mean recolouring it to match the marble.

---

*This file lived beside the paintings in `public/paintings/` and was moved here. Everything in `public/` is copied into `dist/` verbatim and served at a public URL, so a notes file next to the assets is a notes file on the internet — and this one explains what the count of the paintings means.*
