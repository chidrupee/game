/**
 * The people, as the player meets them.
 *
 * `mystery.ts` holds what is *true* about these five. This file holds what they
 * are like — the case notes the player reads, and the exact words each one uses
 * to account for the evening.
 *
 * The testimony here is written against `CLAIMS`, never against `TRUTH`. Where
 * somebody lies, the line is still in their own voice and still internally
 * consistent, because a lie that reads as a lie is not worth catching. The
 * tests check that every line agrees with the claim it is standing in for.
 */

import { CLAIMS, SLOTS, SUSPECTS, VICTIM, type PersonId, type SlotId, type SuspectId } from './mystery';

/* ------------------------------------------------------------- case notes */

export interface CaseNoteLine {
  readonly text: string;
  /** Clue ids and/or finding ids. All of them, or the line stays unwritten. */
  readonly needs?: readonly string[];
}

export interface CaseNote {
  readonly id: PersonId;
  readonly name: string;
  /** For tabs and chips. Two Veyles in this house, so surnames will not do. */
  readonly short: string;
  /** Under the name, in small capitals. */
  readonly standing: string;
  readonly age: number;
  /** One line, the first impression, before any of the notes are read. */
  readonly first: string;
  /**
   * The notes proper, one paragraph at a time.
   *
   * A paragraph with `needs` stays unwritten until the player holds every one
   * of those clues, or has proven findings with those ids. This is not
   * flavour-gating: the dossiers contain the entire plot, and printed in full
   * on the title screen they tell the player who did it, why, and at what
   * hour, before they have looked at anything. A case note should fill in as
   * the case does.
   */
  readonly notes: readonly CaseNoteLine[];
  /** What this person wants, in their own estimation. Shown last. */
  readonly wants: string;
  /** What `wants` is replaced by until the case has got that far. */
  readonly wantsUntil: string;
  /** Clues or findings that turn `wantsUntil` into `wants`. */
  readonly wantsNeeds: readonly string[];
  /** How this person's account fails. Visible only after their room is entered. */
  readonly tell: string;
  /** The room that is this person's account of the evening. */
  readonly room: string;
}

export const CASE_NOTES: Readonly<Record<PersonId, CaseNote>> = {
  auguste: {
    id: 'auguste',
    name: 'Auguste Veyle',
    short: 'Auguste',
    standing: 'The deceased',
    age: 68,
    first: 'Found in the conservatory at twenty past midnight, under his own glass roof.',
    notes: [
      { text:
        'Shipping. Forty-one years of it, beginning with a half share in a coastal barge and ending with a house that has a name instead of a number. The portraits in the Long Room are all of him at different weights.' },
      { text:
        'Seven months ago Dr Rauch told him what the pain in his side was and roughly how long it would take. He told nobody else, which is consistent with everything else known about him.' },
      { text:
        'He spent those seven months doing two things. The first was having a new will drawn: the company wound up rather than inherited, and the proceeds paid to nine families in three coastal towns. The second was quieter — going back through twenty-two years of company records and taking his wife’s name out of all of them.',
        needs: ['will'] },
      { text:
        'That second act is the one worth sitting with. It looks like spite and it is not. A name on those records is a name on a scheme that drowned nine men. He was burying her part in it so thoroughly that nobody could ever prosecute her for it, and paying the families himself, and leaving her nothing, all at once, and he did not explain any of it to her.',
        needs: ['company-record'] },
      { text:
        'He booked two tickets to Alexandria for the fourteenth. Both in use. He meant to take her, show her the sea he had spent his life selling, come home and cut her off forever. Whether that is cruelty or mercy is the question the house has not settled.',
        needs: ['tickets'] },
    ],
    wants: 'To die with the ledger clean and the nine paid, and to be the only one who knows what it cost.',
    wantsUntil: 'Something settled before the year is out, and settled quietly.',
    wantsNeeds: ['will'],
    tell: 'He is the only person in this house who never accounted for his evening, and the only one who could not.',
    room: 'the Long Room, which is nobody’s account and the only true one',
  },
  theodora: {
    id: 'theodora',
    name: 'Theodora Veyle',
    short: 'Theodora',
    standing: 'His wife',
    age: 61,
    first: 'Composed, in grey, and the only person who thought to telephone for the police.',
    notes: [
      { text:
        'Married at thirty-nine, which the household still finds late and which she has never once explained. Before that: a clerk in a marine insurance office, where she was very good and extremely badly paid.' },
      { text:
        'The empire is hers. Not in the sentimental sense — in the sense that the routes, the tonnage, the twelve-year freight contracts and the three bad years that should have ended the company and did not are all her arithmetic. His name is on it because in 1904 a woman’s name on it meant no contracts at all. This arrangement was never resented. It was the plan.',
        needs: ['company-record'] },
      { text:
        'Twenty-two years ago, when the company had four barges and debts against all four, she worked out that three of them were worth more scuttled than sailed. The insurance would clear the debt and leave enough for a fifth hull. The crews were to be ashore. The crews were not ashore. Nine men drowned, in water she had calculated to the foot and never seen.',
        needs: ['company-record'] },
      { text:
        'She has not mentioned it since the week it happened. There is no evidence she has thought about anything else. The house she built has a glass roof and a fountain and no view of the water from any window on any floor, which is either a coincidence or the most expensive avoidance in the county.',
        needs: ['company-record'] },
      { text:
        'Eleven days ago she found the will draft. Not in the safe — in his coat, where he had been careless, because he was dying and had stopped being careful. She read it twice, put it back, and said nothing to anyone, including him.',
        needs: ['will'] },
      { text:
        'What is in that draft is not the loss of the money. It is that the company she built is to be shut, the records she built it in are being scrubbed of her, and the man scrubbing them is going to be dead inside the year. After that there is no one alive who knows she made any of it. Her life becomes forty years of standing beside somebody.',
        needs: ['will', 'valuation'] },
      { text:
        'She is not protecting herself from prosecution. He had already done that, thoroughly, as a kindness. She is protecting the fact that she existed.',
        needs: ['company-record', 'will'] },
    ],
    wants: 'To remain the author of her own work, by whatever means the evening allows.',
    wantsUntil: 'To be told what her husband has been doing in the record room for seven months.',
    wantsNeeds: ['company-record', 'will'],
    tell: 'Her account is the only one with no gap in it at all. Nobody’s evening is that tidy, and hers is tidiest exactly where it matters.',
    room: 'the hall of the fountain and the painted demigods',
  },
  rauch: {
    id: 'rauch',
    name: 'Dr Emil Rauch',
    short: 'Dr Rauch',
    standing: 'Physician to the house',
    age: 47,
    first: 'Talks a great deal, drinks carefully, and has looked at the door four times.',
    notes: [
      { text:
        'Attending physician for nine years, godfather to nobody, invited to everything. The Veyles are three quarters of his income and all of his standing.' },
      { text:
        'He has a system. It is a real system, in the sense that he has written it down and revised it, and it works for long enough each time to convince him the next revision will fix the rest. He is in to a man in the city for a sum he could clear in eleven years of honest practice.' },
      { text:
        'He is the one who told Auguste how long he had. He is also the only person outside the household who was in the house the afternoon the solicitor came, and a physician is furniture: nobody stops talking when one walks through a room.',
        needs: ['safe'] },
      { text:
        'So he knew, a fortnight ago, what the new will said. What he did with that is the whole of him. He wrote to Auguste — three drafts of the letter, each one worse than the last — and suggested the knowledge might stay private. Auguste’s reply was to ask whether he would like his debts cleared instead, in exchange for never mentioning it again. Rauch said yes.',
        needs: ['will'] },
      { text:
        'Then he sold the same knowledge to Theodora, for exactly the sum of the debts, and took both payments. He is in the unusual position of having been paid twice for one secret by the two people it was about.',
        needs: ['will', 'ledger'] },
      { text:
        'Which leaves the letter. Auguste kept it, as he kept everything, in the study safe — proof in Rauch’s own hand that he had tried it on. That is what he was doing at the safe during the soirée. He is not a thief by temperament, which is why he made such a poor job of it: he took his letter, and then the loose notes, and a bond, and then stood there with the door open and read the will draft properly for the first time, and took that too.',
        needs: ['safe', 'register'] },
      { text:
        'He does not think of himself as a man who has done anything to anybody. He thinks of himself as a man who is unlucky with cards.',
        needs: ['safe', 'will'] },
    ],
    wants: 'Not to be looked at closely by anyone, ever, about anything.',
    wantsUntil: 'Not to be looked at closely by anyone, ever, about anything.',
    wantsNeeds: [],
    tell: 'He puts himself on the terrace for the hours that matter. He has no idea what is under the terrace.',
    room: 'the interrogation room, one bulb, one table',
  },
  ocampo: {
    id: 'ocampo',
    name: 'Mr Nestor Ocampo',
    short: 'Ocampo',
    standing: 'Partner, in the loosest sense',
    age: 54,
    first: 'Arrived late, arrived uninvited, and brought his own bottle.',
    notes: [
      { text:
        'Brokered the southern routes for eleven years and skimmed them for nine. Not spectacularly — a long, patient, deniable percentage, the kind that only shows up if someone adds eleven years together on one sheet of paper.' },
      { text:
        'Someone did. Six weeks ago Auguste sent for the southern accounts and sat with them for two days. Ocampo knows he sat with them. He does not know what conclusion was reached, and the not knowing has been eating him since.' },
      { text:
        'He came to the house that night without an invitation, with terms in his pocket: a buy-out of his share at a price that assumed the skimming would never be mentioned. He never got to put them.',
        needs: ['agreement'] },
      { text:
        'He is a double-crosser by trade and a coward by constitution, which is a combination that makes him look guilty of absolutely everything. He will lie about where he was standing for no reason at all, reflexively, and then be unable to explain why.',
        needs: ['ribbon'] },
      { text:
        'He spent the hour that matters in the bonded cellar, counting what was down there and working out what it was worth, which is both entirely in character and the single luckiest thing that has ever happened to him.',
        needs: ['hatch'] },
    ],
    wants: 'Out, with the skimming unmentioned and the share bought at his price.',
    wantsUntil: 'Out, with his share bought at his price.',
    wantsNeeds: [],
    tell: 'Everything points at him. That is what should start to bother you about it.',
    room: 'the desert, the covered faces, the inscribed trunks',
  },
  austra: {
    id: 'austra',
    name: 'Austra Belrose',
    short: 'Mrs Belrose',
    standing: 'Housekeeper',
    age: 58,
    first: 'Was not asked to sit down, and did not.',
    notes: [
      { text:
        'Thirty-one years in the house. Came with the house, in the sense that she was keeping it before the Veyles bought it and simply continued.' },
      { text:
        'She keeps a ledger. Not accounts — movement. Who went where and at what hour, every day, for thirty-one years, in a shorthand she devised herself because the household used to read over her shoulder. It is not surveillance. It is a woman keeping track of a building.',
        needs: ['glyphs'] },
      { text:
        'Her routine at eleven is fixed and has been for a decade: light the conservatory candle, bolt the bonded cellar from the stair side, go up, turn down the beds, come down again at twenty to twelve.',
        needs: ['ledger'] },
      { text:
        'Four winters ago her hands failed her for a month — swelling, no grip, could not carry a tray. Theodora kept her on, told the household nothing, and quietly did her work herself for four weeks. Neither of them has ever referred to it. Austra has never forgotten it and would not know how to describe what she owes.',
        needs: ['scratch'] },
      { text:
        'She knows nothing about the barges. She has never seen a company record in her life. This matters: her loyalty is to a woman who was once kind to her, not to anything she has weighed up.',
        needs: ['company-record'] },
      { text:
        'At twenty to twelve she wrote the slot down as she always does, and then struck it out. It is the only struck-out entry in thirty-one years of ledgers.',
        needs: ['scratch'] },
    ],
    wants: 'For the house to be in order, and for one person in it never to be asked a question.',
    wantsUntil: 'For the house to be in order.',
    wantsNeeds: ['scratch'],
    tell: 'She does not lie. She has never lied. There is a single hole in her account, and she put it there herself.',
    room: 'the mural corridor, where the figures have no faces and the writing can be learned',
  },
} as const;

/* -------------------------------------------------------------- testimony */

/**
 * Each suspect's own words for each slot. Written against `CLAIMS`: a lie is
 * delivered in the same register as the truth, with no tell in the prose.
 */
export const TESTIMONY: Readonly<Record<SuspectId, Readonly<Record<SlotId, string>>>> = {
  theodora: {
    '9:00': 'In the drawing room. Receiving. I received for four hours, which is what the evening was for.',
    '9:40': 'The drawing room. Mrs Aubrey wanted to talk about her son and I let her.',
    '10:20': 'The drawing room. I did not sit down all evening, if that is the next question.',
    '11:00': 'The drawing room. There were nineteen people in it and I spoke to all of them.',
    '11:40': 'The drawing room. I am aware of how that sounds. It happens to be where I was.',
    '12:20': 'The drawing room, when Austra came in. I telephoned from the hall at once.',
  },
  rauch: {
    '9:00': 'Downstairs, in the thick of it. Drawing room. I had barely got my coat off.',
    '9:40': 'I went up to the terrace. I wanted air and the drawing room is a furnace in October.',
    '10:20': 'Back down. Drawing room. Somebody was at the piano and playing it badly.',
    '11:00': 'The terrace again. I am a poor guest, I know. I prefer the cold.',
    '11:40': 'Still the terrace. Alone, which I realise does me no good whatsoever.',
    '12:20': 'Down in the drawing room when the housekeeper came through. I went to him at once — there was nothing to be done.',
  },
  ocampo: {
    '9:00': 'The drawing room. I came in with the second wave, nobody noticed me.',
    '9:40': 'The study. I wanted a word with Auguste and I got four minutes of one.',
    '10:20': 'The drawing room. Near the window. The one with the long curtain.',
    '11:00': 'The drawing room. Still by the window. I do not like crowds.',
    '11:40': 'The drawing room. I had a drink in my hand the entire evening, ask anyone.',
    '12:20': 'The drawing room, with everybody else, when the shouting started.',
  },
  austra: {
    '9:00': 'The drawing room, with the trays. Nineteen guests and two girls up from the village.',
    '9:40': 'The study. Mr Veyle wanted the fire built up, and Mr Ocampo was in with him.',
    '10:20': 'The kitchen. The second service does not plate itself.',
    '11:00': 'Mr Veyle’s room. Eleven is the beds. Before that the candle and the cellar bolt, as always.',
    '11:40': '—',
    '12:20': 'The kitchen. Then the conservatory, because the candle wanted seeing to, and that is when I found him.',
  },
} as const;

/** Austra's struck-out slot, as the ledger shows it rather than as she says it. */
export const STRUCK_SLOT: SlotId = '11:40';

/* ------------------------------------------------------------- derivation */

export const PEOPLE: readonly PersonId[] = [VICTIM, ...SUSPECTS] as const;

/** Where a suspect places themselves, in their words, for a slot. */
export function accountOf(who: SuspectId, slot: SlotId): string {
  return TESTIMONY[who][slot];
}

/** Every slot in which this suspect says nothing at all. */
export function silentSlots(who: SuspectId): SlotId[] {
  return SLOTS.filter((slot) => CLAIMS[who][slot] === null);
}
