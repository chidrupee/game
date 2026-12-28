# The cards

The seven Major Arcana the prologue turns, cut from a single contact sheet of a
gold-on-black line deck.

| File | Card | Who it is |
|---|---|---|
| `moon.png` | ⅩⅧ The Moon | Halvard Sunde |
| `empress.png` | Ⅲ The Empress | Théodora Veyle |
| `hierophant.png` | Ⅴ The Hierophant | Dr Emil Rauch |
| `magician.png` | Ⅰ The Magician | Nestor Ocampo |
| `high-priestess.png` | Ⅱ The High Priestess | Austra Belrose |
| `star.png` | ⅩⅦ The Star | Maren Lindqvist |
| `hanged-man.png` | ⅩⅡ The Hanged Man | Father Sébastien Moreau |
| `back.png` | — | The reverse, for the turn |

**Provenance.** Supplied by the owner of this project from a deck they chose.
None of it is generated. It is a modern deck rather than a public-domain one,
so it is fine for a private game played between two people and would need
clearing — or replacing with Rider–Waite–Smith, which is out of copyright —
before this was ever made public.

Cut from the sheet at 134×240 and resampled ×3, so each file is 402×720.

---

*This file lived beside the cards in `public/cards/` and was moved here. Everything in `public/` is copied into `dist/` verbatim and served at a public URL, so a notes file next to the assets is a notes file on the internet — and this one explains what the count of the paintings means.*

## How they are cut

All eight come off one contact sheet — a 5 × 5 grid on a 736 × 1250 image.
The grid, measured rather than eyeballed, as (first, last) inclusive:

| | |
|---|---|
| Columns | `(0,141) (148,290) (296,438) (445,587) (594,735)` |
| Rows | `(0,244) (251,495) (502,747) (754,998) (1005,1249)` |

They were found by looking for the **white gutters between** the cards rather
than for the dark of the cards themselves. A darkness test cuts the rounded
corners off every one of them, because at the very edge of a card most of the
column is white — which is how the first cut came to have all four corner
ornaments sliced in half.

Each card is then resampled ×4 with LANCZOS and given an unsharp pass sized to
the resample, and masked with a rounded rectangle so the white outside the
corners becomes transparency rather than four white nubs on a dark page.

## On the resolution

**Each card is about 143 × 245 true pixels**, and that is the whole of what
exists: Pinterest's `originals` variant of this pin is the same 736 × 1250
file as the one it serves in the page.

Sharpening puts edges back where the resample lost them. It does not invent
detail, and nothing will. The card is displayed at 13.5rem rather than larger
precisely because of this — at 216 CSS px it is already a blow-up of about
one and a half, and on a 2× screen nearer three.

**A genuinely crisp card needs a bigger source image.** If a higher-resolution
sheet turns up, the grid above is proportional and the cut is the same.
