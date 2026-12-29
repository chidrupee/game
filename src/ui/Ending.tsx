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

import { CLUES, CLUE_IDS, FINDINGS, HOUR_OF_DEATH, SOLUTION, type ClueId } from '@/game/mystery';
import { PLACE_NAMES } from '@/game/discovery';
import { CASE_NOTES } from '@/game/people';
import { blots, heldClues, provenIds, useGame } from '@/game/store';
import { Panel, Rule, SmallCaps } from './atoms';

/**
 * What actually happened, told straight.
 *
 * This was six paragraphs about a gold token, a safe dial heard through a
 * floor register, and Théodora in the conservatory at twenty to twelve — the
 * ending of a different game, left behind by the rewrite and still being
 * printed as the payoff of this one. A player who solved Nine Fathoms
 * correctly was congratulated and then told the solution to something else.
 *
 * It is the hour as the house actually ran it now. All seven tried; one
 * worked. The order matters, because six of these people spend the game being
 * suspected of the thing the seventh did while they were failing at it.
 */
const TRUTH_OF_IT: readonly string[] = [
  'At ten o’clock the gale took the telephone line and the causeway went under. Nobody could leave and nobody could be sent for. At half past Auguste told the table he would sign at midnight, and let them believe it was a reckoning. It was a deed of release: a payment to each of the nine families against a waiver of every claim arising out of 1962, for ever, with the fraud recited in a sealed schedule that no court would ever see. Four of the seven are named in that schedule. Three of them needed it never signed.',
  'At eleven the power failed and the house went onto storm candles, one to a room, burning at a known rate — which is why the hour of his death can be known at all. Nestor Ocampo, who drafted the deed and had been quietly taking from the estate for six years, left the engrossed copy where Maren Lindqvist would read it. He wanted the signing stopped and would rather a surveyor did it than an auditor found him. She read it. She told Austra. Austra told Moreau.',
  'At ten past eleven Austra Belrose took a ladder up onto the glass roof of the conservatory and worked one pane loose over the wicker chair he sat in at eleven every night of his life. Her father was on the second barge. She had waited thirty years for his name on that paper and wanted him alive to sign it — and she wanted him dead the moment she learned that signing closed the question for ever.',
  'At a quarter past, Théodora doused the decanter. He had stopped drinking a month before on his doctor’s orders and she did not know. At twenty past, Ocampo stood on the eighth step of the service stair waiting for a man with a stick and a bad heart, and lost his nerve, and smoked a cigarette to the cork while he lost it. At half past, Maren went down with her grandfather’s knife and could not, and carried it away again, and left the sheath.',
  'At twenty-five to twelve Halvard Sunde came out onto the terrace, which is the conservatory roof, and found a pane sitting loose in its frame. He is a bosun and has spent forty years going down holes on a rope. He lifted it out, made the curtain cord fast to the terrace rail, and lowered himself through.',
  'At twenty to twelve he drowned Auguste Veyle in four inches of water in the lily basin. Then he lifted him clear — two hundred and twenty pounds of dead man, alone, on the cord — laid him out dry-faced on the tiles two yards away, and pinched out the candle so that nobody standing on the glass above could see down.',
  'He did it because he is the ninth man. In 1962 he opened the seacocks on the third barge himself, for a share, and came up because he was the one who knew when to; the eight who did not come up were under a hatch he dogged shut from the deck side. He has lived thirty years on the money and the sympathy. Maren’s survey says the seacocks were opened from inside, and the signing would have brought divers to the wrecks and a court to the question. He was the only person in that house for whom midnight was not profit and not justice. It was a rope.',
  'At ten to twelve Father Sébastien Moreau walked into the conservatory, saw him on the tiles, and said nothing to anybody for half an hour. At five past midnight the pane Austra had loosened came down into an empty chair, twenty-five minutes too late to matter. At twenty past, the body was found, and the deed on the table was unsigned.',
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
        {right ? 'Nine Fathoms' : `You named ${named.short}`}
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
            He gave himself away three times, and only the third is his alone. He drowned, and he
            was dry, so he was moved. Four stones were off the rim of the basin and the lilies were
            crushed to one side, so you know where he was moved from. And to shift him out of it by
            himself Sunde made the curtain cord fast with a rolling hitch — a knot for hauling a
            load along a spar, which no lawyer, priest, doctor, widow or housekeeper in this house
            ties by accident. He cast it off afterwards. He did not think about the rope keeping
            the shape of it.
          </>
        ) : (
          <>
            Halvard Sunde was in the conservatory at {HOUR_OF_DEATH}, and he is the only person in
            the house who could have got into it: the way in was a loosened pane four metres up and
            a rope off the terrace rail. The case rested on water that was in him and not on him, on
            four stones off the rim of a basin, and on the knot the cord was still holding the shape
            of. You had all three of those, or you could have.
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
          {proven.size} findings proven &middot; {heldClues({ held }).size} of {CLUE_IDS.length}{' '}
          clues found &middot; {blots({ diary })} blots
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
