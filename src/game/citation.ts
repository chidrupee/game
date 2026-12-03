/**
 * Citation.
 *
 * The player never types a conclusion. They pick a finding and hand it the
 * evidence, and this decides what the page does about it. Three outcomes,
 * because three is what the Obra Dinn lesson actually is: *proven* is rare and
 * final, *wrong* is cheap and visible, and the third state is the one that
 * teaches — it tells you the thought is sound and the page is thin, without
 * telling you which line is missing.
 *
 *   proven       the citation satisfies one of the finding's proof sets
 *   thin         every clue cited belongs to some proof set, but none is complete
 *   unfounded    at least one clue cited has nothing to do with this finding
 *
 * `thin` deliberately does not say what is missing. `unfounded` deliberately
 * does not say which clue was the wrong one. The player is doing the work.
 */

import { FINDINGS, type ClueId, type Finding } from './mystery';

export type Verdict = 'proven' | 'thin' | 'unfounded';

export interface Judgement {
  readonly verdict: Verdict;
  /** The proof set that was satisfied, for `proven`. */
  readonly on?: readonly ClueId[];
  /** What the page does. The UI reads this rather than switching on the verdict. */
  readonly nib: 'flourish' | 'grey' | 'blot';
  /** Shown under the entry, in the diary's own voice. Never names a missing clue. */
  readonly margin: string;
}

const MARGINS: Readonly<Record<Verdict, readonly string[]>> = {
  proven: [
    'It holds.',
    'Written in, and underlined.',
    'That will stand up.',
  ],
  thin: [
    'True, all of it, and not yet enough.',
    'The thought is right. The page is thin.',
    'You are not wrong. You are not finished.',
  ],
  unfounded: [
    'Something in that does not belong to this.',
    'That is not what this follows from.',
    'The ink spreads. Begin again.',
  ],
};

/** Deterministic, so the same mistake twice reads the same way. */
function marginFor(verdict: Verdict, findingId: string): string {
  const lines = MARGINS[verdict];
  let hash = 0;
  for (const ch of findingId) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return lines[Math.abs(hash) % lines.length]!;
}

export function findingById(id: string): Finding | undefined {
  return FINDINGS.find((f) => f.id === id);
}

/** Every clue that appears in any proof set for this finding. */
export function relevantClues(finding: Finding): Set<ClueId> {
  const all = new Set<ClueId>();
  for (const set of finding.proofs) for (const clue of set) all.add(clue);
  return all;
}

/**
 * Judge a citation.
 *
 * `cited` is what the player dragged onto the entry. `held` is what they
 * actually have — a citation of a clue they have not found is not merely wrong,
 * it is impossible, and is treated as unfounded rather than quietly ignored.
 */
export function judge(
  findingId: string,
  cited: readonly ClueId[],
  held: ReadonlySet<ClueId>,
): Judgement {
  const finding = findingById(findingId);
  if (!finding) {
    return { verdict: 'unfounded', nib: 'blot', margin: 'There is no such conclusion.' };
  }

  const unique = [...new Set(cited)];

  if (unique.length === 0) {
    return {
      verdict: 'thin',
      nib: 'grey',
      margin: 'A conclusion with nothing under it is a feeling.',
    };
  }

  // Citing what you do not have.
  if (unique.some((c) => !held.has(c))) {
    return { verdict: 'unfounded', nib: 'blot', margin: marginFor('unfounded', findingId) };
  }

  // Nothing cited may be foreign to the finding. Over-citing within what is
  // relevant is thoroughness and holds; dragging in an unrelated clue is a
  // misunderstanding of the conclusion and blots, complete proof or not.
  const relevant = relevantClues(finding);
  if (unique.some((c) => !relevant.has(c))) {
    return { verdict: 'unfounded', nib: 'blot', margin: marginFor('unfounded', findingId) };
  }

  // Proven: some proof set is entirely within the citation.
  const satisfied = finding.proofs.find((set) => set.every((c) => unique.includes(c)));
  if (satisfied) {
    return {
      verdict: 'proven',
      on: satisfied,
      nib: 'flourish',
      margin: marginFor('proven', findingId),
    };
  }

  // Thin: everything cited belongs here, and no set is complete.
  return { verdict: 'thin', nib: 'grey', margin: marginFor('thin', findingId) };
}

/**
 * The shortest honest citation for a finding, given what is held. Not a hint
 * shown to the player — this is what the end-of-game summary reads from, so the
 * case file prints the case the player could have made.
 */
export function shortestProof(
  finding: Finding,
  held: ReadonlySet<ClueId>,
): readonly ClueId[] | null {
  const possible = finding.proofs.filter((set) => set.every((c) => held.has(c)));
  if (possible.length === 0) return null;
  return [...possible].sort((a, b) => a.length - b.length)[0]!;
}
