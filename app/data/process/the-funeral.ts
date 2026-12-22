import type { CaseContent, CaseFrame } from './case-study'

/** The Funeral case study content. Frames and quotes come from the finished film. */
const frame = (name: string, label: string, note?: string): CaseFrame => ({
  src: `/media/work/the-funeral/frames/${name}.jpg`,
  label,
  note,
})

export const FUNERAL_CASE: CaseContent = {
  clientNote: 'Closes on Everstage',
  filmLines: ['A eulogy for a spreadsheet'],
  runtime: '01:32',
  // The picture inside the film's black bars.
  frameRatio: '2752 / 1228',
  stats: [
    { value: '01', label: 'Film delivered', note: 'comedy short' },
    { value: '01:32', label: 'Total runtime', note: 'widescreen' },
    { value: '02', label: 'Settings', note: 'graveside and church' },
    { value: '41', label: 'Times renamed', note: 'over three years' },
    { value: '423', label: 'Reps paid', note: 'by one file' },
    { value: '01', label: 'Casualty', note: 'an .xlsx' },
  ],
  table: {
    label: 'On the plaque',
    count: '02',
    rows: [
      { title: 'Q2-2026_Final_v37_USE_THIS_ONE.xlsx', sub: 'The deceased', kind: 'Name' },
      { title: 'August 4, 2022 – Sunday, March 2026', sub: 'He crashed on a Sunday', kind: 'Dates' },
    ],
  },
  processIntro:
    'The joke only works if nobody in the film knows it is one. So everything around the spreadsheet was made as a real drama.',
  chapters: [
    {
      id: 'brief',
      n: '01',
      title: 'Brief',
      note: 'The subject, the idea, the challenge',
      facts: [
        { label: 'The subject', text: 'The commission spreadsheet that everybody depends on and nobody understands.' },
        { label: 'The idea', text: 'Give it a proper funeral.' },
        { label: 'The challenge', text: 'Hold a completely straight face for a minute and a half, with grief that feels real and a reveal that arrives late.' },
        { label: 'Deliverable', text: '1 widescreen short film, 01:32.' },
      ],
    },
    {
      id: 'script',
      n: '02',
      title: 'Concept & Script',
      note: '1 joke · 8 beats',
      text: 'Friends, family, colleagues from finance. Today we remember a file.',
      beats: {
        label: 'Beat script',
        rows: [
          { time: '00:00–00:07', title: 'The graveside', text: 'A man breaks down over a framed picture as a coffin is lowered.', tag: 'Drama' },
          { time: '00:08–00:11', title: 'The title', text: 'His scream tilts up into a white sky. Red letters.', tag: 'Title' },
          { time: '00:11–00:19', title: 'The aisle', text: 'A full church. Heels on stone. The bishop walks in.', tag: 'Suspense' },
          { time: '00:20–00:34', title: 'The eulogy', text: 'The folder opens and the bishop begins to speak.', tag: 'Performance' },
          { time: '00:35–00:40', title: 'The reveal', text: 'The brass plaque: a file name, a file icon, two dates.', tag: 'Punchline' },
          { time: '00:40–01:09', title: 'The life', text: 'Renamed 41 times, survived by 14 named ranges, one VLOOKUP nobody could explain.', tag: 'Deadpan' },
          { time: '01:10–01:23', title: 'The survivor', text: 'The analyst who maintained him looks up. He is recovering well.', tag: 'Callback' },
          { time: '01:24–01:30', title: 'The sign-off', text: 'Everstage: for after the spreadsheet finally breaks.', tag: 'End card' },
        ],
      },
    },
    {
      id: 'eulogy',
      n: '03',
      title: 'The Eulogy',
      note: '6 lines, no smiles',
      text: 'Office language, read like scripture.',
      notes: {
        label: 'From the script',
        rows: [
          { quote: 'He did not stay simple.', where: '00:45' },
          { quote: 'Over three years, he was renamed 41 times.', where: '00:47' },
          { quote: 'He held the company through two reorgs.', where: '01:06' },
          { quote: 'He was load bearing.', where: '01:09' },
          { quote: 'He crashed on a Sunday.', where: '01:10' },
          { quote: 'He is recovering well.', where: '01:19' },
        ],
      },
    },
    {
      id: 'storyboard',
      n: '04',
      title: 'Storyboard',
      note: '3 parts · 18 frames',
      text: 'The film in order, from the grave to the good news.',
      groups: [
        {
          label: 'The grave',
          count: '00:00–00:11',
          frames: [
            frame('graveside', 'The picture frame'),
            frame('mourners', 'The mourners'),
            frame('lowering', 'The coffin goes down'),
            frame('grief', 'He cannot look'),
            frame('scream', 'The scream'),
            frame('title', 'The title'),
          ],
        },
        {
          label: 'The church',
          count: '00:11–00:34',
          frames: [
            frame('aisle', 'A full church'),
            frame('heels', 'Heels on stone'),
            frame('walk', 'The bishop walks in'),
            frame('pulpit', 'The pulpit'),
            frame('folder', 'The folder opens'),
            frame('coffin', 'Friends, family, colleagues'),
          ],
        },
        {
          label: 'The file',
          count: '00:35–01:30',
          frames: [
            frame('plaque', 'The reveal'),
            frame('far', 'Renamed 41 times'),
            frame('colleagues', 'The colleagues'),
            frame('nave', 'He paid 423 reps'),
            frame('owner', 'He crashed on a Sunday'),
            frame('everstage', 'The sign-off'),
          ],
        },
      ],
    },
    {
      id: 'cast',
      n: '05',
      title: 'Cast & Wardrobe',
      note: '4 roles · black, white, one purple',
      text: 'Everyone wears black, so the one purple shirt always tells you who is speaking.',
      groups: [
        {
          frames: [
            frame('bishop', 'The bishop', 'Purple clerical shirt, black suit, glasses.'),
            frame('owner-close', 'The analyst', 'Open collar, loose tie, pocket square.'),
            frame('colleagues', 'The colleagues', 'White shirts, black ties, no expression.'),
            frame('mourners', 'The mourners', 'Heavy black coats at the graveside.'),
          ],
        },
      ],
    },
    {
      id: 'worlds',
      n: '06',
      title: 'Settings & Light',
      note: '2 places · 4 kinds of light',
      text: 'Cold stone and one warm lamp.',
      groups: [
        {
          frames: [
            frame('graveside', 'The hillside', 'Flat grey sky over wet green fields.'),
            frame('aisle', 'The altar', 'A single gold arch at the end of a dark aisle.'),
            frame('wide', 'The pulpit', 'Blue-grey stone, with the bishop small inside it.'),
            frame('nave', 'The nave', 'Window light falling through haze.'),
          ],
        },
      ],
    },
    {
      id: 'delivery',
      n: '07',
      title: 'Generation & Delivery',
      note: 'Scene generation · edit · sound',
      facts: [
        { label: 'Scene generation', text: 'The bishop, the analyst and the church are carried across the whole film, from close-up to wide.' },
        { label: 'Post-production', text: 'Edit, grade, titles, subtitles, sound and the end card.' },
        { label: 'Delivery', text: 'One widescreen film, 01:32, with subtitles set in the lower black bar.' },
      ],
    },
  ],
}
