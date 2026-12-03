/**
 * Audio lives outside React, on purpose.
 *
 * Howl instances are owned by this module and driven by store subscriptions,
 * not by component effects. React 18 StrictMode double-invokes effects in
 * development, so starting a loop inside `useEffect` reliably produces two
 * overlapping ambiences that vanish in a production build — an hour of
 * chasing a bug that is not there.
 *
 * Every entry point here is idempotent. Asking for an ambience that is already
 * playing does nothing. Double-mounting cannot overlap loops, and a crossfade
 * survives any number of unmounts.
 *
 * This module handles the 2D beds: room ambience, diary foley, UI. Diegetic
 * sources that need to be somewhere in the room — the filament hum under the
 * bulb, the piano across the Long Room — belong to Three's PositionalAudio,
 * attached to the object itself.
 */

import { Howl, Howler } from 'howler';
import type { RoomId } from '@/game/mystery';

/* ------------------------------------------------------------------ setup */

const FADE_MS = 1400;

/** Where each room's ambience bed lives, and how loud it sits. */
interface Bed {
  readonly src: string;
  readonly volume: number;
}

/**
 * The corridor is deliberately near-silent: it is the unlit, unshaded room,
 * and taking the sound away too is what makes it feel like a drawing rather
 * than a place.
 */
const BEDS: Readonly<Record<RoomId, Bed | null>> = {
  soiree: { src: '/audio/soiree.webm', volume: 0.5 },
  hall: { src: '/audio/hall.webm', volume: 0.45 },
  desert: { src: '/audio/desert.webm', volume: 0.4 },
  corridor: null,
  bulb: { src: '/audio/bulb.webm', volume: 0.3 },
};

const loaded = new Map<RoomId, Howl>();
/** Beds whose file could not be loaded. Asked for once, then left alone. */
const missing = new Set<RoomId>();
let current: RoomId | null = null;
let unlocked = false;

/* ----------------------------------------------------------------- unlock */

/**
 * Browsers refuse audio until the user has interacted. Call this from the
 * first real click — a menu button, not a page listener — and it will only
 * ever do its work once.
 */
export function unlockAudio(): void {
  if (unlocked) return;
  unlocked = true;
  Howler.volume(1);
}

/* --------------------------------------------------------------- ambience */

function bedFor(room: RoomId): Howl | null {
  const def = BEDS[room];
  if (!def || missing.has(room)) return null;
  const existing = loaded.get(room);
  if (existing) return existing;
  const howl = new Howl({ src: [def.src], loop: true, volume: 0, html5: false });
  // A bed that is not there yet must not be an error. The rooms are built
  // before the audio is chosen, so a missing file leaves the room silent and
  // is never retried — without this, Howler logs on every entry to the room.
  howl.once('loaderror', () => {
    missing.add(room);
    loaded.delete(room);
    howl.unload();
  });
  loaded.set(room, howl);
  return howl;
}

/**
 * Crossfade to a room's ambience. Safe to call repeatedly with the same room:
 * if that bed is already the current one, this returns immediately.
 */
export function playAmbience(room: RoomId): void {
  if (current === room) return;

  const previous = current;
  current = room;

  if (previous !== null) {
    const old = loaded.get(previous);
    if (old?.playing()) {
      old.fade(old.volume(), 0, FADE_MS);
      old.once('fade', () => {
        // Only stop if nothing has switched back to this room meanwhile.
        if (current !== previous) old.stop();
      });
    }
  }

  const next = bedFor(room);
  if (!next) return;

  const target = BEDS[room]?.volume ?? 0.5;
  if (!next.playing()) next.play();
  next.fade(next.volume(), target, FADE_MS);
}

/** Silence everything, without unloading. Used by the pause menu. */
export function suspendAmbience(): void {
  for (const howl of loaded.values()) {
    if (howl.playing()) howl.fade(howl.volume(), 0, 300);
  }
}

/** Resume whatever room is current. Idempotent, like everything else here. */
export function resumeAmbience(): void {
  if (current === null) return;
  const room = current;
  current = null;
  playAmbience(room);
}

/* ------------------------------------------------------------------ foley */

export type Foley = 'pen' | 'flourish' | 'blot' | 'page' | 'seal';

const FOLEY: Readonly<Record<Foley, string>> = {
  pen: '/audio/foley/pen.webm',
  flourish: '/audio/foley/flourish.webm',
  blot: '/audio/foley/blot.webm',
  page: '/audio/foley/page.webm',
  seal: '/audio/foley/seal.webm',
};

const foleyCache = new Map<Foley, Howl>();

/** One-shots. These may overlap — that is what makes writing feel tactile. */
export function playFoley(name: Foley, volume = 0.7): void {
  let howl = foleyCache.get(name);
  if (!howl) {
    howl = new Howl({ src: [FOLEY[name]], volume });
    foleyCache.set(name, howl);
  }
  howl.volume(volume);
  howl.play();
}

/* -------------------------------------------------------------- teardown */

/**
 * Real teardown, not a dev-only guard. The player moves between five rooms
 * constantly, so releasing buffers matters in production too.
 */
export function disposeAudio(): void {
  for (const howl of loaded.values()) howl.unload();
  for (const howl of foleyCache.values()) howl.unload();
  loaded.clear();
  foleyCache.clear();
  missing.clear();
  current = null;
}

/** For tests and the debug panel. */
export function currentAmbience(): RoomId | null {
  return current;
}
