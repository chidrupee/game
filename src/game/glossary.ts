/**
 * The sea words, explained.
 *
 * This game is built on a shipping fraud, and shipping has its own vocabulary:
 * a barge is scuttled by opening her seacocks, the men below are under a hatch
 * that has been dogged from the deck side, the bosun is the one who would know
 * how, and the knot that convicts him is a rolling hitch. None of that is
 * common knowledge, and a mystery whose solution turns on a word the player
 * does not know is not a mystery, it is a vocabulary test.
 *
 * So every one of these is glossed in place, the first time it appears in a
 * piece of text, with a dotted underline and the plain meaning on hover or
 * tap. The game never stops to teach; the word simply answers when asked.
 *
 * ## What a gloss may say
 *
 * A gloss explains the **word**, never the case. "Scuttle: to sink a ship on
 * purpose, usually by letting water in through her own fittings" is a
 * dictionary entry. "Scuttle: what Théodora had done to the barges in 1962"
 * is the answer to Act II. `glossary.test.ts` holds that line.
 */

export interface Term {
  /** The word as it is written in the game's text, lower case. */
  readonly word: string;
  /** Other spellings and inflections that mean the same thing. */
  readonly also?: readonly string[];
  /** The plain meaning. One or two sentences, no case detail. */
  readonly means: string;
}

/**
 * Only words the player actually meets.
 *
 * `glossary.test.ts` checks every entry against the whole of the game's
 * player-facing text and fails on any that is never written. "Keel" and
 * "sheer" were in here and lived only in code comments — a definition for a
 * word nobody reads is a definition nobody reads.
 */
export const GLOSSARY: readonly Term[] = [
  {
    word: 'barge',
    also: ['barges'],
    means:
      'A flat-bottomed cargo boat, built for rivers and coasts rather than open sea. It carries a great deal and is worth very little, which matters when it is insured.',
  },
  {
    word: 'bosun',
    means:
      'Short for boatswain. The senior crewman on deck: in charge of the ropes, the anchors, the hatches and the men who work them. Not an officer, and the person who knows best how a ship is actually put together.',
  },
  {
    word: 'seacock',
    also: ['seacocks'],
    means:
      'A valve in the hull, below the waterline, that lets sea water in or out on purpose — for cooling, for ballast, for washing down. Opening one floods the ship. They are opened from inside.',
  },
  {
    word: 'scuttled',
    also: ['scuttle', 'scuttling'],
    means:
      'To sink a ship deliberately, usually by letting the sea in through her own fittings rather than by damaging her. From the outside it can look exactly like weather.',
  },
  {
    word: 'hatch',
    also: ['hatches'],
    means:
      'A hinged or lifting cover over an opening in a ship’s deck, big enough to lower cargo through. The way in and out of the hold.',
  },
  {
    word: 'dogged',
    also: ['dogs', 'dog'],
    means:
      'Clamped shut. The "dogs" are the metal levers round the rim of a hatch that pull it down tight against its seal — and they are on the deck side, so a hatch is dogged from above, never from below.',
  },
  {
    word: 'hold',
    means: 'The cargo space below a ship’s deck. Reached through the hatches.',
  },
  {
    word: 'hull',
    also: ['hulls'],
    means:
      'The body of a ship: everything that keeps the water out. What is left on the bottom after thirty years, once the fittings have gone.',
  },
  {
    word: 'frames',
    also: ['frame', 'ribs', 'rib'],
    means:
      'The curved ribs that stand up off the keel and give a hull its shape. Strip the planking off a wreck and the frames are what is left standing.',
  },
  {
    word: 'fathom',
    also: ['fathoms'],
    means:
      'Six feet of depth, measured the old way: the span of a man’s outstretched arms. Nine fathoms is about fifty-four feet.',
  },
  {
    word: 'rolling hitch',
    means:
      'A knot for gripping something along its length rather than across it — tied round a spar or another rope so it holds when the pull comes from the side. A seaman ties one without thinking about it. Almost nobody else can tie one at all.',
  },
  {
    word: 'hitch',
    means: 'A knot that fastens a rope to something else, rather than to itself.',
  },
  {
    word: 'lay',
    means:
      'The twist of a rope — the direction and tightness its strands are wound. A heavy pull crushes the lay flat, and rope keeps that mark after the load is gone.',
  },
  {
    word: 'salvage',
    means:
      'Recovering a wreck, or what is in it. A salvage survey is the inspection that comes first, and it is done by divers.',
  },
  {
    word: 'surveyor',
    also: ['survey'],
    means:
      'Someone who inspects ships and wrecks and writes down what they find, usually for an insurer. The report is evidence, and it is written to be read in a court.',
  },
  {
    word: 'inquest',
    means:
      'A public hearing into a death, held to establish how it happened. It can return a verdict of misadventure without anybody being accused of anything.',
  },
  {
    word: 'causeway',
    means:
      'A raised road across tidal ground, joining an island or a point to the shore. It is a road at low water and it is under the sea at high water.',
  },
  {
    word: 'ebb',
    means: 'The tide going out, and the hours while it is out.',
  },
  {
    word: 'bitts',
    also: ['bitt'],
    means:
      'A pair of short iron posts on a deck or a quay, for making a rope fast. Built to take the whole weight of a moving ship.',
  },
  {
    word: 'deed of release',
    means:
      'A legal document in which somebody gives up a claim for good, in return for a payment. Once it is signed and witnessed, the claim cannot be brought again by anyone.',
  },
  {
    word: 'engrossed',
    means:
      'Written out in its final form, on heavy paper, ready to be signed. An engrossed document is one that is finished being argued about.',
  },
  {
    word: 'schedule',
    means:
      'A list attached to the back of a legal document, setting out the detail the main text refers to. It is part of the document and is signed with it.',
  },
  {
    word: 'retainer',
    means:
      'A fee paid regularly to keep a professional available, whether or not they are needed that month. It stops when the person paying it does.',
  },
] as const;

/**
 * The terms, longest first.
 *
 * Order matters: "rolling hitch" has to be offered before "hitch", or the
 * matcher glosses the second word of it and leaves the first bare.
 */
export const TERMS: readonly { readonly term: Term; readonly match: string }[] = GLOSSARY.flatMap(
  (term) => [term.word, ...(term.also ?? [])].map((match) => ({ term, match })),
).sort((a, b) => b.match.length - a.match.length);

/** Look a word up, however it was written. */
export function define(word: string): Term | null {
  const want = word.trim().toLowerCase();
  return TERMS.find((t) => t.match === want)?.term ?? null;
}

/**
 * Split a piece of text into plain runs and glossed ones.
 *
 * Each term is glossed **once per passage**. A paragraph with a dotted
 * underline under every third word is a paragraph nobody reads, and the point
 * is to answer a question the player has, not to decorate the prose.
 */
export interface Run {
  readonly text: string;
  readonly term: Term | null;
}

export function gloss(text: string): Run[] {
  const used = new Set<string>();
  const pattern = new RegExp(
    `\\b(${TERMS.map((t) => t.match.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`,
    'gi',
  );

  const runs: Run[] = [];
  let at = 0;
  for (const hit of text.matchAll(pattern)) {
    const found = define(hit[0]);
    if (!found || used.has(found.word)) continue;
    used.add(found.word);
    const start = hit.index ?? 0;
    if (start > at) runs.push({ text: text.slice(at, start), term: null });
    runs.push({ text: hit[0], term: found });
    at = start + hit[0].length;
  }
  if (at < text.length) runs.push({ text: text.slice(at), term: null });
  return runs;
}
