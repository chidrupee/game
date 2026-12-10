# The Unobserved Hour — gameplay

The shape of the game, beat by beat. This is the design document; the code
follows it, not the other way round.

## What changed, and why

The game was five rooms you could enter in any order, with sixteen clues
scattered across them and a case book you could open at any point. It worked
as a system and it did not work as a story. Nothing had a reason to happen
before anything else, so nothing built. You were shopping.

So: **one path, forward, with the door behind you left open.** You may always
walk back into a room you have been in — the case book needs you to, because
proving a finding means going back for the thing you did not understand the
first time. You may not walk ahead. The next account opens when the last one
has told you what it is for.

This costs the game its "go anywhere" promise and buys it an argument that
develops. That is the trade, and it is the right way round.

---

## The spine

| | Where | Whose account | What it is for |
|---|---|---|---|
| **Prologue** | The Conservatory | nobody | The death, and the four faces |
| **Act I** | The Long Room | nobody — the true room | What actually happened, before anybody describes it |
| **Act II** | The Hall of the Nine | Theodora | The composed version |
| **Act III** | The Hundred Mile Table | Ocampo | The notation — you learn to read |
| **Act IV** | The Corridor of Figures | Austra | The version you can only now read |
| **Act V** | One Bulb, One Table | Rauch | The version given under pressure |
| **Finale** | The Long Room, again | — | The case, laid out and signed |

The order is not arbitrary. Theodora's hall is the most public and the most
composed, so it is the one that looks most like the truth and is the easiest
lie to swallow first. Ocampo's desert teaches the notation. Austra's corridor
cannot be read until you have learned it, so it must come after. Rauch is last
because his room is an interrogation and an interrogation is only frightening
once you know enough to be dangerous in it.

The entrance hall stays as the spine between acts. Its five doors are there
from the start, but only the ones you have earned will open; the rest are shut
and say so when you try them. You can see how much house is left.

---

## Prologue — The Conservatory

**Nothing is interactive. The player has not started playing yet.**

Glass roof, rain on it from above, the sound of it. Auguste Veyle is on the
floor under the glass. The camera does one slow move — in, and then down — and
stops. No HUD, no case book, no hints.

Then four portraits, one at a time, each held for a beat:

- **Theodora Veyle**, his wife. *Nineteen guests, and she counted them twice.*
- **Nestor Ocampo**, his partner. *Owed everything he had to a man he was suing.*
- **Austra Belrose**, who painted the house. *Had a key she had not given back.*
- **Dr Emil Rauch**, his physician. *Was paid, a fortnight ago, to say nothing.*

Close on: *Four accounts of the evening. Not one of them is true all the way
through.*

Then the Long Room.

**On the portraits.** They are real public-domain paintings, as everything on
a wall in this game is — never generated, never a photograph of a living
person. Four portraits in four different hands, which also does the work of
telling you these are four different kinds of person. I need you to pick them;
see *Open questions*.

---

## Act I — The Long Room

The only room nobody is lying about. You are in it before anyone has had the
chance to describe it to you, which is the whole point: everything you see
here is the measure you will hold the other four against.

**The paintings.** The long wall carries real paintings, hung properly. This
is where the canvases finally belong — the Hall of the Nine was the wrong room
for them, because the hall is Theodora's account and anything in it is
suspect. Here they are simply what is on the wall.

**Behind one of them: the ground-floor plan.** You take a painting off its
hook and the plan is behind it, folded against the plaster. It is the first
half of the Veyle plans and it is useless on its own — the ground floor shows
the conservatory, the terrace and the Long Room, and it does not show the
service stair, because the service stair is on the other sheet. The second
sheet is in Act V. The two of them together are the heart of the case.

**Also here:** the nineteen counted glasses and the twentieth on the piano
lid, half full and still. The couch holding the shape of two people. The burnt
candle, which is how you get the hour.

**The act closes** when you hold the plan and the candle. The hall then opens
Theodora's door.

---

## Act II — The Hall of the Nine (Theodora)

Marble, nine bowed statues, a fountain with no outlet. The grandest room in
the game and the most composed account in it.

Her version has no window in it — `aperture` is the object her account drops.
Nothing can be seen in or out of the room she built, which is exactly what she
needs to be true.

**You learn:** where she says she was, and the first thing that does not fit.
**The leak:** something belonging to another room is standing in hers.
**Closes on:** the first finding you can actually prove.

---

## Act III — The Hundred Mile Table (Ocampo)

Sand to the horizon on three sides and a wall on the fourth. Everyone's face
is covered. The trunks are cut with writing.

**This is the lesson.** The marks are a notation — one for a person, one for a
place, one for an hour, and the order carries the meaning. Reading them is not
a clue; it is a skill, and the rest of the game is gated on it. You cannot
leave this act without it.

**Closes on:** you can read.

---

## Act IV — The Corridor of Figures (Austra)

A drawing, not a room: one wall, square on, read left to right. Figures with
bodies and no faces, and under every panel a line of the marks you just
learned.

Now they say something. What they say is not what Austra says.

**Closes on:** the contradiction between the painted record and her testimony.

---

## Act V — One Bulb, One Table (Rauch)

One hard light, a steel table, two chairs, and the dark past the light. The
only room in the game with another person in it who is talking to you.

**The second plan sheet is here**, in what is on the table. With the sheet from
Act I it gives you the sightline: from the service stair you can see into the
conservatory. That is what makes the unobserved hour observed, and it is what
the whole case turns on.

**Closes on:** every finding is now provable.

---

## Finale — The Long Room

Back where you started, and it looks different, which is the only payoff this
kind of game can honestly offer.

The case book opens to the sentence: **who**, **where**, **when**, and **what
proves it**. You sign it. The house tells you what happened.

---

## What stays

- **The morph.** Twelve objects exist in all five rooms, re-dressed. The same
  object is a champagne flute here and a steel flask there. This is the best
  idea in the game and the sequence makes it stronger, not weaker: by Act V
  you have seen the same twelve things four times and you know them.
- **Leaks.** An object wearing the wrong room's clothes means the narrator of
  that room was somewhere they say they were not.
- **Citation.** A finding is not proven by selecting it; it is proven by
  handing it evidence. Proven, thin, or unfounded. This is the game.
- **The accusation.** Four parts, and you can be right about three of them.

## What goes

- Entering any room at any time. Doors open in order.
- The case book showing every finding from minute one. A finding appears when
  the act that raises the question has been played.
- Clues that exist only because a room needed a twelfth thing in it. Every
  clue now belongs to an act and has a job in it.

---

## Open questions

1. **The four portraits.** Real public-domain works, four different hands. I
   cannot download them from here — the asset hosts are blocked — so this is
   yours. Tell me the four and I will hang them and write the credits.
2. **Can you revisit a finished act?** I have assumed yes, because proving
   findings needs it. Say if you would rather each act close behind you.
3. **How long is the prologue?** I have it at about forty seconds. It can be
   skippable after the first time.
4. **Does Rauch speak aloud?** Act V is the only room with a person in it. If
   he talks, that is the one place the game would want a voice, and audio is
   still deferred.

## Known faults in the Long Room

Found while looking at it for this document, since it is now Act I and the
first room anybody sees:

- **Fixed.** The "glittery lights" were dust motes bright enough to trip the
  room's bloom pass. Dimmed and warmed; they read as dust now.
- **Fixed.** A dark wedge across the ceiling was the cold rim light — the
  moonlight-through-the-windows one — catching the ceiling plane and reading
  as a hole in the roof. Rim lowered and dropped below the cornice.
- **Open.** The couch, the piano and the velvet falls are blocks. The curtains
  have chunky pelmets on top so they read as columns rather than fabric. This
  room needs a modelling pass before it can be the room the game opens in.
- **Open.** The chandelier is lit but far away on arrival, so the first thing
  you see is not the thing the room is named for.
