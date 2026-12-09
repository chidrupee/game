/**
 * The ending.
 *
 * Both endings tell the truth, because the mystery is not a quiz and the point
 * was never whether the player got four dropdowns right. A wrong sentence is
 * answered with what actually happened, which is the only ending that makes
 * the hour before it worth having played.
 *
 * What differs is the last paragraph. If you were right, the house tells you
 * what your case cost the person it convicted. If you were wrong, it tells you
 * who walked out of it.
 */

import { CLUES, FINDINGS, HOUR_OF_DEATH, SOLUTION, type ClueId } from '@/game/mystery';
import { PLACE_NAMES } from '@/game/discovery';
import { CASE_NOTES } from '@/game/people';
import { blots, heldClues, provenIds, useGame } from '@/game/store';
import { Panel, Rule, SmallCaps } from './atoms';

const TRUTH_OF_IT: readonly string[] = [
  'Theodora Veyle left the drawing room at twenty past ten, went up the service stair, and passed the open study door, where Dr Rauch was standing at the desk with the safe open. Neither of them has ever mentioned seeing the other, which is the only thing in this house the two of them agreed on without discussing.',
  'At eleven o’clock Austra Belrose lit the conservatory candle, drew the bolt on the bonded cellar from the stair side with Nestor Ocampo inside it counting stock, and went up to turn down the beds. Through the floor register of Auguste’s room she heard the dial of the safe turning, four feet below her, and wrote it down as she writes everything down.',
  'At twenty to twelve Theodora went into the conservatory, where her husband was sitting under the glass, beside the candle Austra had lit at eleven. He had seven months left and had told her none of it. She had read the will eleven days before and told him none of that. Neither of them said what they knew. It took very little time.',
  'The candle went out rather than burnt down, which is how the hour is known.',
  'She came back along the passage at the foot of the stair and did not see the housekeeper coming down it. Austra saw her, and saw the gold token she must have dropped going in, and went back to the kitchen and wrote the slot down, as she has written every slot for thirty-one years. Then she struck it out.',
  'She did it because four winters ago her hands failed her for a month, and Theodora kept her on and quietly did her work and told nobody. Austra does not know about the barges. She has never seen a company record. She was being loyal to the only person in the house who was ever kind to her, and it is the single thing that destroyed the perfect plan, because a struck-out line is not an absence. It is a record of a decision.',
];

export function Ending() {
  const outcome = useGame((s) => s.outcome);
  const accusation = useGame((s) => s.accusation);
  const diary = useGame((s) => s.diary);
  const held = useGame((s) => s.held);
  const abandon = useGame((s) => s.abandon);
  if (!outcome || !accusation) return null;

  const right = outcome.correct;
  const named = CASE_NOTES[accusation.who];
  const proven = provenIds({ diary });
  const unproven = FINDINGS.filter((f) => !proven.has(f.id));

  return (
    <div className="mx-auto max-w-2xl px-6 py-14">
      <SmallCaps className="text-[0.65rem] uppercase opacity-65">
        {right ? 'The case holds' : 'The case does not hold'}
      </SmallCaps>
      <h1 className="mt-2 text-4xl font-light tracking-wide">
        {right ? 'The Unobserved Hour' : `You named ${named.short}`}
      </h1>
      <Rule className="my-7" />

      {!right ? (
        <p className="mb-8 leading-relaxed opacity-80">
          {outcome.parts.who
            ? 'The right person, and not the right account of what they did. The sentence has to be true in all four of its parts, and a case that is three quarters right convicts nobody.'
            : `${named.name} did not kill Auguste Veyle. Here is what did happen, which you were close enough to have seen.`}
        </p>
      ) : null}

      <div className="space-y-4">
        {TRUTH_OF_IT.map((paragraph, i) => (
          <p key={i} className="text-[1.05rem] leading-relaxed opacity-90">
            {paragraph}
          </p>
        ))}
      </div>

      <Rule className="my-9" />

      <p className="text-[1.05rem] leading-relaxed">
        {right ? (
          <>
            Her motive was never the money and never a man. It was that he was closing the company
            she built, scrubbing her name out of twenty-two years of records so that nobody could
            ever prosecute her for the nine, and dying inside the year. He was protecting her, and
            the protection erased her. She killed the only person alive who knew she had made any
            of it, and then wrote the sentence that convicts her into nobody&rsquo;s hands but a
            housekeeper&rsquo;s.
          </>
        ) : (
          <>
            Theodora Veyle was in the conservatory at {HOUR_OF_DEATH}. The case against her rested
            on a line in a housekeeper&rsquo;s ledger that was written and then struck out, and on
            a gold token lying in the scene that line described. You had both of those, or you
            could have.
          </>
        )}
      </p>

      <Panel className="mt-10">
        <SmallCaps className="text-[0.6rem] uppercase opacity-65">Your case</SmallCaps>
        <p className="mt-3 leading-relaxed">
          You accused {named.name} of killing Auguste Veyle in the{' '}
          {PLACE_NAMES[accusation.where]} at {accusation.when}, on{' '}
          {CLUES[accusation.provenBy].name.toLowerCase()}.
        </p>
        <p className="mt-2 text-sm opacity-60">
          {proven.size} findings proven &middot; {heldClues({ held }).size} of 16 clues found
          &middot; {blots({ diary })} blots
        </p>
        {unproven.length > 0 ? (
          <>
            <Rule className="my-4" />
            <SmallCaps className="text-[0.6rem] uppercase opacity-65">
              What you never wrote down
            </SmallCaps>
            <ul className="mt-2 space-y-1">
              {unproven.map((f) => (
                <li key={f.id} className="text-sm leading-relaxed opacity-60">
                  {f.question}
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <Rule className="my-4" />
        <p className="text-sm opacity-60">
          The answer was {CASE_NOTES[SOLUTION.who].name}, in the conservatory, at {SOLUTION.when},
          proven by {CLUES[SOLUTION.provenBy as ClueId].name.toLowerCase()}.
        </p>
      </Panel>

      <button
        type="button"
        onClick={abandon}
        className="mt-10 text-xs smallcaps uppercase opacity-60 underline-offset-4 hover:opacity-80 hover:underline"
      >
        Begin again, knowing
      </button>
    </div>
  );
}
