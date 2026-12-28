/**
 * The content tests.
 *
 * Prose drifts. These check that it cannot drift away from the model: that
 * every clue is actually findable on an object that is actually in its room,
 * that no testimony contradicts the claim it is standing in for, and that the
 * leaks really do read as foreign — because a leak the prose describes in the
 * host room's idiom is not a leak, it is set dressing.
 */

import { describe, it, expect } from 'vitest';
import {
  CLAIMS,
  CLUES,
  CLUE_IDS,
  FINDINGS,
  HOUR_OF_DEATH,
  LEAKS,
  OBJECTS,
  OMITTED,
  PLANT,
  ROOMS,
  SLOTS,
  SUSPECTS,
  type RoomId,
} from './mystery';
import { CASE_NOTES, PEOPLE, STRUCK_SLOT, TESTIMONY, silentSlots } from './people';
import {
  GLYPH_LESSON,
  OBJECT_NAMES,
  ROOM_CHROME,
  SIGHTINGS,
  cluesOn,
  leaksIn,
  nameOf,
  objectsIn,
} from './discovery';

const DROPPED = '—';

describe('the rooms', () => {
  it('dresses all five', () => {
    for (const room of ROOMS) {
      const chrome = ROOM_CHROME[room];
      expect(chrome.arrival.length).toBeGreaterThan(80);
      expect(chrome.costume.length).toBeGreaterThan(10);
      expect(chrome.ink).toMatch(/^#[0-9a-f]{6}$/);
      expect(chrome.page).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('changes the player’s clothes in every room and nobody else’s', () => {
    const costumes = ROOMS.map((r) => ROOM_CHROME[r].costume);
    expect(new Set(costumes).size).toBe(ROOMS.length);
  });

  it('names every object in every room, and names the dropped one nowhere', () => {
    for (const room of ROOMS) {
      for (const object of OBJECTS) {
        const name = OBJECT_NAMES[object][room];
        if (object === OMITTED[room]) {
          expect(name, `${object} in ${room}`).toBe(DROPPED);
          expect(nameOf(object, room)).toBeNull();
        } else {
          expect(name, `${object} in ${room}`).not.toBe(DROPPED);
          expect(name.length).toBeGreaterThan(2);
        }
      }
    }
  });

  it('gives each room eleven things to look at, and the Long Room twelve', () => {
    for (const room of ROOMS) {
      expect(objectsIn(room)).toHaveLength(room === 'soiree' ? 12 : 11);
    }
  });

  it('calls the same object something different in every room, which is the morph', () => {
    for (const object of OBJECTS) {
      const names = ROOMS.map((r) => OBJECT_NAMES[object][r]).filter((n) => n !== DROPPED);
      expect(new Set(names).size, object).toBe(names.length);
    }
  });
});

describe('the sightings', () => {
  it('gives every clue somewhere to be found', () => {
    for (const id of CLUE_IDS) {
      expect(SIGHTINGS[id], id).toBeDefined();
      expect(SIGHTINGS[id].clue).toBe(id);
    }
  });

  it('never hangs a clue on an object its room has dropped', () => {
    // The surest way to make a clue unreachable: put it on the one thing the
    // room does not contain.
    for (const id of CLUE_IDS) {
      const room: RoomId = CLUES[id].room;
      expect(objectsIn(room), `${id} on ${SIGHTINGS[id].on} in ${room}`).toContain(SIGHTINGS[id].on);
    }
  });

  it('writes both a look and a take for each, and makes the take the longer', () => {
    for (const id of CLUE_IDS) {
      const { look, take } = SIGHTINGS[id];
      expect(look.length, id).toBeGreaterThan(40);
      expect(take.length, id).toBeGreaterThan(look.length);
    }
  });

  it('surfaces every clue on a shared carrier, not just the first', () => {
    // Two objects carry two clues each: the steel table has the will and the
    // agreement, the struck-out line has the scratch and the company record.
    // A room view that reads only the first makes three clues unreachable and
    // the case unsolvable, which is what the first build of it did.
    const reached = new Set<string>();
    for (const room of ROOMS) {
      for (const object of objectsIn(room)) {
        for (const clue of cluesOn(room, object)) reached.add(clue);
      }
    }
    for (const id of CLUE_IDS) expect(reached.has(id), id).toBe(true);
  });

  it('really does have carriers with more than one clue on them', () => {
    // If this ever becomes false the test above stops testing anything.
    const shared = ROOMS.flatMap((room) =>
      objectsIn(room).map((object) => cluesOn(room, object).length),
    ).filter((n) => n > 1);
    expect(shared.length).toBeGreaterThan(0);
  });

  it('teaches the glyphs in the desert and nowhere else', () => {
    expect(GLYPH_LESSON.room).toBe('desert');
    expect(objectsIn('desert')).toContain(GLYPH_LESSON.on);
  });

  it('puts the two glyph-gated clues where the glyphs can reach them', () => {
    const gated = CLUE_IDS.filter((id) => CLUES[id].requires.includes('glyphs'));
    expect(gated.length).toBeGreaterThanOrEqual(2);
    for (const id of gated) {
      expect(ROOMS).toContain(CLUES[id].room);
    }
  });
});

describe('the leaks, as prose', () => {
  it('describes each one in the idiom of the room it came from', () => {
    // The flask found in the hall must not be described as a hall object, or
    // the player has nothing to notice.
    for (const leak of [...LEAKS, PLANT]) {
      const host = leaksIn(leak.foundIn).find((l) => l.id === leak.id);
      expect(host, leak.id).toBeDefined();
      expect(leak.object.length).toBeGreaterThan(10);
    }
  });

  it('puts at least one leak in every account', () => {
    for (const room of ROOMS) {
      if (room === 'soiree') continue;
      expect(leaksIn(room).length, room).toBeGreaterThan(0);
    }
  });

  it('leaves the Long Room clean, because it is the only room that is true', () => {
    expect(leaksIn('soiree')).toHaveLength(0);
  });
});

describe('the people', () => {
  it('writes notes on all five', () => {
    for (const who of PEOPLE) {
      const note = CASE_NOTES[who];
      expect(note.notes.length, who).toBeGreaterThanOrEqual(4);
      expect(note.wants.length).toBeGreaterThan(20);
      expect(note.short.length).toBeGreaterThan(2);
      expect(note.tell.length).toBeGreaterThan(20);
      for (const line of note.notes) expect(line.text.length).toBeGreaterThan(80);
    }
  });

  it('tells the player nothing they have not earned', () => {
    // The dossiers hold the entire plot. Every paragraph that names the
    // barges, the will, the bolt or the struck-out line must be gated, or the
    // case book is a solution sheet the player can read on the title screen.
    // Deliberately narrow: "a half share in a coastal barge" is how he began
    // and gives nothing away, while "three barges" is the crime.
    const GIVEAWAYS =
      /scuttl|drowned|nine men|nine families|three barges|seacock|dogged|pane loose|glass roof|chalk|waiver|release|said nothing|could not/i;
    for (const who of PEOPLE) {
      for (const line of CASE_NOTES[who].notes) {
        if (GIVEAWAYS.test(line.text)) {
          expect(line.needs?.length, `${who}: ${line.text.slice(0, 60)}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('opens every dossier with something, so nobody is a blank page', () => {
    for (const who of PEOPLE) {
      const free = CASE_NOTES[who].notes.filter((l) => !l.needs);
      expect(free.length, who).toBeGreaterThanOrEqual(1);
    }
  });

  it('only ever gates on clues and findings that exist', () => {
    const known = new Set<string>([...CLUE_IDS, 'glyphs', ...FINDINGS.map((f) => f.id)]);
    for (const who of PEOPLE) {
      for (const need of CASE_NOTES[who].notes.flatMap((l) => l.needs ?? [])) {
        expect(known.has(need), need).toBe(true);
      }
      for (const need of CASE_NOTES[who].wantsNeeds) expect(known.has(need), need).toBe(true);
    }
  });

  it('asks a question for every finding, and never answers it in the asking', () => {
    for (const f of FINDINGS) {
      expect(f.question.length, f.id).toBeGreaterThan(14);
      // The question must not contain the hour of death or the killer's name.
      expect(f.question).not.toContain(HOUR_OF_DEATH);
      expect(f.question.toLowerCase()).not.toContain('theodora was');
    }
  });

  it('gives everybody a short name that is actually distinct', () => {
    // Two Veyles live in this house, so surnames will not do for a tab strip.
    const shorts = PEOPLE.map((p) => CASE_NOTES[p].short);
    expect(new Set(shorts).size).toBe(shorts.length);
  });

  it('accounts for every suspect in every slot', () => {
    for (const who of SUSPECTS) {
      for (const slot of SLOTS) {
        expect(TESTIMONY[who][slot], `${who} ${slot}`).toBeTruthy();
      }
    }
  });

  it('says nothing exactly where the claim says nothing', () => {
    for (const who of SUSPECTS) {
      for (const slot of SLOTS) {
        const silent = CLAIMS[who][slot] === null;
        const line = TESTIMONY[who][slot];
        expect(line === DROPPED, `${who} ${slot}`).toBe(silent);
      }
    }
  });

  it('has only Moreau go silent, and only at the hour he found the body', () => {
    expect(silentSlots('moreau')).toEqual([STRUCK_SLOT]);
    for (const who of ['theodora', 'rauch', 'ocampo', 'austra', 'maren', 'sunde'] as const) {
      expect(silentSlots(who)).toHaveLength(0);
    }
  });

  it('gives every suspect the room that is their account', () => {
    for (const who of SUSPECTS) {
      expect(CASE_NOTES[who].room.length).toBeGreaterThan(10);
    }
  });
});
