import type { CaseContent, CaseFrame } from './case-study'

/**
 * Pureit Lithos case study content. Board frames come from the client's visual
 * storyboard; film frames are cut from the delivered film.
 */
const board = (name: string, label: string, note?: string): CaseFrame => ({
  src: `/media/work/pureit/board/${name}.jpg`,
  label,
  note,
})
const film = (name: string, label: string, note?: string): CaseFrame => ({
  src: `/media/work/pureit/frames/${name}.jpg`,
  label,
  note,
})

export const PUREIT_CASE: CaseContent = {
  clientNote: 'Lithos water purifier',
  filmLines: ['Pureit Lithos product film'],
  runtime: '01:02',
  stats: [
    { value: '01', label: 'Film delivered', note: 'Lithos product film' },
    { value: '01:02', label: 'Total runtime', note: '16:9' },
    { value: '20', label: 'Storyboard shots', note: 'from purity to product' },
    { value: '04', label: 'Acts', note: 'arrival, science, trust, home' },
    { value: '10', label: 'Purification stages', note: 'shown in one cut-away' },
    { value: '03', label: 'Kitchens designed', note: 'for a single shot' },
  ],
  table: {
    label: 'Process files',
    count: '02',
    rows: [
      { title: 'Visual storyboard', sub: '20 shots · 4 acts', kind: 'Board' },
      { title: 'Shot revisions', sub: 'Shots 05 and 06 · 3 kitchen options', kind: 'Board' },
    ],
  },
  processIntro:
    'Every shot was designed as a finished picture first. The board fixed the light, the product and the order of the story before anything moved.',
  chapters: [
    {
      id: 'brief',
      n: '01',
      title: 'Brief',
      note: 'The product, the ask, the challenge',
      facts: [
        { label: 'The product', text: 'Pureit Lithos: a water purifier with 10 stages of purification and a 10 litre storage tank.' },
        { label: 'The ask', text: 'Launch the product and explain a 10-stage purification system clearly and beautifully.' },
        {
          label: 'The challenge',
          text: 'Everything that matters happens inside a closed black box. The film had to open it up without turning into a technical diagram.',
        },
        { label: 'Deliverable', text: '1 product film, 16:9.' },
      ],
    },
    {
      id: 'concept',
      n: '02',
      title: 'Concept & Script',
      note: '1 idea · 13 beats',
      text: 'Follow one drop of water, from open sea to a glass at home.',
      facts: [
        {
          label: 'Overview',
          text: 'A single drop lands on Lithos and reveals it. The film then goes inside, through every stage of purification, and comes back out into the family kitchen.',
        },
        {
          label: 'The idea',
          text: 'Make the invisible visible. Each layer of the system gets its own material, light and label, so the science can be read at a glance.',
        },
        {
          label: 'Why it lands',
          text: 'It moves from beauty to proof to home, so the technical part is held between two things people already want.',
        },
      ],
      beats: {
        label: 'Beat script',
        rows: [
          { time: '00:00–00:07', title: 'The drop', text: 'A drop rises from dark water, falls and splashes on the top of the purifier.', tag: 'Reveal' },
          { time: '00:08–00:12', title: 'The form', text: 'The Pureit logo lights up; light runs across the black body and the display.', tag: 'Product look' },
          { time: '00:13–00:14', title: 'The name', text: 'Introducing the all new Pureit Lithos.', tag: 'Super' },
          { time: '00:15–00:19', title: 'The kitchen', text: 'Lithos on the wall of a bright modern kitchen, with its warranty and the Power of 10.', tag: 'Product at home' },
          { time: '00:20–00:21', title: 'Going inside', text: 'Raw water hits the first filter, full of particles.', tag: 'Macro' },
          { time: '00:22–00:27', title: 'Ten stages', text: 'One transparent cut-away: water passes through all ten layers and leaves clear.', tag: 'Cut-away, labels' },
          { time: '00:28–00:31', title: 'The tank', text: 'The body turns to glass and the 10 litre tank fills.', tag: 'X-ray product' },
          { time: '00:32–00:37', title: 'The proof', text: 'Heavy metal particles drift past, then the ultraviolet chamber.', tag: 'Certification' },
          { time: '00:38–00:41', title: 'Water saving', text: 'A ring of water circles the purifier.', tag: 'Motion graphic' },
          { time: '00:42–00:48', title: 'Smart Sense', text: 'The display up close; the service light turns red when it needs attention.', tag: 'Interface' },
          { time: '00:49–00:52', title: 'The pour', text: 'Clear water fills a glass, beside a pH dial.', tag: 'Macro, super' },
          { time: '00:53–00:57', title: 'The families', text: 'A mother and son share a glass, then four homes in one frame.', tag: 'Everyday life' },
          { time: '00:58–01:01', title: 'Packshot', text: 'Lithos on a line of blue light, inside the Pureit drop.', tag: 'End card' },
        ],
      },
    },
    {
      id: 'storyboard',
      n: '03',
      title: 'Storyboard',
      note: '20 shots · 4 acts',
      text: 'A 20-shot cinematic journey from purity to product confidence.',
      groups: [
        {
          label: 'Origin & Arrival',
          count: 'Act 1',
          frames: [
            board('drop', 'Water Droplet Origin', 'Establishes purity, precision and anticipation.'),
            board('top-reveal', 'Product Top Reveal', 'Introduces Lithos gradually through silhouette and form.'),
            board('launch-hero', 'Product Launch Hero', 'Completes the reveal with a confident full-product arrival.'),
            board('logo-macro', 'Brand Logo Macro', 'Anchors the film in unmistakable Pureit identity.'),
            board('kitchen-day', 'Kitchen Arrival', 'The purifier on the wall, in clean daylight.'),
            board('kitchen-option-2', 'Premium Kitchen', 'Product aesthetic with a premium kitchen.'),
          ],
        },
        {
          label: 'Purification Science',
          count: 'Act 2',
          frames: [
            board('ten-stages', 'The Cut-away', 'All ten layers, lit and labelled in one frame.'),
            board('membrane', 'Membrane Interception', 'Visualises impurities being stopped at the surface.'),
            board('membrane-macro', 'Membrane Surface Macro', 'Moves closer into the purification channels.'),
            board('tank', 'Storage Tank Capacity', 'Reveals purified-water storage through a technical cutaway.'),
            board('heavy-metal', 'Heavy-Metal Particle Field', 'Frames microscopic contaminants before removal.'),
            board('uv', 'Ultraviolet Chamber', 'Introduces a controlled ultraviolet treatment visual.'),
          ],
        },
        {
          label: 'Smart Confidence',
          count: 'Act 3',
          frames: [
            film('water-saving', 'Water Saving', 'The ring of water, shown as it appears in the film.'),
            board('panel', 'The Display', 'The real interface, read up close.'),
            board('service-alert', 'Smart Maintenance Alert', 'Communicates service readiness through the real interface.'),
          ],
        },
        {
          label: 'Everyday Experience',
          count: 'Act 4',
          frames: [
            board('pour', 'The Pour', 'The payoff: clear water in a glass.'),
            board('family', 'Mother & Son', 'The product becomes part of home.'),
            board('packshot', 'Final End Packshot', 'Closes with a clean, authoritative product statement.'),
          ],
        },
      ],
    },
    {
      id: 'stages',
      n: '04',
      title: 'The Ten Stages',
      note: '10 layers · 1 cut-away',
      text: 'The whole system in one transparent block, each layer with its own material.',
      facts: [
        { label: '01', text: 'Pre-sediment filter' },
        { label: '02', text: 'Antiscalant' },
        { label: '03', text: 'Pre-RO carbon filter' },
        { label: '04', text: 'Mesh filter' },
        { label: '05', text: 'RO membrane' },
        { label: '06', text: 'UV chamber' },
        { label: '07', text: 'Post-RO carbon filter' },
        { label: '08', text: 'Alkaline mineraliser' },
        { label: '09', text: 'Carbi-Trap' },
        { label: '10', text: 'Micro filtration membrane' },
      ],
      groups: [
        {
          frames: [
            board('ten-stages', 'The design', 'Water enters full of particles and leaves clear on the right.'),
            film('stages-dry', 'In the film', 'The layers stand ready as the raw water arrives.'),
            film('stages-lit', 'In the film', 'The water runs through and the UV chamber lights up.'),
          ],
        },
      ],
    },
    {
      id: 'product',
      n: '05',
      title: 'Product & Light',
      note: 'Black on black · one blue line',
      text: 'A matte black product on a dark set, drawn almost entirely with light.',
      groups: [
        {
          frames: [
            board('launch-hero-first', 'Launch hero, close', 'Tighter on the product, with the blue glow behind it.'),
            board('launch-hero', 'Launch hero, wide', 'Pulled back, with a clean line of light and a reflection.'),
            board('logo-macro', 'Logo macro', 'A fine surface texture, so black never looks flat.'),
            board('packshot', 'Packshot', 'The same set, held for the last frame.'),
          ],
        },
      ],
    },
    {
      id: 'kitchens',
      n: '06',
      title: 'Kitchens',
      note: '2 shots revised · 3 options',
      text: 'Two shots went back to the board until the kitchen felt right for the product.',
      groups: [
        {
          label: 'Shot 05',
          count: 'First and revised',
          frames: [
            board('kitchen-warm', 'First version', 'Close on the product in warm evening light.'),
            board('kitchen-day', 'Revised', 'Wider and brighter: the product on the wall above the sink.'),
            film('kitchen-day', 'In the film', 'Engineered with the Power of 10.'),
          ],
        },
        {
          label: 'Shot 06',
          count: 'First version and 3 options',
          frames: [
            board('kitchen-wide', 'First version', 'The product on the counter of a full kitchen.'),
            board('kitchen-option-1', 'Option 1', 'Dark wall, hob and sink.'),
            board('kitchen-option-2', 'Option 2', 'Window light and a plain wall. This one is in the film.'),
            board('kitchen-option-3', 'Option 3', 'Pale wall, long wooden counter.'),
          ],
        },
      ],
    },
    {
      id: 'homes',
      n: '07',
      title: 'Four Homes',
      note: '4 families · 1 frame',
      text: 'Four kitchens, four moments of the day, and the same purifier on every wall.',
      groups: [
        {
          frames: [
            board('home-1', 'Cooking dinner', 'Stone and warm under-cabinet light.'),
            board('home-2', 'Mother & daughter', 'A bright white kitchen.'),
            board('home-3', 'At sunset', 'City window, low golden light.'),
            board('home-4', 'Father & child', 'Morning light and pale wood.'),
          ],
        },
      ],
    },
    {
      id: 'board-to-film',
      n: '08',
      title: 'Board to Film',
      note: '6 shots, side by side',
      text: 'The storyboard picture, next to the shot it became.',
      groups: [
        {
          frames: [
            board('drop', 'Board', 'The drop'),
            film('drop', 'Film', 'The drop'),
            board('kitchen-option-2', 'Board', 'The kitchen'),
            film('kitchen', 'Film', 'The kitchen'),
            board('tank', 'Board', 'The tank'),
            film('tank', 'Film', 'The tank'),
            board('heavy-metal', 'Board', 'The particles'),
            film('heavy-metal', 'Film', 'The particles'),
            board('pour', 'Board', 'The pour'),
            film('pour', 'Film', 'The pour'),
            board('family', 'Board', 'Mother and son'),
            film('family', 'Film', 'Mother and son'),
          ],
        },
      ],
    },
    {
      id: 'delivery',
      n: '09',
      title: 'Generation & Delivery',
      note: 'Scene generation · post · 1 film',
      facts: [
        {
          label: 'Scene generation',
          text: 'Shots built from the storyboard pictures, with the product kept the same from the first reveal to the packshot.',
        },
        { label: 'Post-production', text: 'Edit, grade, stage labels, motion graphics, supers and the end card.' },
        { label: 'Review & delivery', text: 'Final review, agreed revisions, and delivery of one 16:9 film, 01:02.' },
      ],
      groups: [
        {
          frames: [
            film('title', 'The name', 'Introducing the all new Pureit Lithos.'),
            film('smart-sense', 'The feature', 'Smart Sense Indicator, set beside the product.'),
            film('end-card', 'The end card', 'Lithos inside the Pureit drop.'),
          ],
        },
      ],
    },
  ],
}
