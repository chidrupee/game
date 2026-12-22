/**
 * The people, as the player meets them.
 *
 * `mystery.ts` holds what is *true* about these eight. This file holds what they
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
    age: 64,
    first: 'Found in the conservatory at twenty past midnight, under his own glass roof, dry.',
    notes: [
      { text:
        'Coastal shipping. Forty years of it, beginning with a half share in a barge and ending with a house that has a name instead of a number.' },
      { text:
        'His heart has eight months in it at the outside, and he has known that since the spring. He told his physician to tell nobody, and his physician did as he was told, for a fee.' },
      { text:
        'He spent those months having a document drawn, and he announced at dinner that he would put his name to it at midnight, in front of everybody. He let them all believe it was a reckoning.',
        needs: ['deed'] },
      { text:
        'It was a release. Payment to each of the nine families, against the surrender of every claim arising out of 1962, for ever and against all parties. Not an admission. A lid, with money on top of it.',
        needs: ['schedule'] },
      { text:
        'Which is the thing to sit with: he gathered the people the drowning made, told them the truth was coming, and put a waiver on the table. Whether that is cowardice or the last efficient act of an efficient man is the question the house has not settled.',
        needs: ['the-waiver'] },
    ],
    wants: 'The thing closed, paid for, and closed in writing, before his heart closes it for him.',
    wantsUntil: 'Something settled before the year is out, and settled quietly.',
    wantsNeeds: ['deed'],
    tell: 'He is the only person in this house who never accounted for his evening, and the only one who could not.',
    room: 'the Long Room, which is nobody’s account and the only true one',
  },

  theodora: {
    id: 'theodora',
    name: 'Theodora Veyle',
    short: 'Theodora',
    standing: 'His wife',
    age: 51,
    first: 'Composed, in grey, and the only person who thought to telephone for the police before remembering the line was down.',
    notes: [
      { text:
        'A clerk in a marine insurance office at twenty, where she was very good and extremely badly paid. Married at twenty-two, which the household still finds early and which she has never once explained.' },
      { text:
        'The company is hers. The routes, the tonnage, the twelve-year freight contracts and the three bad years that should have finished it and did not are all her arithmetic. His name was on it because in 1962 hers on it meant no contracts at all.',
        needs: ['claim-file'] },
      { text:
        'In the spring of 1962 the company had four barges and debts against all four, and she worked out that three of them were worth more on the bottom than afloat. The crews were to be ashore. The crews were not ashore.',
        needs: ['true-crime'] },
      { text:
        'Nine men drowned in water she had calculated to the foot and never seen. She has spent thirty years in a house built out of the claim, deciding whether not intending it counts for anything.',
        needs: ['certificates'] },
      { text:
        'She is named in the schedule. Signed and witnessed, it is the only paper in the world that says what she did, and it was going to sit in a strongroom with her name on it for the rest of her life.',
        needs: ['schedule'] },
    ],
    wants: 'Midnight not to happen, and the version of her life that survives it to go on surviving.',
    wantsUntil: 'Not to be spoken to as though she were furniture in her own house.',
    wantsNeeds: ['schedule'],
    tell: 'Her account has no door in it and no window. Nothing came in or out of the room she describes all evening, including her.',
    room: 'the marble hall of the nine, which she built with the claim money',
  },

  rauch: {
    id: 'rauch',
    name: 'Dr Emil Rauch',
    short: 'Rauch',
    standing: 'His physician',
    age: 49,
    first: 'The first to reach the body and the first to say there was nothing to be done.',
    notes: [
      { text:
        'Nine years as the Veyle physician, on a retainer that is generous by any measure and extraordinary by the measure of the work involved.' },
      { text:
        'He was fifteen in 1962. His father signed the nine certificates — all nine, in one week, in one hand, with no body recovered for any of them.',
        needs: ['certificates'] },
      { text:
        'The fee for the signing is entered in his father’s day-book as a consultancy, paid across four quarters, and it is the sum that paid for Emil’s medical education. He has built a careful, respectable life on a transaction he was too young to have any part in.',
        needs: ['fee-ledger'] },
      { text:
        'A week before the weekend he dispensed his patient a bottle of heart tablets that are chalk. Not enough to kill a man in a night. Enough to kill him by spring, which was going to happen anyway, and enough to be in him when anybody looks.',
        needs: ['tablets'] },
    ],
    wants: 'His father’s name to stay out of it, and the retainer to continue, which needs a living patient right up until it does not.',
    wantsUntil: 'To be regarded as the family doctor rather than the family’s doctor.',
    wantsNeeds: ['fee-ledger'],
    tell: 'He accounts for a slot in the gallery that the gallery does not account for.',
    room: 'the marble hall, alongside her, because 1962 was the two of them',
  },

  ocampo: {
    id: 'ocampo',
    name: 'Nestor Ocampo',
    short: 'Ocampo',
    standing: 'His advocate',
    age: 43,
    first: 'Running the signing, in a good coat, with a drink he does not drink.',
    notes: [
      { text:
        'Drew the deed himself, and has administered the estate for six years. Neither fact is a secret and both are on his letterhead.' },
      { text:
        'There is an administration charge folded into the sums in the schedule, carried forward six years. It is the exact shape of a hole, and an audit of the release would find it in an afternoon.',
        needs: ['schedule'] },
      { text:
        'At twenty past eleven he stood on the eighth step of the service stair, which is where the stair turns and cannot be seen from either end, and he smoked a cigarette down to the cork while an old man with a stick failed to come down it.',
        needs: ['stub'] },
      { text:
        'And at eleven he left the engrossed copy where the surveyor would read it. He would rather six people stopped the signing than one accountant started on it.',
        needs: ['attempt-ocampo'] },
    ],
    wants: 'The signing to be impossible, and to be the only honest man in the room while it fails.',
    wantsUntil: 'The evening concluded in good order, with the document executed.',
    wantsNeeds: ['schedule'],
    tell: 'Everybody else in the house lies about where they were. He lies about where he was standing, which is a smaller thing and a worse one.',
    room: 'no room of his own — he is heard in the Long Room, where the signing was to be',
  },

  austra: {
    id: 'austra',
    name: 'Austra Belrose',
    short: 'Austra',
    standing: 'Housekeeper, thirty years',
    age: 56,
    first: 'Came through with the news at twenty past midnight, and had already covered him.',
    notes: [
      { text:
        'A village girl on the point in 1962, in service here within the year, and in service here still. The house runs because she runs it and nobody has thanked her for it in a decade.' },
      { text:
        'Her father was on the second barge. She came to work in the house of the man who had drowned him and she has kept his floors for thirty years.',
        needs: ['certificates'] },
      { text:
        'She writes down everything she does. Thirty years of logbooks in her own notation, and the entry for eleven o’clock on the thirteenth, between the candles and the cellar bolt, reads: the lantern light attended to.',
        needs: ['logbook'] },
      { text:
        'Attending to the lantern light meant going up with a ladder, picking the putty out of the pane above his chair and drawing the glazing pins, so that a gale would bring forty pounds of glass down on a man who sat under it at eleven every night of his life.',
        needs: ['attempt-austra'] },
      { text:
        'He was not in the chair. The pane came down at five past midnight into an empty seat. And the pane she loosened is how the man who did manage it got in, which she will never know and you do.',
        needs: ['the-way-in'] },
    ],
    wants: 'Him alive at midnight, with his name on a page. Not the money. The page.',
    wantsUntil: 'For the house to be in order.',
    wantsNeeds: ['logbook'],
    tell: 'She is not ashamed of anything and she is not sorry. She waited. It is the only account in the house that is contradicted by its own author’s handwriting.',
    room: 'the mural corridor — her drawing of the house, where the figures have no faces',
  },

  maren: {
    id: 'maren',
    name: 'Maren Lindqvist',
    short: 'Maren',
    standing: 'Marine surveyor',
    age: 31,
    first: 'The only person here who asked to see the body, and the only one not invited for sentiment.',
    notes: [
      { text:
        'Salvage and survey, eleven years of it, mostly for insurers. She is good at it in the way people are good at the thing they chose at fourteen for a reason.' },
      { text:
        'Her grandfather was on the first barge. She never met him. She went into salvage because of him and has never pretended otherwise to anybody who asked.',
        needs: ['certificates'] },
      { text:
        'Eighteen months ago she dived the three wrecks herself, on an insurer’s contract, and came up with the only fact in this story that cannot be argued with: every seacock on all three was opened from inside, by hand, in sequence.',
        needs: ['survey'] },
      { text:
        'She wrote to him with it. He invited her to dinner. At eleven she read the schedule, understood that midnight was a lid rather than a reckoning, and went down to the conservatory at twenty past with her grandfather’s knife.',
        needs: ['knife'] },
      { text:
        'And could not. She took the knife away again and left the sheath under his chair, which is the most human thing anybody did in this house all night.',
        needs: ['attempt-maren'] },
    ],
    wants: 'Him alive, sworn, and asked questions by somebody who can compel an answer.',
    wantsUntil: 'The survey entered into evidence somewhere it cannot be filed away.',
    wantsNeeds: ['survey'],
    tell: 'She accounts for the whole evening in the Long Room and is the only person whose account the Long Room disproves.',
    room: 'the hundred mile table — her survey, with the water taken out of it',
  },

  moreau: {
    id: 'moreau',
    name: 'Father Sébastien Moreau',
    short: 'Moreau',
    standing: 'Priest of the parish on the point',
    age: 39,
    first: 'Says very little, and has been praying in a room with no one in it.',
    notes: [
      { text:
        'Of the parish on the point, in a village that lost a generation of its men to the sea in one week and has a wall in the church about it.' },
      { text:
        'As a curate he read the service over nine empty coffins, because the sea returned nothing to bury. It was the first funeral of any consequence he had ever taken.',
        needs: ['certificates'] },
      { text:
        'The Veyle money rebuilt the church roof that same year. He has been paying for that roof ever since in a currency nobody can see, and he came this weekend because he was sent for as a confessor.',
        needs: ['fee-ledger'] },
      { text:
        'He found the body at midnight. He stood in the doorway and looked at it and said nothing to anybody for twenty minutes, until the housekeeper found it instead. There is no weapon in this and it is the only sin in the house he will admit to.',
        needs: ['attempt-moreau'] },
    ],
    wants: 'To be told, out loud, by the man himself, so that the nine coffins were not a lie he told.',
    wantsUntil: 'To be of some use to a household that did not ask for him.',
    wantsNeeds: ['attempt-moreau'],
    tell: 'He asserts the whole evening and then strikes one slot out of it. He is the only person who corrects his own statement.',
    room: 'no room of his own — he is heard in the Long Room, at dawn',
  },

  sunde: {
    id: 'sunde',
    name: 'Halvard Sunde',
    short: 'Sunde',
    standing: 'Bosun, retired',
    age: 58,
    first: 'The one who came up. Everyone in the house says it like that, and he lets them.',
    notes: [
      { text:
        'Norwegian, Hull-raised, forty years at sea, and a lung that never came right after 1962. He has never asked the Veyles for a penny and has twice been offered one.' },
      { text:
        'Bosun of the third barge, and the only name on the inquest that belongs to somebody still breathing. The house has treated him as the survivor for thirty years.',
        needs: ['crew-list'] },
      { text:
        'He opened the seacocks on that barge himself, for a share, and he came up because he was the one who knew when to.',
        needs: ['survey'] },
      { text:
        'The eight who did not come up were under a cargo hatch, dogged shut. A hatch is dogged from the deck and never from below.',
        needs: ['sunde-is-ninth'] },
      { text:
        'So he is the one person here for whom midnight is neither money nor justice. Signed, the release brings divers and a court to a hatch with his hands on it. He has lived thirty years on the money and the sympathy and never spent either comfortably.',
        needs: ['the-waiver'] },
    ],
    wants: 'To be left alone by the past, which is the only thing in this house nobody is offering to sell.',
    wantsUntil: 'A quiet weekend, which he did not ask to be invited to.',
    wantsNeeds: ['crew-list'],
    tell: 'He spent the evening on the terrace, which he describes accurately, and the terrace is the conservatory roof.',
    room: 'one bulb and one table — the only room with a living man in it',
  },
} as const;

/* -------------------------------------------------------------- testimony */

/**
 * Each suspect's own words for each slot. Written against `CLAIMS`: a lie is
 * delivered in the same register as the truth, with no tell in the prose.
 */
export const TESTIMONY: Readonly<Record<SuspectId, Readonly<Record<SlotId, string>>>> = {
  theodora: {
    '22:40': 'The Long Room. He had just made his announcement and I was being looked at, so I stood still and let them.',
    '23:00': 'The Long Room. The lights went and I said something calming about candles, which is what I am for.',
    '23:20': 'The Long Room. I did not sit down all evening, if that is the next question.',
    '23:40': 'The Long Room. I am aware of how that sounds. It happens to be where I was.',
    '00:00': 'The Long Room, waiting, with the inkstand out and no husband to put his name to anything.',
    '00:20': 'The conservatory, when Austra came through. I did not go closer than the doorway.',
  },
  rauch: {
    '22:40': 'Downstairs with the rest of them. I had barely got my coat off before he started talking.',
    '23:00': 'The gallery. The Long Room is a furnace in October and I prefer the cold.',
    '23:20': 'Still the gallery. Alone, which I realise does me no good whatsoever.',
    '23:40': 'The gallery. One can see the whole length of the Long Room from it, and I was watching them wait.',
    '00:00': 'Down in the Long Room for midnight, because I assumed there would be a scene and I am paid to be present at those.',
    '00:20': 'The conservatory. I went to him at once. There was nothing to be done and there had not been for some minutes.',
  },
  ocampo: {
    '22:40': 'The Long Room, with the engrossed copy, answering the same question from four people in turn.',
    '23:00': 'The Long Room. When the lights went I put my hand flat on the deed, which is instinct in my trade.',
    '23:20': 'The Long Room. By the long curtain. I do not care for crowds and that is the edge of one.',
    '23:40': 'The Long Room. I had a glass in my hand the entire evening, ask anybody.',
    '00:00': 'The Long Room. Midnight came and went and I said nothing, because it was not my document to be anxious about.',
    '00:20': 'The Long Room, with everybody else, when the shouting started.',
  },
  austra: {
    '22:40': 'The kitchen. Fourteen for dinner and two girls up from the village.',
    '23:00': 'The kitchen. The power went at eleven and I had the candles out of the press before anybody thought to ask.',
    '23:20': 'The cellar. Eleven twenty is the bolt, gale or no gale.',
    '23:40': 'The kitchen. Banking the range down for the night.',
    '00:00': 'The kitchen. I heard nothing. The kitchen is at the other end of the house and the roof was coming off.',
    '00:20': 'The conservatory, because the candle wanted seeing to. That is when I found him.',
  },
  maren: {
    '22:40': 'The Long Room. He announced it looking straight at me, which I think was meant kindly.',
    '23:00': 'The Long Room. I read the schedule by candle. It took me about four minutes to understand what I was reading.',
    '23:20': 'The Long Room. Sitting down, by then.',
    '23:40': 'The gallery. I wanted to not be looked at for a quarter of an hour.',
    '00:00': 'The gallery. I heard the clock and I did not go down for it.',
    '00:20': 'The conservatory. I asked to see him and nobody stopped me.',
  },
  moreau: {
    '22:40': 'The chapel. It is a room with a cross in it and a chair, and he keeps it for guests like me.',
    '23:00': 'The chapel. The candles there were already lit, which I took for the only convenience in the house.',
    '23:20': 'The gallery, afterwards. I walked because I could not sit.',
    '23:40': 'The gallery. Alone. I was composing what I would say to him at midnight.',
    '00:00': '—',
    '00:20': 'The conservatory. I was already in the doorway when she came through with the lamp.',
  },
  sunde: {
    '22:40': 'The boathouse. I had been down to make the launch fast and I stayed out of the speeches.',
    '23:00': 'The terrace. It is the only place in the house you can stand in weather and I like weather.',
    '23:20': 'The terrace. The gale was coming round the point and there was nothing else worth looking at.',
    '23:40': 'The terrace. Still. I was out there the better part of two hours and I would do it again.',
    '00:00': 'The terrace, until the cold got into the lung and sent me in.',
    '00:20': 'The Long Room, where they had all gathered to be told.',
  },
} as const;

/** Moreau's struck-out slot, as the house shows it rather than as he says it. */
export const STRUCK_SLOT: SlotId = '00:00';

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
