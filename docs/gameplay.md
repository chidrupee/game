# Nine Fathoms — gameplay

The shape of the game, beat by beat. The story is in `story.md`; this is how it
is played. The code follows this.

**What the game is, in one line:** six attempted murders and one that worked,
and your job is telling them apart.

## The rule

**One path, forward, with the door behind you left open.** You may always walk
back into a room you have been in — proving a finding means returning for the
thing you did not understand the first time. You may not walk ahead. The next
account opens when the last one has told you what it is for.

The entrance hall is the spine between acts. All five doors are visible the
first time you stand in it; only the earned ones open, and a shut door says it
is shut. You can see how much house is left.

## The sequence

| | Where | Whose account | Whose attempt |
|---|---|---|---|
| **Prologue** | The Conservatory | — | — |
| **Act I** | The Long Room | nobody — the true room | Théodora's, unseen |
| **Act II** | The Hall of the Nine | Théodora & Rauch | Théodora's, Rauch's |
| **Act III** | The Hundred Mile Table | Maren | Maren's |
| **Act IV** | The Corridor of Figures | Austra | Austra's, Ocampo's |
| **Act V** | One Bulb, One Table | Sunde | **the one that worked** |
| **Finale** | The Long Room, again | — | Moreau's |

---

## Prologue — The Conservatory

**Nothing is interactive. The player has not started playing yet.**

Rain on the glass from above and the sound of it. The body on the tiles,
**dry-faced**. The **lily basin** beside him, four stones off the rim, lilies
crushed to one side. The **storm candle, snuffed** rather than burnt out. The
**pane missing from the glass roof** overhead, and the glass face down in
his empty wicker chair. On the table, the **deed of
release, unsigned**.

Then the seven tarot cards turn, one at a time: the trade first, as a figure and a
title with no name, then the name, the age, where they came from, and why they
are in this house tonight. The reading is the cast list.

*The Moon · The Empress · The Hierophant · The Magician · The High Priestess ·
The Star · The Hanged Man*

Close on: *Seven people, and not one of them wanted him to see morning.*

**On the cards.** Real public-domain imagery, or drawn as part of the house's own art — never generated. Asset hosts are blocked from this
container, so the sources are yours to choose.

---

## Act I — The Long Room

The room where the signing was to happen at midnight, exactly as it was left.
The only room nobody is lying about, and the measure you hold the other
accounts against.

- **The deed of release**, engrossed and ready, with its **confidential
  schedule**: what each of the nine families was being asked to waive for ever,
  and the **administration charge** padded into it.
- **The decanter, full.** Nobody drank. Théodora's attempt is already in the
  room and you cannot see it yet.
- **The candle stub**, burnt to a known length. Your clock.
- **Paintings on the long wall**, and behind a crooked one, **Veyle Plans,
  Sheet 1 — ground floor.** No service stair, no storm door: those are on the
  other sheet.
- **Ocampo's opening statement**, given as the man running the signing.

**Closes on** the stub and Sheet 1.

---

## Act II — The Hall of the Nine (Théodora, and Rauch)

Marble, and **nine framed gods** round a fountain with no outlet — each on a brass plate with its name on it. She built this
room with the insurance money and has never counted the statues out loud.

- **The 1962 insurance file** — three hulls, one claim, her arithmetic in her
  own hand.
- **The nine death certificates**, signed in one week by Rauch's father, and
  the **fee ledger** that shows what the signing earned.
- **The pill bottle.** Auguste's heart tablets are chalk — a week old, too
  slow, and now in the body where it will be found.
- **The leak**: an object from another room standing in hers.
- Her account has **no window and no door in it.** Nothing came in or out of
  the room she describes, which is exactly what she needs to be true.

**Closes on** the first finding you can prove.

---

## Act III — The Hundred Mile Table (Maren)

A hundred miles of flat sand to the horizon: **the seabed with the water taken
out.** The three wrecks are out there on the table.

**This act is the lesson.** The notation is **chart and sounding marks** —
fathoms, bearings, the symbols a salvage survey is plotted in. One mark for a
depth, one for a fix, one for an hour of tide, and the order carries the
meaning. Everything after this is gated on being able to read it.

- **Her survey of the three wrecks: the seacocks were opened from inside.**
- **The hatch of the third barge, dogged shut from the outside.** You can read
  it now and you will not understand it for two more acts.
- **Her grandfather's knife**, and the **empty sheath** she left at 23:30.

**Closes when** you can read.

---

## Act IV — The Corridor of Figures (Austra)

Flat, square on, read left to right, because it is **her drawing of the house**
— thirty years of looking at walls instead of people. Figures with bodies and
no faces, and under each panel a line of the marks you just learned.

- **The storm logbook**: 23:00 candles lit, 23:00 cellar bolted, **23:10
  glass roof seen to**, in her own hand — the most honest euphemism in
  the game. Her attempt, written down by the only person who would write it
  down. The chips of old sealant are still on the sill and a roof clip is in her
  apron.
- **Sheet 2** behind the logbook — the service stair, the storm door, the
  terrace.
- **The cigarette end on the eighth step.** Ocampo's nerve, failing.
- **The curtain cord**, cast off and coiled, still holding the shape of a knot.

**Closes on** the hour of death.

---

## Act V — One Bulb, One Table (Sunde)

One hard light, a steel table, two chairs, and the dark past the light. The
only room with a living person in it who talks back — and the man you have
spent four acts feeling sorry for.

- **Stack Sheet 1 and Sheet 2.** The terrace is the conservatory's glass roof,
  and the glass roof is part of it — so the only way into that room
  without crossing the Long Room is down through the pane Austra had just
  loosened.
- **The 1962 crew list**, and the one name on it still breathing.
- **The hitch.** The coil from Act IV was tied off with a **rolling hitch** — a
  knot for hauling a load along a spar, which no widow, lawyer, doctor, priest
  or housekeeper ties by accident.
- **Water in him, none on him.** He was moved; where he was found is not where
  he died.

**Closes when** every attempt is provable.

---

## Finale — The Long Room

Dawn, the tide dropping, all seven in the room where nobody signed anything.
**Moreau** admits he found the body at 23:50 and said nothing for half an hour
— the only sin in the house with no weapon in it.

**Halvard Sunde, the conservatory, 23:40, proven by the hitch** — accepted only
once the other six attempts are each proven *and set aside*.

You can be right about three of the four parts and still be wrong.

---

## What the code has to grow

1. **Seven people** where there are four — done. `SUSPECTS`, `CLAIMS`, `TRUTH`
   and the case notes all widened, and every room carries its own narrator.
2. **Attempts as first-class objects** — done. `ATTEMPTS` holds seven, six of
   them failed, and `SOLUTION_REQUIRES` will not accept the accusation until
   the other six are each proven and set aside.
3. **A new killer and a new proof** — done. `SOLUTION` is Sunde, the
   conservatory, 23:40, proven by the hitch.
4. **The notation becomes chart marks** rather than glyphs — done. `GLYPH_LESSON`
   is depth, fix and tide, taught on the Hundred Mile Table.
5. **Non-interactive playback** for the prologue, and a card-turn sequence —
   done. The conservatory is built (`src/three/prologue.ts`), the camera is
   pinned so WASD does nothing, and five beats are written over it one at a
   time. Then the seven cards turn: face down, then the figure and the trade
   with no name on it, then the name, the age, where they came from and why
   they are in the house. It closes on the line and a door into the hall.
   Watched once per save, skippable, and `cards.test.ts` holds the line on
   what a card is allowed to say.
6. **Act gating** — done. The hall's doors open one act at a time, and a test
   plays the acts in order to prove the house opens all the way.
7. **The five rooms rebuilt to the new story** — done.
   - The **Hall of the Nine** has no statues in it. Nine framed gods on darker
     marble, each lit from below by its own brass lamp and named on a brass
     plate, Hades half again the size of the rest at the head of the hall
     facing the fountain — and a tenth frame, hung apart, facing them, empty.
   - The **Hundred Mile Table** is a drained seabed, not a palm grove: three
     barge hulls picked down to their frames, lying in a line with the sheer
     still in them, the bottom pegged and plotted, and the hatch of the third
     lying flush in the sand with its dogs on the outside.
   - The **Corridor of Figures** carries one panel more than it is asked for:
     she has painted a glass roof with a figure up a ladder at it, which is
     what she did at 23:10, in her own account, at eye height, uncommented.
   - **One Bulb, One Table** is Sunde's, not Rauch's, and what is laid out on
     the steel is the curtain cord, flat, with the lay crushed in two places a
     foot apart — because that is what the player is told they are looking at.
   - The **Long Room** got the modelling pass: pleated velvet instead of ten
     red columns, a couch with rolled arms and a buttoned back, a grand piano
     cut in nine slices down its bent side, and the chandelier moved over the
     near end of the table so it is overhead on arrival rather than a bright
     speck at the far end of a dark box. Ares and Hermes hang there, unlit and
     unlabelled, and Sheet 1 is behind Hermes.

## Still open

1. **The seven cards.** Real public-domain imagery, seven different hands.
2. **Does Sunde speak aloud?** Act V is the only room with a living person in
   it, and he is the one person relieved to be caught.
3. **Prologue length** — about a minute with seven cards, skippable after the
   first run.

## Known faults in the Long Room

It is Act I, the first room anybody plays, so these matter.

- **Fixed.** The "glittery lights" were dust motes bright enough to trip the
  room's bloom pass. Dimmed and warmed.
- **Fixed.** A dark wedge across the ceiling was the cold rim light catching the
  ceiling plane and reading as a hole in the roof.
- **Open.** The couch, the piano and the velvet falls are blocks, and the
  curtains have pelmets that read as columns rather than fabric.
- **Open.** The chandelier is lit but across the room on arrival.
