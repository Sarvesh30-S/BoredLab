import type { CaseContent, CaseFrame } from './case-study'

/** VU Glo MiniLED case study content. Frames and feature names come from the finished film. */
const frame = (name: string, label: string, note?: string): CaseFrame => ({
  src: `/media/work/vu-glow/frames/${name}.jpg`,
  label,
  note,
})

export const VU_CASE: CaseContent = {
  clientNote: 'Glo MiniLED television',
  filmLines: ['Glo MiniLED launch film'],
  runtime: '00:52',
  cover: '/media/work/vu-glow/frames/tiger.jpg',
  stats: [
    { value: '01', label: 'Film delivered', note: 'launch film' },
    { value: '00:52', label: 'Total runtime', note: '16:9' },
    { value: '08', label: 'Features shown', note: 'one idea each' },
    { value: '02', label: 'Living rooms', note: 'pale stone, warm wood' },
    { value: '07', label: 'Screen worlds', note: 'from tiger to racetrack' },
    { value: '01', label: 'Chip, up close', note: 'VuON AI Processor' },
  ],
  table: {
    label: 'On-screen lines',
    count: '04',
    rows: [
      { title: 'Transform Your TV into a Digital Frame', sub: 'Art on the wall', kind: 'Super' },
      { title: '120Hz Gaming Performance', sub: 'The race', kind: 'Super' },
      { title: 'Smarter Streaming Experience', sub: 'The home screen', kind: 'Super' },
      { title: 'Built for Blockbusters & Boundaries', sub: 'Cinema and Cricket Modes', kind: 'Super' },
    ],
  },
  processIntro:
    'A television is judged by what is on it. So the screen was treated as the main set, and the living room as the frame around it.',
  chapters: [
    {
      id: 'brief',
      n: '01',
      title: 'Brief',
      note: 'The product, the ask, the challenge',
      facts: [
        { label: 'The product', text: 'Vu Glo MiniLED, a television for films, sport, streaming and games.' },
        { label: 'The ask', text: 'Showcase picture quality and gaming performance for a new TV range.' },
        { label: 'The challenge', text: 'Eight features in under a minute, without it feeling like a spec sheet.' },
        { label: 'Deliverable', text: '1 launch film, 16:9, 00:52.' },
      ],
    },
    {
      id: 'concept',
      n: '02',
      title: 'Concept & Script',
      note: '1 idea · 10 beats',
      text: 'Start inside a single light, and end in the living room.',
      beats: {
        label: 'Beat script',
        rows: [
          { time: '00:00–00:01', title: 'The light', text: 'One block of backlight, then thousands.', tag: 'Macro' },
          { time: '00:01–00:03', title: 'The tiger', text: 'The points of light become a tiger, and the tiger becomes the television.', tag: 'Reveal' },
          { time: '00:03–00:05', title: 'The picture', text: 'Dolby Vision and HDR10, with 600 nits brightness.', tag: 'Living room' },
          { time: '00:06–00:09', title: 'The art', text: 'A painted forest turns the TV into a digital frame.', tag: 'Living room' },
          { time: '00:10–00:18', title: 'The sound', text: 'VuFX sound rings out from a concert, then Dolby Atmos in the dark.', tag: 'Motion graphic' },
          { time: '00:19–00:25', title: 'The race', text: 'The camera is pulled into a street race that splits into frames: 120Hz.', tag: 'Game world' },
          { time: '00:26–00:28', title: 'The apps', text: 'The home screen, with Apple AirPlay and Google TV.', tag: 'Interface' },
          { time: '00:29–00:35', title: 'The modes', text: 'Balloons for cinema, then cricket with the mode off and on.', tag: 'Side by side' },
          { time: '00:36–00:41', title: 'The chip', text: 'Gold runs through a circuit to the VuON AI Processor, and a dull picture comes alive.', tag: 'Macro' },
          { time: '00:42–00:50', title: 'The sign-off', text: 'Back to the room, the name, and the gold Vu logo.', tag: 'End card' },
        ],
      },
    },
    {
      id: 'storyboard',
      n: '03',
      title: 'Storyboard',
      note: '3 parts · 15 frames',
      text: 'Picture, then power, then home.',
      groups: [
        {
          label: 'The picture',
          count: '00:00–00:09',
          frames: [
            frame('pixels', 'One block of light'),
            frame('tiger-form', 'Light becomes a tiger'),
            frame('tiger', 'The tiger becomes a TV'),
            frame('hdr', 'Dolby Vision & HDR10'),
            frame('art', 'A digital frame'),
            frame('cinema', 'Cinema Mode'),
          ],
        },
        {
          label: 'The power',
          count: '00:10–00:41',
          frames: [
            frame('sound', 'VuFX Sound System'),
            frame('atmos', 'Dolby Atmos'),
            frame('race', 'The race begins'),
            frame('race-close', 'Pulled into the game'),
            frame('hz', '120Hz'),
            frame('processor', 'VuON AI Processor'),
          ],
        },
        {
          label: 'The home',
          count: '00:26–00:50',
          frames: [
            frame('streaming', 'Streaming'),
            frame('end', 'The name'),
            frame('logo', 'The gold logo'),
          ],
        },
      ],
    },
    {
      id: 'screens',
      n: '04',
      title: 'Screen Worlds',
      note: 'Made to be watched on a TV',
      text: 'Every picture on the screen is there to prove one thing.',
      groups: [
        {
          frames: [
            frame('tiger', 'Tiger', 'Orange fur on deep black, for contrast.'),
            frame('art', 'Painted forest', 'Pink and blue, for colour.'),
            frame('race', 'Street race', 'Fast traffic, for motion.'),
            frame('cinema', 'Balloons', 'A wide open sky, for scale.'),
          ],
        },
      ],
    },
    {
      id: 'rooms',
      n: '05',
      title: 'The Rooms',
      note: '2 sets · 1 dark stage',
      text: 'Quiet rooms, so the screen is always the brightest thing in them.',
      groups: [
        {
          frames: [
            frame('hdr', 'Pale stone', 'Marble wall, slatted wood and a floating shelf.'),
            frame('room', 'Warm wood', 'Timber wall with a line of light under the unit.'),
            frame('atmos', 'The dark stage', 'Nothing but the screen and a wave of sound.'),
          ],
        },
      ],
    },
    {
      id: 'chip',
      n: '06',
      title: 'Inside the Chip',
      note: '4 frames · black and gold',
      text: 'The one part you never see, given its own small film.',
      groups: [
        {
          frames: [
            frame('chip', 'The circuit', 'Gold light races along the board.'),
            frame('chip-front', 'The processor', 'The name glows as the board goes dark.'),
            frame('portrait', 'Before', 'A flat picture, scanned by a line of light.'),
            frame('processor', 'After', 'Full colour, as it passes the chip.'),
          ],
        },
      ],
    },
    {
      id: 'delivery',
      n: '07',
      title: 'Generation & Delivery',
      note: 'Screen content · compositing · 1 film',
      facts: [
        { label: 'Scene generation', text: 'Screen content, rooms and the chip sequence.' },
        { label: 'Post-production', text: 'Compositing the screens into the rooms, motion graphics, supers and the end card.' },
        { label: 'Delivery', text: 'One 16:9 launch film, 00:52.' },
      ],
    },
  ],
}
