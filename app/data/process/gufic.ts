import type { CaseContent, CaseFrame } from './case-study'

/** Gufic Awabac case study content. Frames and figures are the ones shown in the finished film. */
const frame = (name: string, label: string, note?: string): CaseFrame => ({
  src: `/media/work/gufic/frames/${name}.jpg`,
  label,
  note,
})

export const GUFIC_CASE: CaseContent = {
  clientNote: 'Awabac, for Gufic CritiCare',
  filmLines: ['How Awabac is made, and why'],
  runtime: '02:02',
  cover: '/media/work/gufic/frames/factory.jpg',
  stats: [
    { value: '01', label: 'Film delivered', note: 'product explainer' },
    { value: '02:02', label: 'Total runtime', note: '16:9' },
    { value: '03', label: 'Acts', note: 'problem, process, product' },
    { value: '03', label: 'Molecules', note: 'one colour each' },
    { value: '04', label: 'Scales', note: 'factory to molecule' },
    { value: '01', label: 'Vessel', note: 'the whole process inside it' },
  ],
  table: {
    label: 'Colour key',
    count: '03',
    rows: [
      { title: 'Aztreonam', sub: 'Shown as highly acidic', kind: 'Red' },
      { title: 'Arginine', sub: 'Shown as highly alkaline', kind: 'Blue' },
      { title: 'Avibactam', sub: 'Shown as delicate and sensitive', kind: 'White' },
    ],
  },
  processIntro:
    'The audience knows the science. The film’s job was to let them see it, so every ingredient got one colour and kept it.',
  chapters: [
    {
      id: 'brief',
      n: '01',
      title: 'Brief',
      note: 'The product, the ask, the challenge',
      facts: [
        { label: 'The product', text: 'Awabac, a lyophilized (freeze-dried) combination of aztreonam and avibactam.' },
        { label: 'The ask', text: 'Explain a pharmaceutical product and the problem it solves.' },
        { label: 'The challenge', text: 'The whole story happens inside a vial, at a size no camera can film.' },
        { label: 'Audience', text: 'A pharmaceutical audience.' },
        { label: 'Deliverable', text: '1 explainer film, 16:9, 02:02.' },
      ],
    },
    {
      id: 'concept',
      n: '02',
      title: 'Concept & Script',
      note: '3 acts · 12 beats',
      text: 'Show what goes wrong in a powder, then show what freeze-drying does differently.',
      beats: {
        label: 'Beat script',
        rows: [
          { time: '00:00–00:05', title: 'The factory', text: 'A clean production line, ending on one vial.', tag: 'Opening' },
          { time: '00:06–00:22', title: 'Three molecules', text: 'Aztreonam, arginine and avibactam, introduced one by one with their pH.', tag: 'Labels' },
          { time: '00:23–00:27', title: 'The powder', text: 'A powder-filled injection, dry-mixed in a blender.', tag: 'Split screen' },
          { time: '00:28–00:40', title: 'The reaction', text: 'Arginine pockets form, and the avibactam ring breaks.', tag: 'Molecular' },
          { time: '00:41–00:50', title: 'The cost', text: 'Trapped oxygen and moisture; losing efficiency within 6–8 months.', tag: 'Problem' },
          { time: '00:51–00:56', title: 'The answer', text: 'Gufic, its own plant, and the name Awabac.', tag: 'Real footage' },
          { time: '00:57–01:12', title: 'One vessel', text: 'Red, then blue, then white, dissolved into the same water for injection.', tag: 'Process' },
          { time: '01:13–01:16', title: 'Balance', text: 'The pH monitor settles at 5.0.', tag: 'Process' },
          { time: '01:17–01:27', title: 'Freeze-drying', text: 'Vacuum draws the water out and leaves an even cake.', tag: 'Process' },
          { time: '01:28–01:37', title: 'The product', text: 'The vial on a ward, then the pack: 0% oxygen, under 1% moisture.', tag: 'Product' },
          { time: '01:38–01:55', title: 'The proof', text: 'Real vials on the line, then three quality points.', tag: 'Product' },
          { time: '01:56–02:02', title: 'The doctor', text: 'The pack, with a doctor in the ward behind it.', tag: 'Closing' },
        ],
      },
    },
    {
      id: 'storyboard',
      n: '03',
      title: 'Storyboard',
      note: '3 acts · 21 frames',
      text: 'Problem, process, product.',
      groups: [
        {
          label: 'The problem',
          count: 'Act 1',
          frames: [
            frame('factory', 'The production line'),
            frame('vial', 'One vial'),
            frame('powder', 'Powder filled'),
            frame('blender', 'Dry mixing'),
            frame('crystals', 'Uneven contact'),
            frame('pockets', 'Arginine pockets'),
            frame('break', 'The ring breaks'),
            frame('moisture', 'Oxygen and moisture'),
            frame('efficiency', 'Losing efficiency'),
          ],
        },
        {
          label: 'The process',
          count: 'Act 2',
          frames: [
            frame('water', 'Water for injection'),
            frame('acid', 'Aztreonam goes in'),
            frame('alkaline', 'Arginine goes in'),
            frame('blend', 'The two meet'),
            frame('ph', 'Balanced at pH 5.0'),
            frame('vacuum', 'Vacuum'),
          ],
        },
        {
          label: 'The product',
          count: 'Act 3',
          frames: [
            frame('awabac', 'The name'),
            frame('ward', 'On the ward'),
            frame('pack', 'The pack'),
            frame('carousel', 'On the line'),
            frame('claim-moisture', 'The quality points'),
            frame('doctor', 'The doctor'),
          ],
        },
      ],
    },
    {
      id: 'molecules',
      n: '04',
      title: 'Three Molecules',
      note: 'Red · blue · white',
      text: 'Learn three colours in the first twenty seconds, and the rest of the film explains itself.',
      groups: [
        {
          frames: [
            frame('aztreonam', 'Aztreonam', 'Red.'),
            frame('arginine', 'Arginine', 'Blue.'),
            frame('avibactam', 'Avibactam', 'White.'),
          ],
        },
      ],
    },
    {
      id: 'scales',
      n: '05',
      title: 'Four Scales',
      note: 'Factory · vial · powder · molecule',
      text: 'The film keeps moving closer, one step at a time.',
      groups: [
        {
          frames: [
            frame('robot', 'Factory', 'People and machines.'),
            frame('vial', 'Vial', 'The product in the hand.'),
            frame('pockets', 'Powder', 'What the eye would see as dust.'),
            frame('break', 'Molecule', 'Where the problem starts.'),
          ],
        },
      ],
    },
    {
      id: 'vessel',
      n: '06',
      title: 'One Vessel',
      note: '1 set · 4 steps',
      text: 'The camera never leaves the glass, so only the liquid changes.',
      groups: [
        {
          frames: [
            frame('water', 'Clear', 'Water for injection.'),
            frame('acid', 'Red', 'Acidic aztreonam.'),
            frame('alkaline', 'Blue', 'Alkaline arginine.'),
            frame('amorphous', 'Pink', 'Amorphous avibactam joins the mix.'),
          ],
        },
        {
          label: 'What it leaves behind',
          frames: [
            frame('vacuum', 'Drying', 'The water leaves under vacuum.'),
            frame('cake', 'The cake', 'Red, blue and white, spread evenly.'),
            frame('uniform', 'Up close', 'Uniform distribution of molecules.'),
          ],
        },
      ],
    },
    {
      id: 'real',
      n: '07',
      title: 'Real & Generated',
      note: 'Gufic’s plant, inside the film',
      text: 'Real shots of the building and the line sit beside the generated ones.',
      groups: [
        {
          frames: [
            frame('gufic', 'The building', 'Gufic’s own wall.'),
            frame('plant', 'The plant', 'Vials on the filling line.'),
            frame('carousel', 'The line', 'Finished vials going round.'),
          ],
        },
      ],
    },
    {
      id: 'delivery',
      n: '08',
      title: 'Generation & Delivery',
      note: 'Scene generation · typography · 1 film',
      facts: [
        { label: 'Scene generation', text: 'The factory, the molecules, the vessel and the ward.' },
        { label: 'Post-production', text: 'Edit, grade, labels, typography and motion graphics.' },
        { label: 'Delivery', text: 'One 16:9 explainer film, 02:02.' },
      ],
    },
  ],
}
