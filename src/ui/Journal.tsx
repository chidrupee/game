/**
 * The journal. Four tabs, and the third one is the game.
 *
 *   People      the case notes, and each suspect's account hour by hour
 *   Evidence    what is held, and what each piece establishes
 *   Findings    pick a conclusion, hand it evidence, watch the page answer
 *   The Case    the four-part sentence, locked until the case stands up
 *
 * The findings tab is deliberately a workbench and not a quiz: nothing is
 * graded until the player presses the pen, the clue list shows everything held
 * rather than only the relevant ones, and a conclusion already proven is
 * closed and cannot be revisited.
 */

import { useState } from 'react';
import {
  ACCUSABLE_LOCATIONS,
  CLUES,
  FINDINGS,
  ROOMS,
  ROOM_NARRATOR,
  SLOTS,
  SOLUTION_REQUIRES,
  SUSPECTS,
  type AccusableLocation,
  type ClueId,
  type SlotId,
  type SuspectId,
} from '@/game/mystery';
import { PLACE_NAMES, ROOM_CHROME } from '@/game/discovery';
import { CASE_NOTES, TESTIMONY } from '@/game/people';
import {
  blots,
  canAccuse,
  heldClues,
  missingForAccusation,
  provenIds,
  useGame,
} from '@/game/store';
import { Button, Panel, Rule, SmallCaps } from './atoms';

type Tab = 'people' | 'evidence' | 'findings' | 'case';


const TABS: readonly { id: Tab; label: string }[] = [
  { id: 'people', label: 'People' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'findings', label: 'Findings' },
  { id: 'case', label: 'The Case' },
];

export function Journal({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('people');
  const diary = useGame((s) => s.diary);

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[var(--page)]">
      <div className="mx-auto max-w-3xl px-6 py-8">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-light tracking-wide">The Case Book</h2>
          <Button onClick={onClose}>Close</Button>
        </div>

        <nav className="mt-6 flex flex-wrap gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={[
                'px-3 py-1.5 text-[0.65rem] smallcaps uppercase transition-colors',
                tab === t.id
                  ? 'bg-[var(--accent)] text-[var(--page)]'
                  : 'border border-current/20 hover:border-current/50',
              ].join(' ')}
            >
              {t.label}
            </button>
          ))}
          <span className="ml-auto self-center text-[0.65rem] smallcaps uppercase opacity-40">
            {provenIds({ diary }).size} proven &middot; {blots({ diary })} blots
          </span>
        </nav>

        <Rule className="my-6" />

        {tab === 'people' ? <People /> : null}
        {tab === 'evidence' ? <Evidence /> : null}
        {tab === 'findings' ? <Findings /> : null}
        {tab === 'case' ? <TheCase /> : null}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- people */

function People() {
  const [who, setWho] = useState<SuspectId | 'auguste'>('auguste');
  const visited = useGame((s) => s.visited);
  const heard = useGame((s) => s.heard);
  const held = useGame((s) => s.held);
  const diary = useGame((s) => s.diary);
  const hear = useGame((s) => s.hear);
  const note = CASE_NOTES[who];
  const isSuspect = who !== 'auguste';
  // The tell is only readable once the player has stood in that person's own
  // account. Derived from ROOM_NARRATOR rather than matched on prose, so
  // renaming a room cannot silently lock a case note shut.
  const theirRoom = ROOMS.find((r) => ROOM_NARRATOR[r] === who);
  const roomSeen = !isSuspect || (theirRoom !== undefined && visited.includes(theirRoom));

  // A note is written once the case has reached it. The dossiers hold the
  // whole plot, so shown in full they are a solution sheet.
  const have = new Set<string>([...held, ...provenIds({ diary })]);
  const known = (needs: readonly string[] | undefined) =>
    !needs || needs.every((n) => have.has(n));
  const written = note.notes.filter((line) => known(line.needs));
  const unwritten = note.notes.length - written.length;

  return (
    <div>
      <div className="flex flex-wrap gap-1">
        {(['auguste', ...SUSPECTS] as const).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setWho(id)}
            className={[
              'px-3 py-1.5 text-[0.65rem] smallcaps uppercase transition-colors',
              who === id ? 'border border-[var(--accent)]' : 'border border-current/15 opacity-60',
            ].join(' ')}
          >
            {CASE_NOTES[id].short}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <h3 className="text-xl font-light">{note.name}</h3>
        <SmallCaps className="text-[0.6rem] uppercase opacity-45">
          {note.standing} &middot; {note.age}
        </SmallCaps>
        <p className="mt-3 italic opacity-70">{note.first}</p>

        <div className="mt-5 space-y-3">
          {written.map((line, i) => (
            <p key={i} className="text-[0.95rem] leading-relaxed opacity-85">
              {line.text}
            </p>
          ))}
          {unwritten > 0 ? (
            <p className="pt-1 text-xs italic opacity-35">
              {unwritten === 1
                ? 'One more note on this person, not yet written.'
                : `${unwritten} more notes on this person, not yet written.`}
            </p>
          ) : null}
        </div>

        <Panel className="mt-6">
          <SmallCaps className="text-[0.6rem] uppercase opacity-45">Wants</SmallCaps>
          <p className="mt-2 leading-relaxed">
            {known(note.wantsNeeds) ? note.wants : note.wantsUntil}
          </p>
          {roomSeen ? (
            <>
              <Rule className="my-4" />
              <SmallCaps className="text-[0.6rem] uppercase opacity-45">The crack in it</SmallCaps>
              <p className="mt-2 leading-relaxed">{note.tell}</p>
            </>
          ) : null}
        </Panel>

        {isSuspect ? (
          <div className="mt-8">
            <SmallCaps className="text-[0.6rem] uppercase opacity-45">The evening</SmallCaps>
            <ul className="mt-3 space-y-px">
              {SLOTS.map((slot) => {
                const key = `${who}:${slot}`;
                const listened = heard.includes(key);
                return (
                  <li key={slot}>
                    <button
                      type="button"
                      onClick={() => hear(who, slot)}
                      className="flex w-full gap-4 py-2 text-left hover:bg-current/[0.04]"
                    >
                      <span className="w-14 shrink-0 font-mono text-xs opacity-50">{slot}</span>
                      <span className={listened ? 'leading-relaxed' : 'leading-relaxed opacity-35'}>
                        {listened
                          ? TESTIMONY[who][slot as SlotId]
                          : 'Ask where they were.'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- evidence */

function Evidence() {
  const held = useGame((s) => s.held);
  const clues = [...heldClues({ held })];

  if (clues.length === 0) {
    return <p className="opacity-50">Nothing yet. Go and look at things.</p>;
  }

  return (
    <ul className="space-y-5">
      {clues.map((id) => (
        <li key={id}>
          <div className="flex items-baseline gap-3">
            <h3 className="text-[1.05rem]">{CLUES[id].name}</h3>
            <SmallCaps className="text-[0.55rem] uppercase opacity-35">
              {ROOM_CHROME[CLUES[id].room].title}
            </SmallCaps>
          </div>
          <p className="mt-1 text-[0.95rem] leading-relaxed opacity-75">{CLUES[id].establishes}</p>
          {CLUES[id].exonerates ? (
            <p className="mt-1 text-xs smallcaps uppercase text-[var(--accent)]">
              Clears {CASE_NOTES[CLUES[id].exonerates!].name}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/* -------------------------------------------------------------- findings */

function Findings() {
  const held = useGame((s) => s.held);
  const diary = useGame((s) => s.diary);
  const cite = useGame((s) => s.cite);
  const [openFinding, setOpenFinding] = useState<string | null>(null);
  const [picked, setPicked] = useState<ClueId[]>([]);
  const [said, setSaid] = useState<{ nib: string; margin: string } | null>(null);

  const clues = [...heldClues({ held })];
  const proven = provenIds({ diary });

  const toggle = (id: ClueId) =>
    setPicked((p) => (p.includes(id) ? p.filter((c) => c !== id) : [...p, id]));

  const open = (id: string) => {
    setOpenFinding(id === openFinding ? null : id);
    setPicked([]);
    setSaid(null);
  };

  const press = () => {
    if (!openFinding) return;
    const judgement = cite(openFinding, picked);
    setSaid({ nib: judgement.nib, margin: judgement.margin });
    if (judgement.verdict === 'proven') setPicked([]);
  };

  return (
    <div>
      <p className="mb-5 text-sm leading-relaxed opacity-55">
        A conclusion is only worth writing down if you can say what it rests on. Choose one, hand it
        the evidence, and press the pen.
      </p>

      <ul className="space-y-1">
        {FINDINGS.map((finding) => {
          const isProven = proven.has(finding.id);
          const isOpen = openFinding === finding.id;
          const required = SOLUTION_REQUIRES.includes(finding.id);
          return (
            <li key={finding.id} className="border-b border-current/10 last:border-0">
              <button
                type="button"
                onClick={() => (isProven ? undefined : open(finding.id))}
                disabled={isProven}
                className="flex w-full items-baseline gap-3 py-3 text-left disabled:cursor-default"
              >
                {/* The statement is the answer. Before it is proven the
                    journal shows the question, or a list of outstanding work
                    hands the player the solution to read. */}
                <span className={isProven ? 'nib-flourish leading-relaxed' : 'leading-relaxed'}>
                  {isProven ? finding.text : finding.question}
                </span>
                {required && !isProven ? (
                  <span className="ml-auto shrink-0 text-[0.55rem] smallcaps uppercase opacity-35">
                    needed
                  </span>
                ) : null}
              </button>

              {isOpen ? (
                <div className="pb-5">
                  <SmallCaps className="text-[0.6rem] uppercase opacity-45">It rests on</SmallCaps>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {clues.map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggle(id)}
                        className={[
                          'px-2.5 py-1 text-xs transition-colors',
                          picked.includes(id)
                            ? 'bg-[var(--accent)] text-[var(--page)]'
                            : 'border border-current/20 hover:border-current/60',
                        ].join(' ')}
                      >
                        {CLUES[id].name}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center gap-4">
                    <Button tone="loud" onClick={press}>
                      Write it in
                    </Button>
                    {said ? (
                      <span className={`nib-${said.nib} text-sm italic`}>{said.margin}</span>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      {diary.length > 0 ? (
        <div className="mt-10">
          <SmallCaps className="text-[0.6rem] uppercase opacity-45">The page so far</SmallCaps>
          <ul className="mt-3 space-y-2 pl-4">
            {diary.map((entry) => (
              <li key={entry.id} className={`nib-${entry.verdict === 'proven' ? 'flourish' : entry.verdict === 'thin' ? 'grey' : 'blot'} text-sm leading-relaxed`}>
                {entry.verdict === 'proven'
                  ? FINDINGS.find((f) => f.id === entry.findingId)?.text
                  : FINDINGS.find((f) => f.id === entry.findingId)?.question}
                <span className="ml-2 italic opacity-50">{entry.margin}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------- the case */

function TheCase() {
  const diary = useGame((s) => s.diary);
  const held = useGame((s) => s.held);
  const accuse = useGame((s) => s.accuse);
  const outcome = useGame((s) => s.outcome);
  const [who, setWho] = useState<SuspectId | null>(null);
  const [where, setWhere] = useState<AccusableLocation | null>(null);
  const [when, setWhen] = useState<SlotId | null>(null);
  const [by, setBy] = useState<ClueId | null>(null);

  const ready = canAccuse({ diary });
  const missing = missingForAccusation({ diary });
  const clues = [...heldClues({ held })];
  const complete = who && where && when && by;

  if (outcome) {
    return (
      <Panel>
        <SmallCaps className="text-[0.6rem] uppercase opacity-45">The verdict</SmallCaps>
        <p className="mt-3 text-lg leading-relaxed">
          {outcome.correct
            ? 'It holds. All four parts, and the evidence under each of them.'
            : 'It does not hold.'}
        </p>
        {!outcome.correct ? (
          <ul className="mt-4 space-y-1 text-sm">
            {(['who', 'where', 'when', 'provenBy'] as const).map((part) => (
              <li key={part} className={outcome.parts[part] ? '' : 'opacity-45'}>
                <span className="smallcaps uppercase text-[0.6rem] opacity-50">{part}</span>{' '}
                {outcome.parts[part] ? 'right' : 'wrong'}
              </li>
            ))}
          </ul>
        ) : null}
      </Panel>
    );
  }

  if (!ready) {
    return (
      <div>
        <p className="leading-relaxed opacity-70">
          You can accuse anybody you like of anything you like. The house will not listen until the
          case stands up on its own.
        </p>
        <Panel className="mt-5">
          <SmallCaps className="text-[0.6rem] uppercase opacity-45">Still wanted</SmallCaps>
          <ul className="mt-3 space-y-1.5">
            {missing.map((id) => (
              <li key={id} className="text-sm leading-relaxed opacity-70">
                {FINDINGS.find((f) => f.id === id)?.question}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    );
  }

  return (
    <div>
      <p className="text-lg leading-relaxed">
        <span className="opacity-50">I accuse </span>
        <Slot value={who ? CASE_NOTES[who].name : null} />
        <span className="opacity-50"> of killing Auguste Veyle in the </span>
        <Slot value={where ? PLACE_NAMES[where] : null} />
        <span className="opacity-50"> at </span>
        <Slot value={when} />
        <span className="opacity-50">, and I can prove it with </span>
        <Slot value={by ? CLUES[by].name : null} />
        <span className="opacity-50">.</span>
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Choice label="Who" options={SUSPECTS.map((s) => [s, CASE_NOTES[s].short])} value={who} onPick={setWho} />
        <Choice label="Where" options={ACCUSABLE_LOCATIONS.map((l) => [l, PLACE_NAMES[l]])} value={where} onPick={setWhere} />
        <Choice label="When" options={SLOTS.map((s) => [s, s])} value={when} onPick={setWhen} />
        <Choice label="Proven by" options={clues.map((c) => [c, CLUES[c].name])} value={by} onPick={setBy} />
      </div>

      <div className="mt-8">
        <Button
          tone="loud"
          disabled={!complete}
          onClick={() => complete && accuse({ who: who!, where: where!, when: when!, provenBy: by! })}
        >
          Present the case
        </Button>
        <p className="mt-3 text-xs opacity-40">
          One sentence, four parts, and no second attempt.
        </p>
      </div>
    </div>
  );
}

function Slot({ value }: { value: string | null }) {
  return value ? (
    <span className="text-[var(--accent)]">{value}</span>
  ) : (
    <span className="opacity-25">__________</span>
  );
}

function Choice<T extends string>({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T | null;
  onPick: (v: T) => void;
}) {
  return (
    <div>
      <SmallCaps className="text-[0.6rem] uppercase opacity-45">{label}</SmallCaps>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {options.map(([id, text]) => (
          <button
            key={id}
            type="button"
            onClick={() => onPick(id)}
            className={[
              'px-2.5 py-1 text-xs transition-colors',
              value === id
                ? 'bg-[var(--accent)] text-[var(--page)]'
                : 'border border-current/20 hover:border-current/60',
            ].join(' ')}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
