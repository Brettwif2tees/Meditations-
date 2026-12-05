export type BeadSlotId =
  | 'cross'
  | 'invitatory'
  | 'cruciform-1'
  | 'cruciform-2'
  | 'cruciform-3'
  | 'cruciform-4'
  | 'w1-1' | 'w1-2' | 'w1-3' | 'w1-4' | 'w1-5' | 'w1-6' | 'w1-7'
  | 'w2-1' | 'w2-2' | 'w2-3' | 'w2-4' | 'w2-5' | 'w2-6' | 'w2-7'
  | 'w3-1' | 'w3-2' | 'w3-3' | 'w3-4' | 'w3-5' | 'w3-6' | 'w3-7'
  | 'w4-1' | 'w4-2' | 'w4-3' | 'w4-4' | 'w4-5' | 'w4-6' | 'w4-7';

export type BeadKind =
  | 'cross-entrance'
  | 'cross-exit'
  | 'invitatory'
  | 'cruciform'
  | 'week-bead';

export interface PrayerTheme {
  name: string;
  primary: string;
  primaryDarkText: string;
  primaryLightBg: string;
  border: string;
  paper: string;
  cruciform: string;
  cruciformText: string;
}

const DARK_THEME_OVERRIDES: Record<string, Partial<PrayerTheme>> = {
  'Liturgical Plum': {
    primary: '#B69BC8',
    primaryDarkText: '#D6C2E5',
    primaryLightBg: '#27202E',
    border: '#765D87',
  },
  'Stone Slate': {
    primary: '#A8A8A8',
    primaryDarkText: '#D6D6D6',
    primaryLightBg: '#242322',
    border: '#666666',
  },
  'Deep Umber': {
    primary: '#C8925A',
    primaryDarkText: '#E2B688',
    primaryLightBg: '#292018',
    border: '#8A5B2C',
  },
  'Forest Green': {
    primary: '#5EA665',
    primaryDarkText: '#8FD195',
    primaryLightBg: '#19261B',
    border: '#3C6E41',
  },
  'Liturgical Crimson': {
    primary: '#E05A5A',
    primaryDarkText: '#F28B8B',
    primaryLightBg: '#2B1919',
    border: '#A83838',
  },
  'Sapphire Blue': {
    primary: '#7D92EC',
    primaryDarkText: '#ACBDF7',
    primaryLightBg: '#1B2033',
    border: '#5265B8',
  },
  'Amber Saffron': {
    primary: '#F2AE44',
    primaryDarkText: '#F8CA79',
    primaryLightBg: '#2B2214',
    border: '#B87616',
  },
};

export function resolvePrayerTheme(
  theme: PrayerTheme,
  isDark: boolean
): PrayerTheme {
  if (!isDark) return theme;
  return {
    ...theme,
    ...DARK_THEME_OVERRIDES[theme.name],
    paper: '#191714',
    cruciform: '#E5C66D',
    cruciformText: '#2A1F04',
  };
}

export interface BeadStep {
  id: string;
  stepIndex: number;
  beadSlotId: BeadSlotId;
  beadKind: BeadKind;
  sectionId: string;
  sectionTitle: string;
  beadLabel: string;
  shortLabel?: string;
  text: string;
  isPause?: boolean;
  instructionNote?: string;
  referenceExcerpt?: string;
  alignText?: 'left' | 'center';
}

export interface PrayerSection {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  startStepIndex: number;
  endStepIndex: number;
}

export interface ReferenceReading {
  title: string;
  citation?: string;
  intro?: string;
  paragraphs?: string[];
  numberedLines?: { label: string; text: string }[];
  footnote?: string;
}

export interface PrayerDefinition {
  id: string;
  order: string;
  title: string;
  subtitle: string;
  traditionNote: string;
  theme: PrayerTheme;
  chartImages: { label: string; src: string }[];
  hasPostCruciform3Barrier?: boolean;
  steps: BeadStep[];
  sections: PrayerSection[];
  referenceReading?: ReferenceReading;
}

function buildStandardWeekSteps(
  weekNum: 1 | 2 | 3 | 4,
  sectionId: string,
  sectionTitle: string,
  items: {
    text: string;
    shortLabel?: string;
    isPause?: boolean;
    instructionNote?: string;
    referenceExcerpt?: string;
  }[],
  startIndex: number
): BeadStep[] {
  return items.map((item, idx) => ({
    id: `${sectionId}-bead-${idx + 1}`,
    stepIndex: startIndex + idx,
    beadSlotId: `w${weekNum}-${idx + 1}` as BeadSlotId,
    beadKind: 'week-bead',
    sectionId,
    sectionTitle,
    beadLabel: `Week ${weekNum} · Bead ${idx + 1} of 7`,
    shortLabel: item.shortLabel,
    text: item.text,
    isPause: item.isPause,
    instructionNote: item.instructionNote,
    referenceExcerpt: item.referenceExcerpt,
  }));
}

function finalizePrayer(
  base: Omit<PrayerDefinition, 'steps' | 'sections'> & {
    rawSections: {
      id: string;
      title: string;
      shortTitle: string;
      description: string;
      buildSteps: (startIndex: number) => BeadStep[];
    }[];
  }
): PrayerDefinition {
  const steps: BeadStep[] = [];
  const sections: PrayerSection[] = [];
  let cursor = 0;

  for (const sec of base.rawSections) {
    const secSteps = sec.buildSteps(cursor);
    const startStepIndex = cursor;
    const endStepIndex = cursor + secSteps.length - 1;
    steps.push(...secSteps);
    sections.push({
      id: sec.id,
      title: sec.title,
      shortTitle: sec.shortTitle,
      description: sec.description,
      startStepIndex,
      endStepIndex,
    });
    cursor += secSteps.length;
  }

  return {
    id: base.id,
    order: base.order,
    title: base.title,
    subtitle: base.subtitle,
    traditionNote: base.traditionNote,
    theme: base.theme,
    chartImages: base.chartImages,
    hasPostCruciform3Barrier: base.hasPostCruciform3Barrier,
    steps,
    sections,
    referenceReading: base.referenceReading,
  };
}

// 1. Credo
const credoWeekDays = [
  { text: 'For us, there is one God, the Father' },
  { text: 'From whom are all things' },
  { text: 'And for whom we live' },
  { text: 'And there is one Lord, Jesus Christ' },
  { text: 'Through whom are all things' },
  { text: 'And through whom we live.' },
  { text: '*Pause and Breath*', isPause: true, instructionNote: 'Take a slow, unhurried breath before moving to the next Cruciform bead.' },
];

const credoShema =
  'Listen Israel, the LORD is our God, the LORD is one, Love the LORD your God with all your heart, with all your soul and with all your strength,';

const apostolicCreedFullText =
  'I believe in God, the Father almighty,\n  creator of heaven and earth.\nI believe in Jesus Christ, his only Son, our Lord.\n  He was conceived by the power of the Holy Spirit\n  and born of the Virgin Mary.\n  He suffered under Pontius Pilate,\n  was crucified, died, and was buried.\n  He descended to the dead.\n  On the third day he rose again.\n  He ascended into heaven\n  and is seated at the right hand of the Father.\n  He will come again to judge the living and the dead.\nI believe in the Holy Spirit,\n  the holy catholic* Church,\n  the communion of saints,\n  the forgiveness of sins,\n  the resurrection of the body,\n  and the life everlasting.';

const credoPrayer = finalizePrayer({
  id: 'credo',
  order: '02',
  title: 'Credo',
  subtitle: 'Confession of One God, One Lord, and The Apostolic Creed',
  traditionNote: 'Plum Violet & Parchment Gold',
  theme: {
    name: 'Liturgical Plum',
    primary: '#846B94',
    primaryDarkText: '#553E66',
    primaryLightBg: '#F4EFF7',
    border: '#846B94',
    paper: '#FFFDF4',
    cruciform: '#FCE59C',
    cruciformText: '#4D3B10',
  },
  chartImages: [
    { label: 'Bead Diagram', src: '/assets/aistudio/Credo_Prayer_Beads-1_67cc67f0.png' },
    { label: 'The Apostolic Creed', src: '/assets/aistudio/Credo_Prayer_Beads-2_c499bb8a.png' },
  ],
  referenceReading: {
    title: 'The Apostolic Creed',
    citation: 'Traditional Confession',
    paragraphs: [
      'I believe in God, the Father almighty, creator of heaven and earth.',
      'I believe in Jesus Christ, his only Son, our Lord. He was conceived by the power of the Holy Spirit and born of the Virgin Mary. He suffered under Pontius Pilate, was crucified, died, and was buried. He descended to the dead. On the third day he rose again. He ascended into heaven and is seated at the right hand of the Father. He will come again to judge the living and the dead.',
      'I believe in the Holy Spirit, the holy catholic* Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and the life everlasting.',
    ],
    footnote: '*The ancient text reads “catholic,” meaning “universal.”',
  },
  rawSections: [
    {
      id: 'opening',
      title: 'Opening',
      shortTitle: 'Opening',
      description: 'Begin at the Cross and move upward to the Invitatory bead.',
      buildSteps: (start) => [
        {
          id: 'credo-cross-in',
          stepIndex: start,
          beadSlotId: 'cross',
          beadKind: 'cross-entrance',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Cross (Entrance)',
          shortLabel: 'Entrance',
          text: 'Jesus is Alive!',
          instructionNote: 'Hold the Cross in your fingers as you begin.',
        },
        {
          id: 'credo-invitatory',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Invitatory Bead',
          shortLabel: 'Invitatory',
          text: 'What is most important:\nChrist died for our sins\n  in accordance with the Scriptures,\nhe was buried,\nhe was raised on the third day\n  in accordance with the Scriptures,',
          alignText: 'left',
        },
      ],
    },
    {
      id: 'week-1',
      title: 'Cruciform 1 & Week 1',
      shortTitle: 'Week 1',
      description: 'First Cruciform prayer followed by the seven Days beads.',
      buildSteps: (start) => [
        {
          id: 'credo-c1',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'week-1',
          sectionTitle: 'Cruciform 1 & Week 1',
          beadLabel: 'Cruciform 1',
          shortLabel: 'Cruciform 1',
          text: credoShema,
        },
        ...buildStandardWeekSteps(1, 'week-1', 'Cruciform 1 & Week 1', credoWeekDays, start + 1),
      ],
    },
    {
      id: 'week-2',
      title: 'Cruciform 2 & Week 2',
      shortTitle: 'Week 2',
      description: 'Second Cruciform prayer and second cycle of seven beads.',
      buildSteps: (start) => [
        {
          id: 'credo-c2',
          stepIndex: start,
          beadSlotId: 'cruciform-2',
          beadKind: 'cruciform',
          sectionId: 'week-2',
          sectionTitle: 'Cruciform 2 & Week 2',
          beadLabel: 'Cruciform 2',
          shortLabel: 'Cruciform 2',
          text: credoShema,
        },
        ...buildStandardWeekSteps(2, 'week-2', 'Cruciform 2 & Week 2', credoWeekDays, start + 1),
      ],
    },
    {
      id: 'week-3',
      title: 'Cruciform 3 & Week 3',
      shortTitle: 'Week 3',
      description: 'Third Cruciform prayer and third cycle of seven beads.',
      buildSteps: (start) => [
        {
          id: 'credo-c3',
          stepIndex: start,
          beadSlotId: 'cruciform-3',
          beadKind: 'cruciform',
          sectionId: 'week-3',
          sectionTitle: 'Cruciform 3 & Week 3',
          beadLabel: 'Cruciform 3',
          shortLabel: 'Cruciform 3',
          text: credoShema,
        },
        ...buildStandardWeekSteps(3, 'week-3', 'Cruciform 3 & Week 3', credoWeekDays, start + 1),
      ],
    },
    {
      id: 'week-4',
      title: 'Cruciform 4 & Week 4',
      shortTitle: 'Week 4',
      description: 'Fourth Cruciform prayer and final cycle of seven beads.',
      buildSteps: (start) => [
        {
          id: 'credo-c4',
          stepIndex: start,
          beadSlotId: 'cruciform-4',
          beadKind: 'cruciform',
          sectionId: 'week-4',
          sectionTitle: 'Cruciform 4 & Week 4',
          beadLabel: 'Cruciform 4',
          shortLabel: 'Cruciform 4',
          text: credoShema,
        },
        ...buildStandardWeekSteps(4, 'week-4', 'Cruciform 4 & Week 4', credoWeekDays, start + 1),
      ],
    },
    {
      id: 'closing',
      title: 'Closing Creed & Exit',
      shortTitle: 'Closing',
      description: 'Return to Cruciform 1 for The Apostolic Creed, step down to the Invitatory bead, and finish at the Cross.',
      buildSteps: (start) => [
        {
          id: 'credo-c1-exit',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'closing',
          sectionTitle: 'Closing Creed & Exit',
          beadLabel: 'Cruciform 1 (Exit) · The Apostolic Creed',
          shortLabel: 'The Creed',
          text: apostolicCreedFullText,
          alignText: 'left',
          instructionNote: '*The ancient text reads “catholic,” meaning “universal.”',
        },
        {
          id: 'credo-invitatory-exit',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'closing',
          sectionTitle: 'Closing Creed & Exit',
          beadLabel: 'Invitatory Bead (Exit)',
          shortLabel: 'Invitatory Exit',
          text: 'What is most important:\nChrist died for our sins\n  in accordance with the Scriptures,\nhe was buried,\nhe was raised on the third day\n  in accordance with the Scriptures,',
          alignText: 'left',
        },
        {
          id: 'credo-cross-out',
          stepIndex: start + 2,
          beadSlotId: 'cross',
          beadKind: 'cross-exit',
          sectionId: 'closing',
          sectionTitle: 'Closing Creed & Exit',
          beadLabel: 'Cross (Exit)',
          shortLabel: 'Exit',
          text: 'He is Alive!\nAmen and Amen',
        },
      ],
    },
  ],
});

// 2. The 10 Commandments
const commandmentsCenterGoldenRule =
  'Do to others as you would have them do to you, because this sums up the Law and the Prophets';

const commandmentsPrayer = finalizePrayer({
  id: 'ten-commandments',
  order: '06',
  title: 'The 10 Commandments',
  subtitle: 'Exodus 20:1–21 & Transforming Love',
  traditionNote: 'Stone Gray & Parchment Gold',
  theme: {
    name: 'Stone Slate',
    primary: '#8A8A8A',
    primaryDarkText: '#454545',
    primaryLightBg: '#F4F3F1',
    border: '#9A9A9A',
    paper: '#FFFDF4',
    cruciform: '#FCE59C',
    cruciformText: '#4D3B10',
  },
  chartImages: [
    { label: 'Bead Diagram', src: '/assets/aistudio/10_Commandments_Prayer_Beads-1_3520ebb3.png' },
    { label: 'Exodus 20:1-21', src: '/assets/aistudio/10_Commandments_Prayer_Beads-2_7570e683.png' },
  ],
  referenceReading: {
    title: 'Exodus 20:1–21',
    citation: 'The Ten Commandments',
    intro: 'And God spoke all these words, saying,',
    numberedLines: [
      {
        label: 'I.',
        text: '“I am the Lord your God, who brought you out of the land of Egypt, out of the house of slavery.\n“You shall have no other gods before me.',
      },
      {
        label: 'II.',
        text: '“You shall not make for yourself a carved image, or any likeness of anything that is in heaven above, or that is in the earth beneath, or that is in the water under the earth. You shall not bow down to them or serve them, for I the Lord your God am a jealous God, visiting the iniquity of the fathers on the children to the third and fourth generation of those who hate me, but showing steadfast love to thousands of those who love me and keep my commandments.',
      },
      {
        label: 'III.',
        text: '“You shall not take the name of the Lord your God in vain, for the Lord will not hold him guiltless who takes his name in vain.',
      },
      {
        label: 'IV.',
        text: '“Remember the Sabbath day, to keep it holy. Six days you shall labour, and do all your work, but the seventh day is a Sabbath to the Lord your God. On it you shall not do any work, you, or your son, or your daughter, your male servant, or your female servant, or your livestock, or the sojourner who is within your gates. For in six days the Lord made the heavens and the earth, the sea, and all that is in them, and rested on the seventh day. Therefore the Lord blessed the Sabbath day and made it holy.',
      },
      {
        label: 'V.',
        text: '“Honour your father and your mother, that your days may be long in the land that the Lord your God is giving you.',
      },
      { label: 'VI.', text: '“You shall not murder.' },
      { label: 'VII.', text: '“You shall not commit adultery.' },
      { label: 'VIII.', text: '“You shall not steal.' },
      { label: 'IX.', text: '“You shall not bear false witness against your neighbour.' },
      {
        label: 'X.',
        text: '“You shall not covet your neighbour’s house; you shall not covet your neighbour’s wife, or his male servant, or his female servant, or his ox, or his donkey, or anything that is your neighbour’s.”',
      },
    ],
  },
  rawSections: [
    {
      id: 'opening',
      title: 'Opening',
      shortTitle: 'Opening',
      description: 'Begin at the Cross and pray Moses’s prayer on the Invitatory bead.',
      buildSteps: (start) => [
        {
          id: 'cmd-cross',
          stepIndex: start,
          beadSlotId: 'cross',
          beadKind: 'cross-entrance',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Cross',
          shortLabel: 'Cross',
          text: 'In the name of God/YHWH;\nThe Father, the Son and the Holy Spirit.',
        },
        {
          id: 'cmd-invitatory',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Invitatory Bead',
          shortLabel: 'Invitatory',
          text: 'God YHWH, if I have found favour in your sight, please show me your ways, that I may know you, to find favour in your sight.',
        },
      ],
    },
    {
      id: 'week-1',
      title: 'Cruciform 1 & Week 1 (I–II)',
      shortTitle: 'Week 1 (I–II)',
      description: 'Loving God with all your heart, soul, and strength · Commandments I & II.',
      buildSteps: (start) => [
        {
          id: 'cmd-c1',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'week-1',
          sectionTitle: 'Cruciform 1 & Week 1 (I–II)',
          beadLabel: 'Cruciform 1',
          shortLabel: 'Cruciform 1',
          text: 'What great nation is there that has a God so near to it as YHWH our God is to us, whenever we call on him? And what great nation is there, that has statutes and rules so righteous as all this law?',
        },
        ...buildStandardWeekSteps(
          1,
          'week-1',
          'Cruciform 1 & Week 1 (I–II)',
          [
            { text: 'YHWH, Transform me to love you, with all my heart, all my soul and all my strength.' },
            {
              shortLabel: 'I',
              text: 'Commandment I',
              referenceExcerpt:
                '“I am the Lord your God, who brought you out of the land of Egypt, out of the house of slavery.\n“You shall have no other gods before me.”',
            },
            { text: '*Pause and Ponder*', isPause: true },
            { text: 'YHWH, Transform me to love you, with all my heart, all my soul and all my strength.' },
            {
              shortLabel: 'II',
              text: 'Commandment II',
              referenceExcerpt:
                '“You shall not make for yourself a carved image, or any likeness of anything that is in heaven above, or that is in the earth beneath, or that is in the water under the earth. You shall not bow down to them or serve them, for I the Lord your God am a jealous God, visiting the iniquity of the fathers on the children to the third and fourth generation of those who hate me, but showing steadfast love to thousands of those who love me and keep my commandments.”',
            },
            { text: '*Pause and Ponder*', isPause: true },
            { text: '*Pause and Breath*', isPause: true },
          ],
          start + 1
        ),
      ],
    },
    {
      id: 'week-2',
      title: 'Cruciform 2 & Week 2 (III–IV)',
      shortTitle: 'Week 2 (III–IV)',
      description: 'The Golden Rule · Commandments III & IV.',
      buildSteps: (start) => [
        {
          id: 'cmd-c2',
          stepIndex: start,
          beadSlotId: 'cruciform-2',
          beadKind: 'cruciform',
          sectionId: 'week-2',
          sectionTitle: 'Cruciform 2 & Week 2 (III–IV)',
          beadLabel: 'Cruciform 2',
          shortLabel: 'Cruciform 2',
          text: commandmentsCenterGoldenRule,
        },
        ...buildStandardWeekSteps(
          2,
          'week-2',
          'Cruciform 2 & Week 2 (III–IV)',
          [
            { text: 'YHWH, Transform me to love you, with all my heart, all my soul and all my strength.' },
            {
              shortLabel: 'III',
              text: 'Commandment III',
              referenceExcerpt:
                '“You shall not take the name of the Lord your God in vain, for the Lord will not hold him guiltless who takes his name in vain.”',
            },
            { text: '*Pause and Ponder*', isPause: true },
            { text: 'YHWH, Transform me to love you, with all my heart, all my soul and all my strength.' },
            {
              shortLabel: 'IV',
              text: 'Commandment IV',
              referenceExcerpt:
                '“Remember the Sabbath day, to keep it holy. Six days you shall labour, and do all your work, but the seventh day is a Sabbath to the Lord your God. On it you shall not do any work, you, or your son, or your daughter, your male servant, or your female servant, or your livestock, or the sojourner who is within your gates. For in six days the Lord made the heavens and the earth, the sea, and all that is in them, and rested on the seventh day. Therefore the Lord blessed the Sabbath day and made it holy.”',
            },
            { text: '*Pause and Ponder*', isPause: true },
            { text: '*Pause and Breath*', isPause: true },
          ],
          start + 1
        ),
      ],
    },
    {
      id: 'week-3',
      title: 'Cruciform 3 & Week 3 (V–VII)',
      shortTitle: 'Week 3 (V–VII)',
      description: 'Loving your neighbour as yourself · Commandments V, VI & VII.',
      buildSteps: (start) => [
        {
          id: 'cmd-c3',
          stepIndex: start,
          beadSlotId: 'cruciform-3',
          beadKind: 'cruciform',
          sectionId: 'week-3',
          sectionTitle: 'Cruciform 3 & Week 3 (V–VII)',
          beadLabel: 'Cruciform 3',
          shortLabel: 'Cruciform 3',
          text: commandmentsCenterGoldenRule,
        },
        ...buildStandardWeekSteps(
          3,
          'week-3',
          'Cruciform 3 & Week 3 (V–VII)',
          [
            { text: 'YHWH, Transform me to love my neighbour as I love myself.' },
            {
              shortLabel: 'V',
              text: 'Commandment V',
              referenceExcerpt:
                '“Honour your father and your mother, that your days may be long in the land that the Lord your God is giving you.”',
            },
            { text: '*Pause and Ponder*', isPause: true },
            {
              shortLabel: 'VI',
              text: 'Commandment VI',
              referenceExcerpt: '“You shall not murder.”',
            },
            { text: '*Pause and Ponder*', isPause: true },
            {
              shortLabel: 'VII',
              text: 'Commandment VII',
              referenceExcerpt: '“You shall not commit adultery.”',
            },
            { text: '*Pause and Ponder*', isPause: true },
          ],
          start + 1
        ),
      ],
    },
    {
      id: 'week-4',
      title: 'Cruciform 4 & Week 4 (VIII–X)',
      shortTitle: 'Week 4 (VIII–X)',
      description: 'Commandments VIII, IX & X leading back to Cruciform 1.',
      buildSteps: (start) => [
        {
          id: 'cmd-c4',
          stepIndex: start,
          beadSlotId: 'cruciform-4',
          beadKind: 'cruciform',
          sectionId: 'week-4',
          sectionTitle: 'Cruciform 4 & Week 4 (VIII–X)',
          beadLabel: 'Cruciform 4',
          shortLabel: 'Cruciform 4',
          text: commandmentsCenterGoldenRule,
        },
        ...buildStandardWeekSteps(
          4,
          'week-4',
          'Cruciform 4 & Week 4 (VIII–X)',
          [
            {
              text: 'YHWH, Transform me to love my neighbour as I love myself.',
              instructionNote: 'Transition bead leading into the final three commandments.',
            },
            {
              shortLabel: 'VIII',
              text: 'Commandment VIII',
              referenceExcerpt: '“You shall not steal.”',
            },
            { text: '*Pause and Ponder*', isPause: true },
            {
              shortLabel: 'IX',
              text: 'Commandment IX',
              referenceExcerpt: '“You shall not bear false witness against your neighbour.”',
            },
            { text: '*Pause and Ponder*', isPause: true },
            {
              shortLabel: 'X',
              text: 'Commandment X',
              referenceExcerpt:
                '“You shall not covet your neighbour’s house; you shall not covet your neighbour’s wife, or his male servant, or his female servant, or his ox, or his donkey, or anything that is your neighbour’s.”',
            },
            { text: '*Pause and Ponder*', isPause: true },
          ],
          start + 1
        ),
      ],
    },
    {
      id: 'closing',
      title: 'Closing',
      shortTitle: 'Closing',
      description: 'Return through Cruciform 1 and the Invitatory bead to rest at the Cross.',
      buildSteps: (start) => [
        {
          id: 'cmd-c1-exit',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'closing',
          sectionTitle: 'Closing',
          beadLabel: 'Cruciform 1 (Exit)',
          shortLabel: 'Cruciform 1 Exit',
          text: 'What great nation is there that has a God so near to it as YHWH our God is to us, whenever we call on him? And what great nation is there, that has statutes and rules so righteous as all this law?',
        },
        {
          id: 'cmd-invitatory-exit',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'closing',
          sectionTitle: 'Closing',
          beadLabel: 'Invitatory Bead (Exit)',
          shortLabel: 'Invitatory Exit',
          text: 'God YHWH, if I have found favour in your sight, please show me your ways, that I may know you, to find favour in your sight.',
        },
        {
          id: 'cmd-cross-exit',
          stepIndex: start + 2,
          beadSlotId: 'cross',
          beadKind: 'cross-exit',
          sectionId: 'closing',
          sectionTitle: 'Closing',
          beadLabel: 'Cross (Exit)',
          shortLabel: 'Exit',
          text: 'In the name of God/YHWH;\nThe Father, the Son and the Holy Spirit.',
        },
      ],
    },
  ],
});

// 3. God-Fighting
const godFightingDays = [
  { text: 'I will vent my complaint' },
  { text: 'I will speak the bitterness of my soul.' },
  { text: 'Why do you hide your face and consider me your enemy?' },
  { text: 'Is it good for you to reject the work of your hands?' },
  { text: 'Is it good for me to not see you?' },
  { text: 'I am disgusted with my life' },
  {
    text: '*Silence*\nOR Personal',
    isPause: true,
    instructionNote: 'Rest in silence before God, or offer your own honest words.',
  },
];

const godFightingPrayer = finalizePrayer({
  id: 'god-fighting',
  order: '05',
  title: 'God-Fighting',
  subtitle: 'Honest Lament, Psalm 22, Job & Gethsemane',
  traditionNote: 'Umber Brown & Parchment Gold',
  theme: {
    name: 'Deep Umber',
    primary: '#693B08',
    primaryDarkText: '#4A2804',
    primaryLightBg: '#F6EFE8',
    border: '#693B08',
    paper: '#FFFDF4',
    cruciform: '#FCE59C',
    cruciformText: '#4D3B10',
  },
  chartImages: [
    { label: 'Bead Diagram', src: '/assets/aistudio/God-Fighting__Prayer_Beads__422f11ab.png' },
  ],
  rawSections: [
    {
      id: 'opening',
      title: 'Opening',
      shortTitle: 'Opening',
      description: 'Enter through Gethsemane at the Cross and the Invitatory sigh.',
      buildSteps: (start) => [
        {
          id: 'gf-cross-in',
          stepIndex: start,
          beadSlotId: 'cross',
          beadKind: 'cross-entrance',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Cross (Entrance)',
          shortLabel: 'Entrance',
          text: 'If its possible take this away from me, Dad.',
        },
        {
          id: 'gf-invitatory',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Invitatory Bead',
          shortLabel: 'Invitatory',
          text: 'I think of God; I groan; I meditate; my spirit faints.',
        },
      ],
    },
    {
      id: 'week-1',
      title: 'Cruciform 1 & Week 1',
      shortTitle: 'Week 1',
      description: 'First Cruciform cry and seven beads of complaint.',
      buildSteps: (start) => [
        {
          id: 'gf-c1',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'week-1',
          sectionTitle: 'Cruciform 1 & Week 1',
          beadLabel: 'Cruciform 1',
          shortLabel: 'Cruciform 1',
          text: 'My God, my God, why are you abandoning me?',
        },
        ...buildStandardWeekSteps(1, 'week-1', 'Cruciform 1 & Week 1', godFightingDays, start + 1),
      ],
    },
    {
      id: 'week-2',
      title: 'Cruciform 2 & Week 2',
      shortTitle: 'Week 2',
      description: 'Second Cruciform cry and seven beads of lament.',
      buildSteps: (start) => [
        {
          id: 'gf-c2',
          stepIndex: start,
          beadSlotId: 'cruciform-2',
          beadKind: 'cruciform',
          sectionId: 'week-2',
          sectionTitle: 'Cruciform 2 & Week 2',
          beadLabel: 'Cruciform 2',
          shortLabel: 'Cruciform 2',
          text: 'Why are you so far from saving me, so far from my cries of anguish?',
        },
        ...buildStandardWeekSteps(2, 'week-2', 'Cruciform 2 & Week 2', godFightingDays, start + 1),
      ],
    },
    {
      id: 'week-3',
      title: 'Cruciform 3 & Week 3',
      shortTitle: 'Week 3',
      description: 'Third Cruciform plea and seven beads of lament.',
      buildSteps: (start) => [
        {
          id: 'gf-c3',
          stepIndex: start,
          beadSlotId: 'cruciform-3',
          beadKind: 'cruciform',
          sectionId: 'week-3',
          sectionTitle: 'Cruciform 3 & Week 3',
          beadLabel: 'Cruciform 3',
          shortLabel: 'Cruciform 3',
          text: 'Don’t be far from me, because distress is near and there’s no one to help.',
        },
        ...buildStandardWeekSteps(3, 'week-3', 'Cruciform 3 & Week 3', godFightingDays, start + 1),
      ],
    },
    {
      id: 'week-4',
      title: 'Cruciform 4 & Week 4',
      shortTitle: 'Week 4',
      description: 'Fourth Cruciform vigil and final seven beads.',
      buildSteps: (start) => [
        {
          id: 'gf-c4',
          stepIndex: start,
          beadSlotId: 'cruciform-4',
          beadKind: 'cruciform',
          sectionId: 'week-4',
          sectionTitle: 'Cruciform 4 & Week 4',
          beadLabel: 'Cruciform 4',
          shortLabel: 'Cruciform 4',
          text: 'My God I cry out by day, but you do not answer, by night, but I find no rest.',
        },
        ...buildStandardWeekSteps(4, 'week-4', 'Cruciform 4 & Week 4', godFightingDays, start + 1),
      ],
    },
    {
      id: 'closing',
      title: 'Closing Surrender',
      shortTitle: 'Closing',
      description: 'Return through Cruciform 1 and the Invitatory bead to the Cross in surrender.',
      buildSteps: (start) => [
        {
          id: 'gf-c1-exit',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'closing',
          sectionTitle: 'Closing Surrender',
          beadLabel: 'Cruciform 1 (Exit)',
          shortLabel: 'Cruciform 1 Exit',
          text: 'My God, my God, why are you abandoning me?',
        },
        {
          id: 'gf-invitatory-exit',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'closing',
          sectionTitle: 'Closing Surrender',
          beadLabel: 'Invitatory Bead (Exit)',
          shortLabel: 'Invitatory Exit',
          text: 'I think of God; I groan; I meditate; my spirit faints.',
        },
        {
          id: 'gf-cross-out',
          stepIndex: start + 2,
          beadSlotId: 'cross',
          beadKind: 'cross-exit',
          sectionId: 'closing',
          sectionTitle: 'Closing Surrender',
          beadLabel: 'Cross (Exit)',
          shortLabel: 'Exit',
          text: 'If its possible take this away from me, Dad.\nNevertheless, let your will be done.',
        },
      ],
    },
  ],
});

// 4. Our Father
const ourFatherLines = [
  'Father in Heaven,',
  'May your name be treated as holy',
  'Your kingdom come,',
  'Your will be done on earth as it is in heaven.',
  'Give me my daily bread, today.',
  'Forgive my sins,',
  'As I forgive those who have sinned against me.',
  'Do not bring me into temptation,',
  'But rescue me from the evil one.',
];

const ourFatherPrayer = finalizePrayer({
  id: 'our-father',
  order: '01',
  title: 'Our Father',
  subtitle: 'The Lord’s Prayer · Meditated Line by Line',
  traditionNote: 'Forest Green & Parchment Gold',
  hasPostCruciform3Barrier: true,
  theme: {
    name: 'Forest Green',
    primary: '#234B26',
    primaryDarkText: '#19381B',
    primaryLightBg: '#EDF4EE',
    border: '#234B26',
    paper: '#FFFDF4',
    cruciform: '#FCE59C',
    cruciformText: '#4D3B10',
  },
  chartImages: [
    { label: 'Bead Diagram', src: '/assets/aistudio/Our_Father__prayer_Beads__a28bb3a4.png' },
  ],
  referenceReading: {
    title: 'The Nine Lines of the Our Father',
    citation: 'Prayer Outline',
    numberedLines: ourFatherLines.map((line, i) => ({
      label: `${i + 1}.`,
      text: line,
    })),
  },
  rawSections: [
    {
      id: 'opening',
      title: 'Opening',
      shortTitle: 'Opening',
      description: 'Pause at the Cross and pray the full Our Father on the Invitatory bead.',
      buildSteps: (start) => [
        {
          id: 'of-cross-in',
          stepIndex: start,
          beadSlotId: 'cross',
          beadKind: 'cross-entrance',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Cross (Entrance)',
          shortLabel: 'Entrance',
          text: '*Pause and Breath*\nOR\nIn the name of God/YHWH;\nThe Father, the Son and the Holy Spirit.',
        },
        {
          id: 'of-invitatory',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Invitatory Bead · Full Prayer',
          shortLabel: 'Invitatory',
          text: ourFatherLines.map((l, idx) => `${idx + 1}  ${l}`).join('\n'),
          alignText: 'left',
        },
      ],
    },
    {
      id: 'week-1',
      title: 'Cruciform 1 & Week 1 (Lines 1–2)',
      shortTitle: 'Week 1 (1–2)',
      description: 'Alternate Lines 1 & 2, ending with 1 + 2 (+ Personal).',
      buildSteps: (start) => [
        {
          id: 'of-c1',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'week-1',
          sectionTitle: 'Cruciform 1 & Week 1 (Lines 1–2)',
          beadLabel: 'Cruciform 1',
          shortLabel: 'Cruciform 1',
          text: '*Pause and Breath*',
          isPause: true,
        },
        ...buildStandardWeekSteps(
          1,
          'week-1',
          'Cruciform 1 & Week 1 (Lines 1–2)',
          [
            { shortLabel: 'Line 1', text: ourFatherLines[0] },
            { shortLabel: 'Line 2', text: ourFatherLines[1] },
            { shortLabel: '1', text: ourFatherLines[0] },
            { shortLabel: '2', text: ourFatherLines[1] },
            { shortLabel: '1', text: ourFatherLines[0] },
            { shortLabel: '2', text: ourFatherLines[1] },
            {
              shortLabel: '1+2',
              text: `${ourFatherLines[0]}\n${ourFatherLines[1]}`,
              instructionNote: '1 + 2 (+ Personal prayer)',
            },
          ],
          start + 1
        ),
      ],
    },
    {
      id: 'week-2',
      title: 'Cruciform 2 & Week 2 (Lines 3–4)',
      shortTitle: 'Week 2 (3–4)',
      description: 'Alternate Lines 3 & 4, ending with 3 + 4 (+ Personal).',
      buildSteps: (start) => [
        {
          id: 'of-c2',
          stepIndex: start,
          beadSlotId: 'cruciform-2',
          beadKind: 'cruciform',
          sectionId: 'week-2',
          sectionTitle: 'Cruciform 2 & Week 2 (Lines 3–4)',
          beadLabel: 'Cruciform 2',
          shortLabel: 'Cruciform 2',
          text: '*Pause and Breath*',
          isPause: true,
        },
        ...buildStandardWeekSteps(
          2,
          'week-2',
          'Cruciform 2 & Week 2 (Lines 3–4)',
          [
            { shortLabel: '3', text: ourFatherLines[2] },
            { shortLabel: '4', text: ourFatherLines[3] },
            { shortLabel: '3', text: ourFatherLines[2] },
            { shortLabel: '4', text: ourFatherLines[3] },
            { shortLabel: '3', text: ourFatherLines[2] },
            { shortLabel: '4', text: ourFatherLines[3] },
            {
              shortLabel: '3+4',
              text: `${ourFatherLines[2]}\n${ourFatherLines[3]}`,
              instructionNote: '3 + 4 (+ Personal prayer)',
            },
          ],
          start + 1
        ),
      ],
    },
    {
      id: 'daily-bread-detour',
      title: 'Cruciform 3 & Line 5 Detour',
      shortTitle: 'Line 5 Detour',
      description: 'Skip to Cruciform 4 and repeat Line 5 from Cruciform 4 to 2, then return to 3.',
      buildSteps: (start) => [
        {
          id: 'of-c3-pause',
          stepIndex: start,
          beadSlotId: 'cruciform-3',
          beadKind: 'cruciform',
          sectionId: 'daily-bread-detour',
          sectionTitle: 'Cruciform 3 & Line 5 Detour',
          beadLabel: 'Cruciform 3',
          shortLabel: 'Cruciform 3',
          text: '*Pause and Breath*',
          isPause: true,
          instructionNote: 'Notice the dashed barrier after Cruciform 3: next, skip across to Cruciform 4 for Line 5.',
        },
        {
          id: 'of-detour-c4',
          stepIndex: start + 1,
          beadSlotId: 'cruciform-4',
          beadKind: 'cruciform',
          sectionId: 'daily-bread-detour',
          sectionTitle: 'Cruciform 3 & Line 5 Detour',
          beadLabel: 'Detour · Cruciform 4 (Line 5)',
          shortLabel: '5 @ C4',
          text: ourFatherLines[4],
          instructionNote: 'Skip to Cruciform 4 and repeat Line 5 from Cruciform 4 to 2 and return to 3.',
        },
        {
          id: 'of-detour-c1',
          stepIndex: start + 2,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'daily-bread-detour',
          sectionTitle: 'Cruciform 3 & Line 5 Detour',
          beadLabel: 'Detour · Cruciform 1 (Line 5)',
          shortLabel: '5 @ C1',
          text: ourFatherLines[4],
          instructionNote: 'Continue repeating Line 5 along the lower beads through Cruciform 1 toward Cruciform 2.',
        },
        {
          id: 'of-detour-c2',
          stepIndex: start + 3,
          beadSlotId: 'cruciform-2',
          beadKind: 'cruciform',
          sectionId: 'daily-bread-detour',
          sectionTitle: 'Cruciform 3 & Line 5 Detour',
          beadLabel: 'Detour · Cruciform 2 (Line 5)',
          shortLabel: '5 @ C2',
          text: ourFatherLines[4],
          instructionNote: 'After praying Line 5 to Cruciform 2, return to Cruciform 3 to enter Week 3.',
        },
        {
          id: 'of-detour-return-c3',
          stepIndex: start + 4,
          beadSlotId: 'cruciform-3',
          beadKind: 'cruciform',
          sectionId: 'daily-bread-detour',
          sectionTitle: 'Cruciform 3 & Line 5 Detour',
          beadLabel: 'Return to Cruciform 3',
          shortLabel: 'Return C3',
          text: ourFatherLines[4],
          instructionNote: 'Returned to Cruciform 3. Continue into Week 3 (Lines 6 & 7).',
        },
      ],
    },
    {
      id: 'week-3',
      title: 'Week 3 (Lines 6–7)',
      shortTitle: 'Week 3 (6–7)',
      description: 'Continue from Cruciform 3 down to Cruciform 4, alternating Lines 6 & 7.',
      buildSteps: (start) =>
        buildStandardWeekSteps(
          3,
          'week-3',
          'Week 3 (Lines 6–7)',
          [
            { shortLabel: '6', text: ourFatherLines[5] },
            { shortLabel: '7', text: ourFatherLines[6] },
            { shortLabel: '6', text: ourFatherLines[5] },
            { shortLabel: '7', text: ourFatherLines[6] },
            { shortLabel: '6', text: ourFatherLines[5], instructionNote: 'Continue alternating Lines 6 & 7 along the remaining beads.' },
            { shortLabel: '7', text: ourFatherLines[6] },
            { shortLabel: '6+7', text: `${ourFatherLines[5]}\n${ourFatherLines[6]}` },
          ],
          start
        ),
    },
    {
      id: 'week-4',
      title: 'Cruciform 4 & Week 4 (Lines 8–9)',
      shortTitle: 'Week 4 (8–9)',
      description: 'Pause at Cruciform 4, then alternate Lines 8 & 9 down to Cruciform 1.',
      buildSteps: (start) => [
        {
          id: 'of-c4',
          stepIndex: start,
          beadSlotId: 'cruciform-4',
          beadKind: 'cruciform',
          sectionId: 'week-4',
          sectionTitle: 'Cruciform 4 & Week 4 (Lines 8–9)',
          beadLabel: 'Cruciform 4',
          shortLabel: 'Cruciform 4',
          text: '*Pause and Breath*',
          isPause: true,
        },
        ...buildStandardWeekSteps(
          4,
          'week-4',
          'Cruciform 4 & Week 4 (Lines 8–9)',
          [
            { shortLabel: '8', text: ourFatherLines[7] },
            { shortLabel: '9', text: ourFatherLines[8] },
            { shortLabel: '8', text: ourFatherLines[7] },
            { shortLabel: '9', text: ourFatherLines[8] },
            { shortLabel: '8', text: ourFatherLines[7], instructionNote: 'Continue alternating Lines 8 & 9 along the remaining beads.' },
            { shortLabel: '9', text: ourFatherLines[8] },
            { shortLabel: '8+9', text: `${ourFatherLines[7]}\n${ourFatherLines[8]}` },
          ],
          start + 1
        ),
      ],
    },
    {
      id: 'closing',
      title: 'Closing Doxology',
      shortTitle: 'Closing',
      description: 'Pause at Cruciform 1, pray the full prayer on the Invitatory bead, and finish at the Cross.',
      buildSteps: (start) => [
        {
          id: 'of-c1-exit',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'closing',
          sectionTitle: 'Closing Doxology',
          beadLabel: 'Cruciform 1 (Exit)',
          shortLabel: 'Cruciform 1 Exit',
          text: '*Pause and Breath*',
          isPause: true,
        },
        {
          id: 'of-invitatory-exit',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'closing',
          sectionTitle: 'Closing Doxology',
          beadLabel: 'Invitatory Bead (Exit) · Full Prayer',
          shortLabel: 'Invitatory Exit',
          text: ourFatherLines.map((l, idx) => `${idx + 1}  ${l}`).join('\n'),
          alignText: 'left',
        },
        {
          id: 'of-cross-out',
          stepIndex: start + 2,
          beadSlotId: 'cross',
          beadKind: 'cross-exit',
          sectionId: 'closing',
          sectionTitle: 'Closing Doxology',
          beadLabel: 'Cross (Exit)',
          shortLabel: 'Exit',
          text: 'For the kingdom the power and the glory are yours, now and forever.\nAmen.',
        },
      ],
    },
  ],
});

// 5. Agnus Dei
const agnusDeiDays = [
  { text: 'Almighty and merciful Lord' },
  { text: 'Father, Son and Holy Spirit' },
  { text: 'Bless me (us) and keep me (us)' },
  { text: 'Almighty and merciful Lord' },
  { text: 'Father, Son and Holy Spirit' },
  { text: 'Bless me (us) and keep me (us)' },
  { text: 'Amen' },
];

const agnusDeiCruciformPrayer =
  'Lamb of God who takes away the sins of the world, have mercy on me (us),\nLamb of God who takes away the sins of the world, give me (us) your peace.';

const agnusDeiPrayer = finalizePrayer({
  id: 'agnus-dei',
  order: '03',
  title: 'Agnus Dei',
  subtitle: 'Lamb of God · Mercy, Blessing & Peace',
  traditionNote: 'Crimson Red & Parchment Gold',
  theme: {
    name: 'Liturgical Crimson',
    primary: '#9A0000',
    primaryDarkText: '#780000',
    primaryLightBg: '#FAF0F0',
    border: '#9A0000',
    paper: '#FFFDF4',
    cruciform: '#FCE59C',
    cruciformText: '#4D3B10',
  },
  chartImages: [
    { label: 'Bead Diagram', src: '/assets/aistudio/Agnus_Dei_Prayer_Beads_f57d6c0c.png' },
  ],
  rawSections: [
    {
      id: 'opening',
      title: 'Opening',
      shortTitle: 'Opening',
      description: 'Begin at the Cross and pray Psalm 19:14 on the Invitatory bead.',
      buildSteps: (start) => [
        {
          id: 'ad-cross',
          stepIndex: start,
          beadSlotId: 'cross',
          beadKind: 'cross-entrance',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Cross',
          shortLabel: 'Cross',
          text: 'The Lord’s Prayer\nOR\nIn the name of God/YHWH;\nThe Father, the Son and the Holy Spirit.',
        },
        {
          id: 'ad-invitatory',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Invitatory Bead',
          shortLabel: 'Invitatory',
          text: 'Let the words of my mouth and the meditation of my heart be acceptable in your sight, Lord, my rock and my redeemer',
        },
      ],
    },
    {
      id: 'week-1',
      title: 'Cruciform 1 & Week 1',
      shortTitle: 'Week 1',
      description: 'First Lamb of God prayer and seven Days beads.',
      buildSteps: (start) => [
        {
          id: 'ad-c1',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'week-1',
          sectionTitle: 'Cruciform 1 & Week 1',
          beadLabel: 'Cruciform 1',
          shortLabel: 'Cruciform 1',
          text: agnusDeiCruciformPrayer,
        },
        ...buildStandardWeekSteps(1, 'week-1', 'Cruciform 1 & Week 1', agnusDeiDays, start + 1),
      ],
    },
    {
      id: 'week-2',
      title: 'Cruciform 2 & Week 2',
      shortTitle: 'Week 2',
      description: 'Second Lamb of God prayer and seven Days beads.',
      buildSteps: (start) => [
        {
          id: 'ad-c2',
          stepIndex: start,
          beadSlotId: 'cruciform-2',
          beadKind: 'cruciform',
          sectionId: 'week-2',
          sectionTitle: 'Cruciform 2 & Week 2',
          beadLabel: 'Cruciform 2',
          shortLabel: 'Cruciform 2',
          text: agnusDeiCruciformPrayer,
        },
        ...buildStandardWeekSteps(2, 'week-2', 'Cruciform 2 & Week 2', agnusDeiDays, start + 1),
      ],
    },
    {
      id: 'week-3',
      title: 'Cruciform 3 & Week 3',
      shortTitle: 'Week 3',
      description: 'Third Lamb of God prayer and seven Days beads.',
      buildSteps: (start) => [
        {
          id: 'ad-c3',
          stepIndex: start,
          beadSlotId: 'cruciform-3',
          beadKind: 'cruciform',
          sectionId: 'week-3',
          sectionTitle: 'Cruciform 3 & Week 3',
          beadLabel: 'Cruciform 3',
          shortLabel: 'Cruciform 3',
          text: agnusDeiCruciformPrayer,
        },
        ...buildStandardWeekSteps(3, 'week-3', 'Cruciform 3 & Week 3', agnusDeiDays, start + 1),
      ],
    },
    {
      id: 'week-4',
      title: 'Cruciform 4 & Week 4',
      shortTitle: 'Week 4',
      description: 'Fourth Lamb of God prayer and final seven Days beads.',
      buildSteps: (start) => [
        {
          id: 'ad-c4',
          stepIndex: start,
          beadSlotId: 'cruciform-4',
          beadKind: 'cruciform',
          sectionId: 'week-4',
          sectionTitle: 'Cruciform 4 & Week 4',
          beadLabel: 'Cruciform 4',
          shortLabel: 'Cruciform 4',
          text: agnusDeiCruciformPrayer,
        },
        ...buildStandardWeekSteps(4, 'week-4', 'Cruciform 4 & Week 4', agnusDeiDays, start + 1),
      ],
    },
    {
      id: 'closing',
      title: 'Closing Peace',
      shortTitle: 'Closing',
      description: 'Return through Cruciform 1 and the Invitatory bead to finish at the Cross.',
      buildSteps: (start) => [
        {
          id: 'ad-c1-exit',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'closing',
          sectionTitle: 'Closing Peace',
          beadLabel: 'Cruciform 1 (Exit)',
          shortLabel: 'Cruciform 1 Exit',
          text: agnusDeiCruciformPrayer,
        },
        {
          id: 'ad-invitatory-exit',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'closing',
          sectionTitle: 'Closing Peace',
          beadLabel: 'Invitatory Bead (Exit)',
          shortLabel: 'Invitatory Exit',
          text: 'Let the words of my mouth and the meditation of my heart be acceptable in your sight, Lord, my rock and my redeemer',
        },
        {
          id: 'ad-cross-exit',
          stepIndex: start + 2,
          beadSlotId: 'cross',
          beadKind: 'cross-exit',
          sectionId: 'closing',
          sectionTitle: 'Closing Peace',
          beadLabel: 'Cross (Exit)',
          shortLabel: 'Exit',
          text: 'The Lord’s Prayer\nOR\nIn the name of God/YHWH;\nThe Father, the Son and the Holy Spirit.',
        },
      ],
    },
  ],
});

// 6. Israel's Salvation
const israelsSalvationDays = [
  { text: 'God you promised it, so it must be: "All Israel will be saved!"' },
  { text: 'I ache for it, do as you promised: Save Israel!' },
  { text: 'May we repent and make them jealous for you.' },
  { text: 'You promised, so it must be: "All Israel will be saved!"' },
  { text: 'I ache for it, do as you promised: Save Israel!' },
  { text: 'May we repent and make them jealous for you.' },
  { text: 'You promised, so it must be: "All Israel will be saved!"' },
];

const israelsSalvationPrayer = finalizePrayer({
  id: 'israels-salvation',
  order: '07',
  title: 'Israel’s Salvation',
  subtitle: 'Romans 9–11 & Peace for Jerusalem',
  traditionNote: 'Sapphire Blue & Parchment Gold',
  theme: {
    name: 'Sapphire Blue',
    primary: '#3F509E',
    primaryDarkText: '#2A3775',
    primaryLightBg: '#EEF1FA',
    border: '#3F509E',
    paper: '#FFFDF4',
    cruciform: '#FCE59C',
    cruciformText: '#4D3B10',
  },
  chartImages: [
    { label: 'Bead Diagram', src: '/assets/aistudio/Israel_s_Salvation__Prayer_Beads__2e48016f.png' },
  ],
  rawSections: [
    {
      id: 'opening',
      title: 'Opening',
      shortTitle: 'Opening',
      description: 'Begin at the Cross and give thanks on the Invitatory bead.',
      buildSteps: (start) => [
        {
          id: 'is-cross',
          stepIndex: start,
          beadSlotId: 'cross',
          beadKind: 'cross-entrance',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Cross (Entrance)',
          shortLabel: 'Entrance',
          text: 'In the name of Jesus the Messiah, our Saviour',
        },
        {
          id: 'is-invitatory',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Invitatory Bead',
          shortLabel: 'Invitatory',
          text: 'Give thanks to the Lord, for he is good, for his steadfast love endures forever.',
        },
      ],
    },
    {
      id: 'week-1',
      title: 'Cruciform 1 & Week 1',
      shortTitle: 'Week 1',
      description: 'Romans 9 burden and seven intercession beads.',
      buildSteps: (start) => [
        {
          id: 'is-c1',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'week-1',
          sectionTitle: 'Cruciform 1 & Week 1',
          beadLabel: 'Cruciform 1',
          shortLabel: 'Cruciform 1',
          text: 'Lord Jesus, my heart is in immense sorrow and never-ending agony for your people Israel.',
        },
        ...buildStandardWeekSteps(1, 'week-1', 'Cruciform 1 & Week 1', israelsSalvationDays, start + 1),
      ],
    },
    {
      id: 'week-2',
      title: 'Cruciform 2 & Week 2',
      shortTitle: 'Week 2',
      description: 'Peace for Jerusalem (Psalm 122) and seven intercession beads.',
      buildSteps: (start) => [
        {
          id: 'is-c2',
          stepIndex: start,
          beadSlotId: 'cruciform-2',
          beadKind: 'cruciform',
          sectionId: 'week-2',
          sectionTitle: 'Cruciform 2 & Week 2',
          beadLabel: 'Cruciform 2',
          shortLabel: 'Cruciform 2',
          text: 'May those who love you be secure, Jerusalem! Peace be within your walls and security within your towers!” For the sake of my brothers and friends I will say, “Peace be within you!',
        },
        ...buildStandardWeekSteps(2, 'week-2', 'Cruciform 2 & Week 2', israelsSalvationDays, start + 1),
      ],
    },
    {
      id: 'week-3',
      title: 'Cruciform 3 & Week 3',
      shortTitle: 'Week 3',
      description: 'Blessed is He who comes in the name of the LORD.',
      buildSteps: (start) => [
        {
          id: 'is-c3',
          stepIndex: start,
          beadSlotId: 'cruciform-3',
          beadKind: 'cruciform',
          sectionId: 'week-3',
          sectionTitle: 'Cruciform 3 & Week 3',
          beadLabel: 'Cruciform 3',
          shortLabel: 'Cruciform 3',
          text: 'See Jerusalem! Your house is left desolate to you; for your Messiah said to you, "you shall see Me no more till you say, \'Blessed is He who comes in the name of the LORD!\'"',
        },
        ...buildStandardWeekSteps(3, 'week-3', 'Cruciform 3 & Week 3', israelsSalvationDays, start + 1),
      ],
    },
    {
      id: 'week-4',
      title: 'Cruciform 4 & Week 4',
      shortTitle: 'Week 4',
      description: 'Love that provokes seeking Messiah and final seven beads.',
      buildSteps: (start) => [
        {
          id: 'is-c4',
          stepIndex: start,
          beadSlotId: 'cruciform-4',
          beadKind: 'cruciform',
          sectionId: 'week-4',
          sectionTitle: 'Cruciform 4 & Week 4',
          beadLabel: 'Cruciform 4',
          shortLabel: 'Cruciform 4',
          text: 'May my love for you Lord Jesus, and my love for your people, the Jews make them jealous to seek you and say "He came in the name of the Lord"',
        },
        ...buildStandardWeekSteps(4, 'week-4', 'Cruciform 4 & Week 4', israelsSalvationDays, start + 1),
      ],
    },
    {
      id: 'closing',
      title: 'Closing',
      shortTitle: 'Closing',
      description: 'Return through Cruciform 1 and the Invitatory bead to conclude at the Cross.',
      buildSteps: (start) => [
        {
          id: 'is-c1-exit',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'closing',
          sectionTitle: 'Closing',
          beadLabel: 'Cruciform 1 (Exit)',
          shortLabel: 'Cruciform 1 Exit',
          text: 'Lord Jesus, my heart is in immense sorrow and never-ending agony for your people Israel.',
        },
        {
          id: 'is-invitatory-exit',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'closing',
          sectionTitle: 'Closing',
          beadLabel: 'Invitatory Bead (Exit)',
          shortLabel: 'Invitatory Exit',
          text: 'Give thanks to the Lord, for he is good, for his steadfast love endures forever.',
        },
        {
          id: 'is-cross-exit',
          stepIndex: start + 2,
          beadSlotId: 'cross',
          beadKind: 'cross-exit',
          sectionId: 'closing',
          sectionTitle: 'Closing',
          beadLabel: 'Cross (Exit)',
          shortLabel: 'Exit',
          text: 'In the name of Jesus the Messiah, our Saviour.\nAmen.',
        },
      ],
    },
  ],
});

// 7. The Lord is my Strength
const lordStrengthDays = [
  { text: 'The LORD is my light and my rescue' },
  { text: 'The LORD is the strength of my heart' },
  { text: 'Who do I have in heaven but you?' },
  { text: 'I desire nothing on earth besides you.' },
  { text: 'The LORD is my light and my rescue' },
  { text: 'The LORD is the strength of my heart' },
  { text: '*Pause and Breath*', isPause: true },
];

const lordStrengthPsalm19 =
  'May the words of my mouth and the meditation of my heart be acceptable in your sight, my Rock and my Redeemer.';

const lordStrengthPsalm136 =
  'Give thanks to the Lord, for he is good, for his steadfast love endures forever';

const lordIsMyStrengthPrayer = finalizePrayer({
  id: 'lord-is-my-strength',
  order: '04',
  title: 'The Lord is my Strength',
  subtitle: 'Psalm 27, Psalm 73 & Steadfast Love',
  traditionNote: 'Amber Saffron & Parchment Gold',
  theme: {
    name: 'Amber Saffron',
    primary: '#E69116',
    primaryDarkText: '#8A5200',
    primaryLightBg: '#FDF5E6',
    border: '#E69116',
    paper: '#FFFDF4',
    cruciform: '#FCE59C',
    cruciformText: '#4D3B10',
  },
  chartImages: [
    { label: 'Bead Diagram', src: '/assets/aistudio/The_Lord_is_my_Strength__Prayer_Beads__017ad278.png' },
  ],
  rawSections: [
    {
      id: 'opening',
      title: 'Opening',
      shortTitle: 'Opening',
      description: 'Begin at the Cross and pray the Gloria on the Invitatory bead.',
      buildSteps: (start) => [
        {
          id: 'ls-cross',
          stepIndex: start,
          beadSlotId: 'cross',
          beadKind: 'cross-entrance',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Cross (Entrance)',
          shortLabel: 'Entrance',
          text: 'In the name of God/YHWH;\nThe Father, the Son and the Holy Spirit.',
        },
        {
          id: 'ls-invitatory',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'opening',
          sectionTitle: 'Opening',
          beadLabel: 'Invitatory Bead',
          shortLabel: 'Invitatory',
          text: 'Glory be to the Father\nand to the Son and to the Holy Spirit:\nas it was in the beginning,\nis now and shall be forever. Amen.',
          alignText: 'left',
        },
      ],
    },
    {
      id: 'week-1',
      title: 'Cruciform 1 & Week 1',
      shortTitle: 'Week 1',
      description: 'My Rock and my Redeemer, followed by seven Days beads.',
      buildSteps: (start) => [
        {
          id: 'ls-c1',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'week-1',
          sectionTitle: 'Cruciform 1 & Week 1',
          beadLabel: 'Cruciform 1',
          shortLabel: 'Cruciform 1',
          text: lordStrengthPsalm19,
        },
        ...buildStandardWeekSteps(1, 'week-1', 'Cruciform 1 & Week 1', lordStrengthDays, start + 1),
      ],
    },
    {
      id: 'week-2',
      title: 'Cruciform 2 & Week 2',
      shortTitle: 'Week 2',
      description: 'Steadfast love endures forever, followed by seven Days beads.',
      buildSteps: (start) => [
        {
          id: 'ls-c2',
          stepIndex: start,
          beadSlotId: 'cruciform-2',
          beadKind: 'cruciform',
          sectionId: 'week-2',
          sectionTitle: 'Cruciform 2 & Week 2',
          beadLabel: 'Cruciform 2',
          shortLabel: 'Cruciform 2',
          text: lordStrengthPsalm136,
        },
        ...buildStandardWeekSteps(2, 'week-2', 'Cruciform 2 & Week 2', lordStrengthDays, start + 1),
      ],
    },
    {
      id: 'week-3',
      title: 'Cruciform 3 & Week 3',
      shortTitle: 'Week 3',
      description: 'My Rock and my Redeemer, followed by seven Days beads.',
      buildSteps: (start) => [
        {
          id: 'ls-c3',
          stepIndex: start,
          beadSlotId: 'cruciform-3',
          beadKind: 'cruciform',
          sectionId: 'week-3',
          sectionTitle: 'Cruciform 3 & Week 3',
          beadLabel: 'Cruciform 3',
          shortLabel: 'Cruciform 3',
          text: lordStrengthPsalm19,
        },
        ...buildStandardWeekSteps(3, 'week-3', 'Cruciform 3 & Week 3', lordStrengthDays, start + 1),
      ],
    },
    {
      id: 'week-4',
      title: 'Cruciform 4 & Week 4',
      shortTitle: 'Week 4',
      description: 'Steadfast love endures forever, and final seven Days beads.',
      buildSteps: (start) => [
        {
          id: 'ls-c4',
          stepIndex: start,
          beadSlotId: 'cruciform-4',
          beadKind: 'cruciform',
          sectionId: 'week-4',
          sectionTitle: 'Cruciform 4 & Week 4',
          beadLabel: 'Cruciform 4',
          shortLabel: 'Cruciform 4',
          text: lordStrengthPsalm136,
        },
        ...buildStandardWeekSteps(4, 'week-4', 'Cruciform 4 & Week 4', lordStrengthDays, start + 1),
      ],
    },
    {
      id: 'closing',
      title: 'Closing',
      shortTitle: 'Closing',
      description: 'Return through Cruciform 1 and the Invitatory bead to finish at the Cross.',
      buildSteps: (start) => [
        {
          id: 'ls-c1-exit',
          stepIndex: start,
          beadSlotId: 'cruciform-1',
          beadKind: 'cruciform',
          sectionId: 'closing',
          sectionTitle: 'Closing',
          beadLabel: 'Cruciform 1 (Exit)',
          shortLabel: 'Cruciform 1 Exit',
          text: lordStrengthPsalm19,
        },
        {
          id: 'ls-invitatory-exit',
          stepIndex: start + 1,
          beadSlotId: 'invitatory',
          beadKind: 'invitatory',
          sectionId: 'closing',
          sectionTitle: 'Closing',
          beadLabel: 'Invitatory Bead (Exit)',
          shortLabel: 'Invitatory Exit',
          text: 'Glory be to the Father\nand to the Son and to the Holy Spirit:\nas it was in the beginning,\nis now and shall be forever. Amen.',
          alignText: 'left',
        },
        {
          id: 'ls-cross-exit',
          stepIndex: start + 2,
          beadSlotId: 'cross',
          beadKind: 'cross-exit',
          sectionId: 'closing',
          sectionTitle: 'Closing',
          beadLabel: 'Cross (Exit)',
          shortLabel: 'Exit',
          text: 'In the name of God/YHWH;\nThe Father, the Son and the Holy Spirit.\nAmen.',
        },
      ],
    },
  ],
});

export const PRAYERS: PrayerDefinition[] = [
  ourFatherPrayer,
  credoPrayer,
  agnusDeiPrayer,
  lordIsMyStrengthPrayer,
  godFightingPrayer,
  commandmentsPrayer,
  israelsSalvationPrayer,
];

export interface PrayerStage {
  id: string;
  stageIndex: number;
  kind: 'single' | 'week' | 'detour';
  title: string;
  subtitle: string;
  highlightedSlots: BeadSlotId[];
  steps: BeadStep[];
  weekNumber?: 1 | 2 | 3 | 4;
}

export function buildPrayerStages(prayer: PrayerDefinition): PrayerStage[] {
  const stages: PrayerStage[] = [];
  let i = 0;

  while (i < prayer.steps.length) {
    const step = prayer.steps[i];

    // Group consecutive week beads into one stage (or per commandment for The 10 Commandments)
    if (step.beadKind === 'week-bead') {
      const weekSteps: BeadStep[] = [];
      const weekSlotPrefix = step.beadSlotId.slice(0, 2); // 'w1'..'w4'
      const weekNum = Number(step.beadSlotId.charAt(1)) as 1 | 2 | 3 | 4;

      while (
        i < prayer.steps.length &&
        prayer.steps[i].beadKind === 'week-bead' &&
        prayer.steps[i].beadSlotId.startsWith(weekSlotPrefix)
      ) {
        weekSteps.push(prayer.steps[i]);
        i++;
      }

      if (prayer.id === 'ten-commandments') {
        const groups: BeadStep[][] = [];
        let currentGroup: BeadStep[] = [];
        let hasCommandmentInGroup = false;

        for (const ws of weekSteps) {
          const isNewCommandmentCycleStart =
            hasCommandmentInGroup && !ws.isPause;
          if (isNewCommandmentCycleStart) {
            groups.push(currentGroup);
            currentGroup = [];
            hasCommandmentInGroup = false;
          }
          currentGroup.push(ws);
          if (ws.shortLabel) {
            hasCommandmentInGroup = true;
          }
        }
        if (currentGroup.length > 0) {
          groups.push(currentGroup);
        }

        for (const cmdSteps of groups) {
          const cmdStep = cmdSteps.find((s) => s.shortLabel);
          const numeral = cmdStep?.shortLabel ?? '';
          stages.push({
            id: `${prayer.id}-stage-cmd-${numeral.toLowerCase()}`,
            stageIndex: stages.length,
            kind: 'week',
            title: cmdStep ? cmdStep.text : `Week ${weekNum}`,
            subtitle: `${cmdSteps.length} Beads`,
            highlightedSlots: cmdSteps.map((s) => s.beadSlotId),
            steps: cmdSteps,
            weekNumber: weekNum,
          });
        }
      } else {
        stages.push({
          id: `${prayer.id}-stage-week-${weekNum}`,
          stageIndex: stages.length,
          kind: 'week',
          title: `Week ${weekNum}`,
          subtitle: '7 Beads',
          highlightedSlots: weekSteps.map((s) => s.beadSlotId),
          steps: weekSteps,
          weekNumber: weekNum,
        });
      }
      continue;
    }

    // Group Our Father Line 5 Detour steps (after Cruciform 3 pause) into one clear detour stage
    if (step.id === 'of-detour-c4') {
      const detourSteps: BeadStep[] = [];
      while (
        i < prayer.steps.length &&
        prayer.steps[i].sectionId === 'daily-bread-detour'
      ) {
        detourSteps.push(prayer.steps[i]);
        i++;
      }

      stages.push({
        id: `${prayer.id}-stage-detour`,
        stageIndex: stages.length,
        kind: 'detour',
        title: 'Line 5 Detour',
        subtitle: 'Cruciform 4 → 2 → 3',
        highlightedSlots: ['cruciform-4', 'cruciform-1', 'cruciform-2', 'cruciform-3'],
        steps: detourSteps,
      });
      continue;
    }

    // Single bead stage (Cross, Invitatory, Cruciform)
    stages.push({
      id: `${prayer.id}-stage-${step.id}`,
      stageIndex: stages.length,
      kind: 'single',
      title: step.beadLabel,
      subtitle: step.sectionTitle,
      highlightedSlots: [step.beadSlotId],
      steps: [step],
    });
    i++;
  }

  return stages;
}

