import type { CaseContent, CaseFrame } from './case-study'

/** Salus Diverter case study content. Frames come from the finished reel. */
const src = (name: string) => `/media/work/diverter/frames/${name}.jpg`
const frame = (name: string, label: string, note?: string): CaseFrame => ({ src: src(name), label, note })

export const DIVERTER_CASE: CaseContent = {
  clientNote: 'Bathroom diverter',
  filmLines: ['One dial, three rooms'],
  runtime: '00:17',
  stats: [
    { value: '01', label: 'Reel delivered', note: 'product reel' },
    { value: '00:17', label: 'Total runtime', note: '3:4' },
    { value: '03', label: 'Rooms', note: 'city, forest, sea' },
    { value: '01', label: 'Dial', note: 'turned twice' },
    { value: '01', label: 'Camera move', note: 'in, turn, out' },
    { value: '00', label: 'Words', note: 'the product does the talking' },
  ],
  table: {
    label: 'The rooms',
    count: '03',
    rows: [
      { title: 'City', sub: 'Skyline at dusk, beige stone', kind: '00:00' },
      { title: 'Forest', sub: 'Green hills in cloud, grey stone', kind: '00:06' },
      { title: 'Sea', sub: 'Golden hour, warm stone', kind: '00:13' },
    ],
  },
  processIntro:
    'The product has one job, which is to turn. So the reel gives that turn something bigger to do.',
  chapters: [
    {
      id: 'brief',
      n: '01',
      title: 'Brief',
      note: 'The product, the ask, the challenge',
      facts: [
        { label: 'The product', text: 'A Salus shower diverter: a matte black plate with one round dial.' },
        { label: 'The ask', text: 'Present a premium bath fitting in a short, social-first product reel.' },
        { label: 'The challenge', text: 'A small, still object on a wall, with nothing but a dial that moves.' },
        { label: 'Deliverable', text: '1 product reel, 3:4, 00:17.' },
      ],
    },
    {
      id: 'concept',
      n: '02',
      title: 'Concept & Script',
      note: '1 idea · 5 beats',
      text: 'Turn the dial, and the whole room changes.',
      beats: {
        label: 'Beat script',
        rows: [
          { time: '00:00–00:02', title: 'City', text: 'A stone shower wall in front of a skyline at dusk.', tag: 'Wide' },
          { time: '00:02–00:06', title: 'First turn', text: 'Close on the dial. As it moves, the stone cools from beige to grey.', tag: 'Macro' },
          { time: '00:06–00:09', title: 'Forest', text: 'Pull back: green hills and low cloud.', tag: 'Wide' },
          { time: '00:09–00:13', title: 'Second turn', text: 'Back in. The dial turns all the way to the side.', tag: 'Macro' },
          { time: '00:13–00:17', title: 'Sea', text: 'Pull back: warm stone, open water and golden light.', tag: 'Wide' },
        ],
      },
    },
    {
      id: 'storyboard',
      n: '03',
      title: 'Storyboard',
      note: '6 frames',
      text: 'In, turn, out. Twice.',
      groups: [
        {
          frames: [
            frame('city', 'City'),
            frame('dial-turn', 'First turn'),
            frame('mountains', 'Forest'),
            frame('wall-close', 'Moving in'),
            frame('dial-hot', 'Second turn'),
            frame('beach-wide', 'Sea'),
          ],
        },
      ],
    },
    {
      id: 'dial',
      n: '04',
      title: 'The Dial',
      note: 'Matte black · blue and red',
      text: 'Only the white line moves. The plate never leaves its place in the frame.',
      groups: [
        {
          frames: [
            frame('city-dial', 'Start', 'Pointing straight up.'),
            frame('dial-turn', 'First turn', 'Through the blue.'),
            frame('dial-hot', 'Second turn', 'Into the red.'),
            frame('dial-side', 'Stop', 'All the way to the side.'),
          ],
        },
      ],
    },
    {
      id: 'rooms',
      n: '05',
      title: 'Three Rooms',
      note: '3 views · 3 palettes',
      text: 'Same wall, same fittings, same shadows. Only the light and the view change.',
      palettes: [
        {
          film: 'City',
          light: 'Dusk over a skyline',
          src: src('city'),
          colours: ['#3b3835', '#655950', '#998571', '#b39f8c', '#d0c5ba', '#e5e2dc'],
        },
        {
          film: 'Forest',
          light: 'Soft light through cloud',
          src: src('mountains'),
          colours: ['#273325', '#3e4f38', '#576555', '#71776f', '#a6a9a5', '#bfc9c4'],
        },
        {
          film: 'Sea',
          light: 'Golden hour',
          src: src('beach-wide'),
          colours: ['#54331b', '#754927', '#9e7650', '#bb9570', '#d3b38e', '#f5e3ba'],
        },
      ],
    },
    {
      id: 'delivery',
      n: '06',
      title: 'Generation & Delivery',
      note: 'Look-dev · scene generation · 1 reel',
      facts: [
        { label: 'Look development', text: 'The matte plate, the dial, the stone and the way shadows fall across it.' },
        { label: 'Scene generation', text: 'Three rooms built around one fixed shower wall.' },
        { label: 'Delivery', text: 'One 3:4 reel, 00:17, sized for social.' },
      ],
    },
  ],
}
