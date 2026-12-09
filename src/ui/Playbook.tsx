/**
 * The playbook.
 *
 * Who is in the house, what each of them wants, and the hour-by-hour account
 * each gives of the evening. Lifted out of the Case Book, because the two are
 * different gestures: the Case Book is where you argue, and this is who you
 * are arguing about.
 *
 * Everything here is gated. A dossier shown in full is a solution sheet, so a
 * paragraph is written only once the case has reached it, the crack in a
 * person's story is readable only once you have stood in their own account of
 * the evening, and an unasked hour says only that you have not asked.
 */

import { useState } from 'react';
import { ROOMS, ROOM_NARRATOR, SLOTS, SUSPECTS, type SlotId, type SuspectId } from '@/game/mystery';
import { CASE_NOTES, TESTIMONY } from '@/game/people';
import { provenIds, useGame } from '@/game/store';
import { Button, Panel, Rule, SmallCaps } from './atoms';

export function Playbook({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[var(--page)]">
      <div className="mx-auto max-w-3xl px-6 py-8">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-light tracking-wide">The Playbook</h2>
          <Button onClick={onClose}>Close</Button>
        </div>
        <Rule className="my-6" />
        <Dossier />
      </div>
    </div>
  );
}

function Dossier() {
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
        <SmallCaps className="text-[0.6rem] uppercase opacity-65">
          {note.standing} &middot; {note.age}
        </SmallCaps>
        <p className="mt-3 italic opacity-70">{note.first}</p>

        <div className="mt-5 space-y-3">
          {written.map((line, i) => (
            <p key={i} className="settle text-[0.95rem] leading-relaxed opacity-85">
              {line.text}
            </p>
          ))}
          {unwritten > 0 ? (
            <p className="pt-1 text-xs italic opacity-55">
              {unwritten === 1
                ? 'One more note on this person, not yet written.'
                : `${unwritten} more notes on this person, not yet written.`}
            </p>
          ) : null}
        </div>

        <Panel className="mt-6">
          <SmallCaps className="text-[0.6rem] uppercase opacity-65">Wants</SmallCaps>
          <p className="mt-2 leading-relaxed">
            {known(note.wantsNeeds) ? note.wants : note.wantsUntil}
          </p>
          {roomSeen ? (
            <>
              <Rule className="my-4" />
              <SmallCaps className="text-[0.6rem] uppercase opacity-65">The crack in it</SmallCaps>
              <p className="mt-2 leading-relaxed">{note.tell}</p>
            </>
          ) : null}
        </Panel>

        {isSuspect ? (
          <div className="mt-8">
            <SmallCaps className="text-[0.6rem] uppercase opacity-65">The evening</SmallCaps>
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
                      <span
                        className={
                          listened ? 'settle leading-relaxed' : 'leading-relaxed opacity-55'
                        }
                      >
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
