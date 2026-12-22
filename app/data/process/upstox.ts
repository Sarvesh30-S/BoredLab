import type { CaseContent, CaseFrame } from './case-study'

/**
 * Upstox case study content. Copy follows the approved canvas, US Stocks film
 * only; every frame is cut from the delivered film (public/media/work/upstox/frames).
 */
const still = (n: number) => `/media/work/upstox/frames/us-${String(n).padStart(2, '0')}.jpg`
const frame = (n: number, label: string, note?: string, details?: string[]): CaseFrame => ({
  src: still(n),
  label,
  note,
  details,
})

/** [timecode, shot] in film order; the index is the frame number. */
const SHOTS: [string, string][] = [
  ['00:00', 'Mumbai morning: a heritage junction in gridlock.'],
  ['00:01', 'The runner jogs past a row of kaali-peeli taxis.'],
  ['00:03', 'Close on the runner in his Nike tee.'],
  ['00:04', 'He pulls up, hand on his chest.'],
  ['00:05', 'Three friends film a selfie video on an iPhone.'],
  ['00:06', 'The phone over a taxi bonnet.'],
  ['00:07', 'Recording: “Let’s take a video.”'],
  ['00:08', 'A Tesla badge in the traffic.'],
  ['00:09', 'Rear-view mirror: a passenger in headphones.'],
  ['00:10', 'Back seat, tablet on his lap.'],
  ['00:11', 'Netflix opens on the tablet.'],
  ['00:12', 'Inside the Tesla, the show playing.'],
  ['00:15', 'A taxi cabin; the driver’s phone on the dash.'],
  ['00:16', 'Navigation: “Turn left onto service road.”'],
  ['00:18', 'Stuck in a cab, a passenger in sunglasses.'],
  ['00:20', 'He cracks open a Coca-Cola.'],
  ['00:22', 'A delivery rider threads the traffic.'],
  ['00:23', 'The Amazon helmet.'],
  ['00:25', 'US brand logos rise over the junction.'],
  ['00:27', 'Aerial: the logos stream into coloured trails.'],
  ['00:29', 'The trails land in his phone: the Upstox app.'],
  ['00:31', 'He smiles at the screen.'],
  ['00:33', 'Super: Because you used to buy from all these companies…'],
  ['00:35', '…now you can buy into them.'],
  ['00:38', 'Dalal Street. Wall Street. In the same place.'],
  ['00:40', 'End card: US Stocks now live on Upstox.'],
]

export const UPSTOX_CASE: CaseContent = {
  clientNote: 'US Stocks',
  filmLines: ['Own the brands on your street'],
  runtime: '00:41',
  stats: [
    { value: '01', label: 'Film delivered', note: 'US Stocks launch' },
    { value: '00:41', label: 'Total runtime', note: '16:9' },
    { value: '26', label: 'Storyboard frames', note: 'one per shot' },
    { value: '70', label: 'Frames on the review board', note: 'two rounds' },
    { value: '11', label: 'Review notes', note: 'written on the board' },
    { value: '06', label: 'Brands in the street', note: 'each one written into a shot' },
  ],
  table: {
    label: 'Process files',
    count: '02',
    rows: [
      { title: 'US Stocks review board', sub: '70 frames · 11 notes', kind: 'Board' },
      { title: 'US Stocks beat script', sub: '11 beats · supers', kind: 'Script' },
    ],
  },
  processIntro:
    'The idea, the script and every frame were agreed before generation. The film went through a 70-frame review board, shot by shot.',
  chapters: [
    {
      id: 'brief',
      n: '01',
      title: 'Brief',
      note: 'The product, the ask, the challenge',
      facts: [
        { label: 'The product', text: 'US Stocks on Upstox: Indian investors can now buy shares in US companies.' },
        { label: 'The ask', text: 'Communicate US stock investing through a memorable, concept-driven film.' },
        {
          label: 'The challenge',
          text: 'Investing films default to charts, tickers and talking heads. This one had to make a financial idea feel visual, local and easy to remember.',
        },
        { label: 'Deliverable', text: '1 campaign film, 16:9.' },
      ],
    },
    {
      id: 'concept',
      n: '02',
      title: 'Concept & Script',
      note: '1 idea · 11 beats',
      text: 'You already buy from them. Now buy into them.',
      facts: [
        {
          label: 'Overview',
          text: 'A Mumbai morning, told through the global brands already in it: the runner’s Nike tee, an iPhone selfie, Netflix in a Tesla, a Coca-Cola, an Amazon rider.',
        },
        {
          label: 'The idea',
          text: 'Your street is already a portfolio of US companies. One cut turns the brands into a stream of logos that pours into the Upstox app.',
        },
        {
          label: 'Why it lands',
          text: 'It needs no market knowledge: everyone recognises these brands, so the step from customer to shareholder feels small and obvious.',
        },
      ],
      beats: {
        label: 'Beat script',
        rows: [
          { time: '00:00–00:05', title: 'Mumbai morning', text: 'A runner in a Nike tee jogs past kaali-peeli taxis at a gridlocked heritage junction.', tag: 'Brand: Nike' },
          { time: '00:05–00:08', title: 'The selfie', text: 'Three friends film a video on an iPhone. “Let’s take a video.”', tag: 'Brand: Apple' },
          { time: '00:08–00:14', title: 'The back seat', text: 'A Tesla in the traffic; inside, a passenger in headphones watches Netflix on a tablet.', tag: 'Brands: Tesla, Netflix' },
          { time: '00:15–00:18', title: 'The taxi', text: 'A kaali-peeli driver follows the map on his dashboard phone. “Turn left onto service road.”', tag: 'Everyday tech' },
          { time: '00:18–00:22', title: 'The cola', text: 'A passenger in sunglasses cracks open a Coca-Cola.', tag: 'Brand: Coca-Cola' },
          { time: '00:22–00:25', title: 'The rider', text: 'A delivery rider in an Amazon helmet weaves through the cars.', tag: 'Brand: Amazon' },
          { time: '00:25–00:29', title: 'The turn', text: 'US brand logos rise over the junction and stream into coloured trails.', tag: 'VFX: logo burst' },
          { time: '00:29–00:32', title: 'The app', text: 'The trails land in the runner’s phone, on the Upstox app. He smiles.', tag: 'Product: Upstox' },
          { time: '00:32–00:36', title: 'The line', text: 'Super: Because you used to buy from all these companies, now you can buy into them.', tag: 'Purple globe, app tiles' },
          { time: '00:36–00:39', title: 'Two streets', text: 'A signpost: Dalal Street. Wall Street. In the same place.', tag: 'Super' },
          { time: '00:39–00:41', title: 'Launch', text: 'US Stocks now live on Upstox.', tag: 'End card' },
        ],
      },
    },
    {
      id: 'storyboard',
      n: '03',
      title: 'Storyboard',
      note: '1 film · 26 frames',
      text: 'Six brands on one street, cut fast, then one VFX turn into the app and three supers.',
      groups: [
        {
          label: 'US Stocks: Main Film',
          count: '00:41',
          frames: SHOTS.map(([time, shot], i) => frame(i + 1, `${String(i + 1).padStart(2, '0')} · ${time}`, shot)),
        },
      ],
    },
    {
      id: 'cast',
      n: '04',
      title: 'Cast & Wardrobe',
      note: '6 roles, every costume',
      text: 'Cast like a real street, with a brand or a screen in every hand.',
      groups: [
        {
          frames: [
            frame(3, 'The Runner', 'Carries the film: jogs through the morning, then discovers the app.', ['Black Nike training tee', 'Black running shorts', 'White trainers, smartwatch']),
            frame(5, 'The Selfie Friends', 'Three friends filming a video on an iPhone.', ['Black and maroon gym tops', 'Sunglasses, loose hair', 'White iPhone']),
            frame(10, 'The Back-seat Viewer', 'Stuck in traffic, watching Netflix.', ['White shirt, dark tie', 'Over-ear headphones', 'Tablet on his lap']),
            frame(13, 'The Taxi Driver', 'A kaali-peeli driver following the map on his phone.', ['Light work shirt', 'Phone on a dash mount', 'Classic black-and-yellow cab']),
            frame(15, 'The Cola Passenger', 'Opens a Coca-Cola in the cab.', ['Navy short-sleeve shirt', 'Black sunglasses, thin chain', 'Red Coca-Cola can']),
            frame(18, 'The Delivery Rider', 'Weaves through the traffic.', ['Black helmet with Amazon logo', 'Dark riding jacket', 'Scooter']),
          ],
        },
      ],
    },
    {
      id: 'worlds',
      n: '05',
      title: 'Worlds',
      note: '7 locations · 1 palette',
      text: 'Warm, crowded Mumbai realism that lands on Upstox purple.',
      groups: [
        {
          label: 'Mumbai at golden hour',
          count: '07',
          frames: [
            frame(1, 'Heritage junction in gridlock'),
            frame(2, 'The footpath and taxi rank'),
            frame(12, 'Tesla interior'),
            frame(13, 'Kaali-peeli taxi cabin'),
            frame(20, 'The junction from above'),
            frame(25, 'Dalal Street × Wall Street signpost'),
            frame(23, 'The purple globe: brand world'),
          ],
        },
      ],
      palettes: [
        {
          film: 'Golden-hour Mumbai',
          light: 'Warm stone, black-and-yellow taxis and dusty sun. Upstox purple arrives only with the app.',
          src: still(1),
          colours: ['#101012', '#342c2a', '#5d4f44', '#817265', '#ab9d8b', '#e1ded5', '#561d86'],
        },
      ],
    },
    {
      id: 'brands',
      n: '06',
      title: 'Brand Placement',
      note: '6 brands in the street · 1 logo burst',
      text: 'The idea depends on real, recognisable brands, so each one was written into a shot.',
      groups: [
        {
          frames: [
            frame(3, 'Nike', 'The runner’s tee'),
            frame(5, 'Apple', 'The selfie iPhone'),
            frame(8, 'Tesla', 'The car in traffic'),
            frame(11, 'Netflix', 'On the back-seat tablet'),
            frame(16, 'Coca-Cola', 'In the cab'),
            frame(18, 'Amazon', 'The rider’s helmet'),
          ],
        },
      ],
      facts: [
        {
          label: 'The logo burst',
          text: 'At 00:25 the street turns into a market: brand logos rise over the junction and stream as coloured trails into one phone.',
        },
        {
          label: 'The brand world',
          text: 'The supers sit on a purple globe ringed with app-style tiles: the companies you can now buy into.',
        },
      ],
    },
    {
      id: 'review',
      n: '07',
      title: 'The Review Board',
      note: '70 frames · 2 rounds · 11 notes',
      text: 'Every beat was explored as stills on one board, and fixed before motion.',
      notes: {
        label: 'The notes',
        rows: [
          { quote: 'Make it a bit more jumbled: traffic busy and unorganised', where: 'Opening junction · frame 01' },
          { quote: 'Lower the footfall; leave one part of the circle empty', where: 'Opening junction' },
          { quote: 'Move the guy a bit further ahead', where: 'The runner · frames 02–04' },
          { quote: 'Change it to a kaali-peeli taxi', where: 'Taxi cabin · frame 13' },
          { quote: 'Swap Uber Eats for Amazon', where: 'Delivery rider · frames 17–18' },
          { quote: 'OTS shot of the phone in the taxi: only the map open, he taps to start navigation', where: 'Navigation · frame 14' },
          { quote: 'Coke can in the taxi passenger’s hand', where: 'The cola · frames 15–16' },
          { quote: 'Netflix with the younger guy in headphones', where: 'Back seat · frames 09–12' },
          { quote: 'Reduce the traffic a little at this angle, with logos and billboards', where: 'Logo burst · frame 19' },
          { quote: 'Remove the scooty from the footpath; all traffic in one direction', where: 'Footpath · frame 02' },
          { quote: 'He looks at his phone, smiling and tapping', where: 'The app · frames 21–22' },
        ],
      },
    },
    {
      id: 'finishing',
      n: '08',
      title: 'Motion & Finishing',
      note: 'Motion type · end card',
      text: 'Finished with motion type and an end card in Upstox purple.',
      groups: [
        {
          frames: [
            frame(23, 'Supers', 'Kinetic type on the purple globe, with app-style brand tiles.'),
            frame(25, 'Street signs', 'Dalal Street. Wall Street. In the same place.'),
            frame(26, 'Launch card', 'US Stocks now live on Upstox, with the app screen.'),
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
          text: 'The approved board frames, cast and worlds became the references for every generated shot; brand logos were placed into the street.',
        },
        { label: 'Post-production', text: 'Edit, grade, the logo-burst VFX, motion type, sound design and the end card.' },
        { label: 'Review & delivery', text: 'Final review, agreed revisions, and delivery of one 16:9 film, 00:41.' },
      ],
    },
  ],
}
