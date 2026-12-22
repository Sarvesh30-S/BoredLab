import type { CaseChapter, CaseContent, CaseFrame } from './case-study'

/**
 * Neeman's case study content. Copy follows the approved canvas; every frame
 * is cut from the delivered films (public/media/work/neeman/frames).
 */
const still = (name: string) => `/media/work/neeman/frames/${name}.jpg`
const frame = (name: string, label: string, note?: string): CaseFrame => ({ src: still(name), label, note })
const filmStills = (file: string) =>
  [1, 2, 3, 4].map((n) => ({ src: `/media/work/neeman/${file}-still-0${n}.jpg`, label: `0${n}` }))

const NEEMAN_CLIENT_NOTE = 'One black knit everyday shoe'

/** One line per film, in project order. */
const NEEMAN_FILM_LINES = [
  'For every ground. One shoe.',
  'Every move. Zero compromise.',
  'Tough. Flexible. Washable. Yours.',
  'Twelve places, one shoe',
]

const NEEMAN_STATS = [
  { value: '04', label: 'Films delivered', note: 'one series, four jobs' },
  { value: '01:05', label: 'Total runtime', note: '15 to 17 sec each' },
  { value: '63', label: 'Storyboard frames', note: 'one per shot, across 4 films' },
  { value: '01', label: 'Hero product', note: 'held identical in every frame' },
  { value: '33', label: 'Grounds & settings', note: 'mud to monsoon, studio to snow' },
  { value: '12', label: 'Places named on screen', note: 'Kerala to Mumbai' },
]

const NEEMAN_SUPERS = [
  { title: 'For every ground. One shoe.', sub: 'The Product', kind: 'End card' },
  { title: 'Every move. Zero compromise.', sub: 'Product Features', kind: 'End card' },
  { title: 'Tough. Flexible. Washable. Yours.', sub: 'Everyday Use Case', kind: 'End card' },
  { title: 'One shoe. For every Indian.', sub: 'Sign-off line under 02 and 03', kind: 'Tagline' },
]

const NEEMAN_CHAPTERS: CaseChapter[] = [
  {
    id: 'brief',
    n: '01',
    title: 'Brief',
    note: 'The product, the ask, the challenge',
    facts: [
      { label: 'The product', text: 'One black knit everyday shoe.' },
      { label: 'The ask', text: 'Highlight product versatility and everyday performance across multiple environments.' },
      { label: 'The challenge', text: 'One shoe had to look identical in more than sixty shots across thirty-plus grounds.' },
    ],
  },
  {
    id: 'concept',
    n: '02',
    title: 'Concept & Script',
    note: '1 idea · 4 films · 4 film structures',
    text: 'One shoe, four short films, each with one job.',
    facts: [
      { label: '01 The Product', text: 'Show the product. The shoe stays still while the ground changes under it.' },
      { label: '02 Product Features', text: 'Prove the features. One dancer, one warehouse, every move.' },
      { label: '03 Everyday Use Case', text: 'Place it in daily life, from the boardroom to the night market.' },
      { label: '04 Indian Culture', text: 'Carry it across India, one named place at a time.' },
    ],
  },
  {
    id: 'product',
    n: '03',
    title: 'The Product',
    note: 'Hero shoe lock · 4 consistency rules',
    text: 'The same shoe, from every side, in every film.',
    groups: [
      {
        frames: [
          frame('shoe-front', 'Front'),
          frame('shoe-side', 'Side'),
          frame('shoe-heel', 'Heel'),
          frame('shoe-sole', 'Sole'),
        ],
      },
    ],
  },
  {
    id: 'storyboard',
    n: '04',
    title: 'Storyboard',
    note: '4 films · 63 frames',
    text: 'One board per shot. These are the finished frames they became.',
    groups: [
      { label: 'The Product', count: '00:16', frames: filmStills('neeman-product') },
      { label: 'Product Features', count: '00:15', frames: filmStills('neeman-product-features') },
      { label: 'Everyday Use Case', count: '00:17', frames: filmStills('neeman-product-usecase') },
      { label: 'Indian Culture', count: '00:17', frames: filmStills('neeman-indian-culture') },
    ],
  },
  {
    id: 'cast',
    n: '05',
    title: 'Cast & Wardrobe',
    note: 'Feet-first casting · 8 wardrobe calls',
    text: 'The shoe leads, so people are cast and dressed from the feet up.',
    groups: [
      {
        frames: [
          frame('leap', 'Black dancewear', 'Product Features'),
          frame('world-boardroom', 'White kurta', 'Everyday Use Case'),
          frame('world-track', 'Running tights', 'Everyday Use Case'),
          frame('place-kerala', 'Checked mundu', 'Kerala'),
          frame('place-tamil-nadu', 'Silk saree', 'Tamil Nadu'),
          frame('place-madhya-pradesh', 'Short dhoti', 'Madhya Pradesh'),
          frame('place-uttar-pradesh', 'Festival dhoti', 'Uttar Pradesh'),
          frame('place-himachal-pradesh', 'Snow gaiters', 'Himachal Pradesh'),
        ],
      },
    ],
  },
  {
    id: 'locations',
    n: '06',
    title: 'Locations',
    note: '9 grounds · 11 everyday worlds · 12 places',
    groups: [
      {
        label: 'Grounds',
        count: '09',
        frames: [
          frame('ground-mud', 'Mud'),
          frame('ground-stones', 'River stones'),
          frame('ground-shallows', 'Shallows'),
          frame('ground-mirror', 'Still water'),
          frame('ground-sand', 'Desert sand'),
          frame('ground-gravel', 'Gravel'),
          frame('ground-grass', 'Grass'),
          frame('ground-tile', 'Tile'),
          frame('ground-wetstone', 'Wet stone'),
        ],
      },
      {
        label: 'Everyday worlds',
        count: '11',
        frames: [
          frame('world-dust', 'Dust trail'),
          frame('world-boardroom', 'Boardroom'),
          frame('world-track', 'Running track'),
          frame('world-market', 'Night market'),
          frame('world-mountain', 'Mountain'),
          frame('world-plain', 'Open plain'),
          frame('world-park', 'Park road'),
          frame('world-metro', 'Metro platform'),
          frame('world-warehouse', 'Warehouse'),
          frame('world-puddle', 'Puddle'),
          frame('world-canyon', 'Canyon'),
        ],
      },
      {
        label: 'Places',
        count: '12',
        frames: [
          frame('place-kerala', 'Kerala'),
          frame('place-tamil-nadu', 'Tamil Nadu'),
          frame('place-madhya-pradesh', 'Madhya Pradesh'),
          frame('place-uttar-pradesh', 'Uttar Pradesh'),
          frame('place-himachal-pradesh', 'Himachal Pradesh'),
          frame('place-west-bengal', 'West Bengal'),
          frame('place-meghalaya', 'Meghalaya'),
          frame('place-haryana', 'Haryana'),
          frame('place-rajasthan', 'Rajasthan'),
          frame('place-gujarat', 'Gujarat'),
          frame('place-punjab', 'Punjab'),
          frame('place-mumbai', 'Mumbai'),
        ],
      },
    ],
  },
  {
    id: 'light',
    n: '07',
    title: 'Light & Colour',
    note: '4 lighting set-ups · 4 palettes',
    // Swatches are sampled from the frame shown beside them.
    palettes: [
      {
        film: 'The Product',
        light: 'Low studio sun, warm backdrop',
        src: still('ground-mirror'),
        colours: ['#080908', '#463223', '#72563c', '#8b6f50', '#a48962'],
      },
      {
        film: 'Product Features',
        light: 'Overhead tubes, cold haze',
        src: still('leap'),
        colours: ['#030b0e', '#233034', '#434f51', '#677578', '#a1acae'],
      },
      {
        film: 'Everyday Use Case',
        light: 'Natural light, place by place',
        src: still('world-dust'),
        colours: ['#150e09', '#42281b', '#714a30', '#b29d86', '#d7d8ce'],
      },
      {
        film: 'Indian Culture',
        light: 'Sunrise to dusk, sun in frame',
        src: still('place-rajasthan'),
        colours: ['#291e16', '#624028', '#865b39', '#a1866e', '#dddbd6'],
      },
    ],
  },
  {
    id: 'supers',
    n: '08',
    title: 'Supers & Sound',
    note: '3 supers · 1 tagline · music-led',
    text: 'Music carries the cut, and one line closes the film.',
    groups: [
      {
        frames: [
          frame('card-product', 'For every ground. One shoe.', 'The Product'),
          frame('card-features', 'Every move. Zero compromise.', 'Product Features'),
          frame('card-usecase', 'Tough. Flexible. Washable. Yours.', 'Everyday Use Case'),
        ],
      },
    ],
  },
  {
    id: 'delivery',
    n: '09',
    title: 'Generation & Delivery',
    note: 'Scene generation · post · 4 films',
    facts: [
      { label: 'Scene generation', text: 'Every shot generated from the locked shoe, grounds and lighting.' },
      { label: 'Post-production', text: 'Edit, music and supers, finished as one series.' },
      { label: 'Delivery', text: '4 films, 16:9, 24 fps. 01:05 in total.' },
    ],
  },
]

export const NEEMAN_CASE: CaseContent = {
  clientNote: NEEMAN_CLIENT_NOTE,
  filmLines: NEEMAN_FILM_LINES,
  runtime: '01:05',
  stats: NEEMAN_STATS,
  table: { label: 'Supers', count: '3 + logo end card', rows: NEEMAN_SUPERS },
  processIntro:
    'One shoe had to look identical in more than sixty shots across thirty-plus grounds. Every stage below was locked before generation.',
  chapters: NEEMAN_CHAPTERS,
}
