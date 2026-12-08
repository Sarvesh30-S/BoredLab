import type { ProjectProcess } from './types'

/**
 * Eclipse Solaire "Two Pop Changes Everything": pre-production approval sheets
 * (concept & script, storyboard, casting, wardrobe, locations, props, vertical concept 02),
 * rebuilt as case-study content. Images extracted from the approval PDFs.
 */
const B = '/media/work/eclipse-solaire/process/'
const img = (file: string) => `${B}${file}`

export const ECLIPSE_SOLAIRE_PROCESS: ProjectProcess = {
  intro:
    'Every frame of the film was designed, cast, dressed and approved before a single shot was generated. These are the approval sheets behind it.',
  chapters: [
    { id: 'concept', label: 'Concept & Script' },
    { id: 'storyboard', label: 'Storyboard' },
    { id: 'casting', label: 'Casting' },
    { id: 'wardrobe', label: 'Wardrobe' },
    { id: 'locations', label: 'Locations' },
    { id: 'props', label: 'Props' },
    { id: 'vertical', label: 'Vertical Concept' },
  ],

  concept: {
    title: 'Two Pop Changes Everything',
    line: 'Two dots of colour, and the whole world blushes.',
    overview:
      'A girl in a soft, colourless world finds the one thing in it that has colour: the Matte Effect tube. Two pops on her cheeks, and the pink doesn’t stop at her skin.',
    idea:
      'Colour is the storytelling device. The film opens near-monochrome, and every touch of product releases blush pink into the world: the first cheek tints half the room, the second completes it, and once she steps outside a wall, a car and a flower stand turn pink in her wake.',
    why:
      'Most sunscreen films argue protection; most tinted-skincare films stop at a before-and-after of the face. This one makes the benefit bigger than the skin: the flush becomes a mood that spreads and gets passed on, so Blush Pop reads as something you feel, not a step you apply.',
    rules: [
      { term: 'Start state', text: 'Soft whites, pale greys, washed-out tones. Bright, never dark.', swatch: 'grey', scenes: ['01', '02'] },
      { term: 'One exception', text: 'The Matte Effect tube is in true colour from the first frame.', swatch: 'dot', scenes: ['01', '02'] },
      { term: 'Bloom', text: 'Colour spreads outward from her: first cheek, then second, then in her wake outdoors.', swatch: 'half', scenes: ['03', '04', '06', '07'] },
      { term: 'End state', text: 'Blush pink on walls, objects and light. Premium and soft, never cartoonish.', swatch: 'pink', scenes: ['05', '07', '09'] },
      { term: 'Passing it on', text: 'The second girl stays monochrome until she touches the tube.', swatch: 'pass', scenes: ['08'] },
    ],
    format: 'Horizontal AI film · approx. 30 sec',
  },

  storyboard: [
    {
      n: '01',
      title: 'The Monochrome Vanity World',
      tc: '00:00 – 00:03',
      colour: 'Near-monochrome: soft whites and pale greys. The tube is the only thing in colour.',
      frames: [
        { id: '1A', src: img('sb-01a.jpg'), text: 'A young girl at her dressing table. Soft, dreamy, beautifully styled, but the world is near-monochrome. One object sits in its true colour: the Matte Effect tube.' },
        { id: '1B', src: img('sb-01b.jpg'), text: 'She notices it, reaches for it, and picks it up with curiosity.' },
      ],
    },
    {
      n: '02',
      title: 'The Product as the Hero',
      tc: '00:03 – 00:06',
      colour: 'Still monochrome. The tube and the two pops are the only pink.',
      frames: [
        { id: '2A', src: img('sb-02a.jpg'), text: 'She turns the tube in her hand and holds it up to the mirror. It catches the light, as if it holds the colour the world is missing.' },
        { id: '2B', src: img('sb-02b.jpg'), text: 'Closer. Two pops onto her fingertip: a concentrated, new-gen application ritual.' },
      ],
    },
    {
      n: '03',
      title: 'First Cheek, First Bloom',
      tc: '00:06 – 00:10',
      colour: 'The half of the room beside the first cheek blooms blush pink. The other half stays grey.',
      frames: [
        { id: '3A', src: img('sb-03a.jpg'), text: 'She dots the product onto one cheek. The instant it touches her skin, the transformation begins.' },
        { id: '3B', src: img('sb-03b.jpg'), text: 'The side of the room closest to that cheek turns blush pink: the mirror frame, a flower, a cushion, the light itself.' },
      ],
    },
    {
      n: '04',
      title: 'Second Cheek, Full Shift',
      tc: '00:10 – 00:13',
      colour: 'The remaining half follows. The whole room is pink.',
      frames: [
        { id: '4A', src: img('sb-04a.jpg'), text: 'Encouraged, she applies the product to the other cheek.' },
        { id: '4B', src: img('sb-04b.jpg'), text: 'The other side of the world responds. Both halves bloom into the brand’s dreamlike pink world.' },
      ],
    },
    {
      n: '05',
      title: 'Blend and Reveal',
      tc: '00:13 – 00:17',
      colour: 'A soft pink flush settled into both cheeks. Skin even and matte, no shine.',
      frames: [
        { id: '5A', src: img('sb-05a.jpg'), text: 'She blends. In close-up the formula spreads softly and a flushed-pink tone settles into the cheek.' },
        { id: '5B', src: img('sb-05b.jpg'), text: 'She looks into the mirror, then back at herself, enjoying the reveal in natural light.' },
      ],
    },
    {
      n: '06',
      title: 'Stepping Out',
      tc: '00:17 – 00:19',
      colour: 'The pink room is behind her. The world outside is still pale and desaturated.',
      frames: [
        { id: '6A', src: img('sb-06a.jpg'), text: 'Fully ready, she rises from the vanity and walks out of the room.' },
        { id: '6B', src: img('sb-06b.jpg'), text: 'A seamless cut takes us outdoors, into a street that still begins clean, pale and desaturated.' },
      ],
    },
    {
      n: '07',
      title: 'The Pink Trail',
      tc: '00:19 – 00:23',
      colour: 'Pink arrives in her wake, never ahead of her: wall, car, steps, sky.',
      frames: [
        { id: '7A', src: img('sb-07a.jpg'), text: 'She walks past a plain white wall and it turns blush pink in her wake.' },
        { id: '7B', src: img('sb-07b.jpg'), text: 'She passes a parked car and a subtle pink tint washes over its body.' },
        { id: '7C', src: img('sb-07c.jpg'), text: 'Down a broad flight of painted steps: colour fills each riser behind her, from the top step down.' },
        { id: '7D', src: img('sb-07d.jpg'), text: 'She lifts her camera to photograph the cat mural. The wall and mural have turned pink around her.' },
        { id: '7E', src: img('sb-07e.jpg'), text: 'At the sea-front she photographs the sea link. The sky flushes pink from the horizon up.' },
      ],
    },
    {
      n: '08',
      title: 'The Café Moment',
      tc: '00:23 – 00:28',
      colour: 'Her side of the café is fully pink. The second girl’s world is still grey, until she touches the tube.',
      frames: [
        { id: '8A', src: img('sb-08a.jpg'), text: 'She arrives at a café fully alive in the brand world: soft pink cup, airy daylight.' },
        { id: '8B', src: img('sb-08b.jpg'), text: 'She notices another girl nearby, still in the muted monochrome world she started in.' },
        { id: '8C', src: img('sb-08c.jpg'), text: 'She smiles knowingly and slides the Matte Effect tube toward her.' },
        { id: '8D', src: img('sb-08d.jpg'), text: 'The second girl takes it. As she touches the product, the first hint of pink returns to her world too.' },
      ],
    },
    {
      n: '09',
      title: 'Final Product Closure',
      tc: '00:28 – 00:30',
      colour: 'A full flushed-pink world with a soft, premium, matte finish.',
      frames: [
        { id: '9', src: img('sb-09.jpg'), text: 'Clean end frame: the Matte Effect pack shot. Super: Blush Pop. Matte finish. New-gen sunscreen.' },
      ],
    },
  ],

  casting: {
    note: 'Five studio-shot character options, each built as a full turnaround (front, ¾, profiles, back, hero and seated) plus face angles and skin, lip and hair texture close-ups, so the face holds from every camera position.',
    selected: '02',
    options: [
      { n: '01', src: img('cast-01.jpg'), title: 'Glossy waves, white tank and jeans', traits: 'Long glossy black waves · pearl studs · soft, confident smile' },
      { n: '02', src: img('cast-02.jpg'), title: 'Soft waves, black turtleneck', traits: 'Shoulder-length dark brown waves · no jewellery · calm half-smile' },
      { n: '03', src: img('cast-03.jpg'), title: 'Long waves, pink knit', traits: 'Warm brown waves, side part · dusty pink knit · warm smile' },
      { n: '04', src: img('cast-04.jpg'), title: 'Half-up hair, striped tank', traits: 'Long straight brown hair, half back · relaxed smile' },
      { n: '05', src: img('cast-05.jpg'), title: 'Soft waves, black lace midi', traits: 'Dark brown waves, side part · cream smartwatch · thoughtful' },
    ],
    sheets: [
      { src: img('char02-face-sheet.jpg'), caption: 'CHARACTER 02 / FACE CLOSE-UP SHEET' },
      { src: img('char02-body-sheet.jpg'), caption: 'CHARACTER 02 / FULL-BODY SHEET' },
    ],
  },

  wardrobe: {
    note: 'Thirteen looks were developed on Character 02; four went to final, each approved front, back and portrait.',
    looks: [
      { n: '04', name: 'Tweed Mini Dress', mood: 'Polished', line: 'Ladylike and put-together.', src: img('look-04.jpg'), pieces: ['Pink tweed short-sleeve mini dress', 'Cream braided trim at neck, placket and pockets', 'Pearl buttons, softly puffed shoulders', 'Cream bow pumps, low block heel'] },
      { n: '08', name: 'Gingham Tiered Maxi', mood: 'Cottage Romantic', line: 'Sweet, picnic-ready, vintage in spirit.', src: img('look-08.jpg'), pieces: ['Pink gingham tiered maxi pinafore dress', 'White eyelet blouse, puff sleeves, lace collar', 'Beige shoulder bag', 'Cream ballet flats with bow'] },
      { n: '09', name: 'Pearl Button Corset', mood: 'Summer Day', line: 'Fitted on top, flirty below.', src: img('look-09.jpg'), pieces: ['Pink textured corset top, wide straps, pearl buttons', 'White denim pleated mini skirt, pearl button front', 'Cream Mary Jane flats'] },
      { n: '10', name: 'Knit & Lace', mood: 'Winter Sweet', line: 'Cosy texture against delicate lace.', src: img('look-10.jpg'), pieces: ['Pink cropped knit cardigan with pearl buttons', 'White tiered lace mini skirt', 'White top-handle bag', 'White faux-fur cuff boots'] },
    ],
  },

  locations: {
    line: 'Matte Effect does not only change the skin. It changes the world around her.',
    note: 'So every set had to exist twice: a pale, desaturated start state and the blush-pink end state. Drag across each plate to bloom it.',
    master: { hex: '#E7C6CA', label: 'Master blush pink, measured from the frames' },
    swatches: [
      { label: 'LOC 01', hex: '#D4B4BA' },
      { label: 'LOC 02', hex: '#EDC4CB' },
      { label: 'LOC 03', hex: '#F9CCD2' },
      { label: 'LOC 04', hex: '#EBC4CB' },
      { label: 'LOC 05', hex: '#EACCD4' },
      { label: 'LOC 06', hex: '#E3CACD' },
      { label: 'CAR', hex: '#D4ABB3' },
      { label: 'DIGICAM', hex: '#BB7D93' },
    ],
    items: [
      {
        n: '01', type: 'Interior', name: 'Vanity Bedroom', scenes: 'Scenes 1–5', hex: '#D4B4BA',
        bloom: img('loc-01-bloom.jpg'), mono: img('loc-01-mono.jpg'),
        about: 'Her bedroom, where the whole idea is set up: a vanity with an arched mirror, ruffled bedding, a hutch cabinet and warm side light through a shuttered window.',
        arrival: ['Scene 1: the whole room in pale grey; only the tube is in colour.', 'Scene 3: colour spreads across the half of the room nearest the first cheek.', 'Scene 4: the other half follows and the room is no longer divided.'],
        direction: 'The mirror reflection must match the room state in every shot.',
      },
      {
        n: '02', type: 'Exterior', name: 'Painted Steps', scenes: 'Scenes 6–7', hex: '#EDC4CB',
        bloom: img('loc-02-bloom.jpg'), mono: img('loc-02-mono.jpg'),
        about: 'A wide public stairway with painted risers and a whitewashed stone wall under tree shade: a natural way to show colour travelling with each step.',
        arrival: ['Start: steps and wall pale grey-white, as if the pattern has not been painted yet.', 'Colour fills each riser behind her, top to bottom.', 'The wall and landing pick up pink last, as she leaves frame.'],
        direction: 'Canopy and sky stay natural in both states; dappled shadows stay consistent between them.',
      },
      {
        n: '03', type: 'Exterior', name: 'Mural Wall', scenes: 'Scene 7', hex: '#F9CCD2',
        bloom: img('loc-03-bloom.jpg'), mono: img('loc-03-mono.jpg'),
        about: 'A low tiled-roof house with a long plaster wall: the script’s plain white wall that turns blush pink in her wake. The cat mural is the reward.',
        arrival: ['Start: bare white wall, no mural, pale grey road.', 'She walks left to right in profile; pink washes across the plaster just behind her.', 'As the wash settles, the cat mural and its stars paint themselves in.'],
        direction: 'Keep wood, roof and sky in natural colour so the pink stays premium.',
      },
      {
        n: '04', type: 'Exterior', name: 'Market Corner', scenes: 'Scene 7', hex: '#EBC4CB',
        bloom: img('loc-04-bloom.jpg'), mono: img('loc-04-mono.jpg'),
        about: 'A corner boutique in a heritage shopping lane with a first-floor mural and a circular paved forecourt: the mark for the parked-car beat.',
        arrival: ['Start: white building, grey paving, white car on the circle.', 'She passes the car and a soft pink tint runs over its body, bonnet to boot.', 'The mural and paving follow a beat later.'],
        direction: 'Potted plants and terracotta stay in natural colour.',
      },
      {
        n: '05', type: 'Exterior', name: 'Sea-front Promenade', scenes: 'Scene 7', hex: '#EACCD4',
        bloom: img('loc-05-bloom.jpg'), mono: img('loc-05-mono.jpg'),
        about: 'A promenade bench facing the sea link and the Mumbai skyline: one wide breath in which even the sky has turned pink.',
        arrival: ['Start: pale grey sky and silver water.', 'She pauses at the railing and the sky flushes from the horizon up.', 'Bench and paving stay neutral so the sky does the work.'],
        direction: 'The only location where the sky itself carries the colour.',
      },
      {
        n: '06', type: 'Exterior', name: 'Pink Café', scenes: 'Scene 8 · End frame', hex: '#E3CACD',
        bloom: img('loc-06-bloom.jpg'), mono: img('loc-06-mono.jpg'),
        about: 'The closing set: a courtyard café fully alive in the brand world. Pink brick, hot-pink french windows, hanging planters and a pink bicycle on the wall.',
        arrival: ['She arrives into a café that is already fully pink.', 'The second girl’s table, chair, cup and clothes are still monochrome.', 'The tube slides across; as she touches it, the first pink appears on her side.'],
        direction: 'Bright, airy daylight with no hard shadows: flattering for skin.',
      },
    ],
  },

  props: [
    {
      n: '01', name: 'The Parked Car', where: 'Scene 7 · LOC 04', compare: { mono: img('prop-car-white.jpg'), bloom: img('prop-car-pink.jpg') },
      text: 'A classic Indian sedan, built as six-view turnarounds in both colourways so the model holds from any angle. Chrome, glass, tyres and indicators stay unchanged; only the body paint shifts, as a soft sweep rather than a cut.',
    },
    {
      n: '02', name: 'Pink Digicam', where: 'Scenes 1, 5, 7, 8', src: img('prop-digicam.jpg'),
      text: 'A compact point-and-shoot in metallic rose, as a four-view turnaround. Grey on the vanity at first, it turns rose with the first cheek, then follows her into the day. Its rose never competes with the tube.',
    },
  ],

  vertical: {
    title: 'From Vanity to Daylight',
    tag: 'Concept 02 · 9:16',
    note: 'For the vertical concept the lead stays constant across every look: long straight medium-brown hair pulled half back, grey-blue eyes, soft natural makeup with a pink lip and matte skin. Seven wardrobe options, one recommended.',
    recommended: '02',
    looks: [
      { n: '01', name: 'Pink Waistcoat Set', src: img('v-look-01.jpg') },
      { n: '02', name: 'Peplum & Denim', src: img('v-look-02.jpg') },
      { n: '03', name: 'The Blush Midi', src: img('v-look-03.jpg') },
      { n: '04', name: 'Tweed Mini Dress', src: img('v-look-04.jpg') },
      { n: '05', name: 'Gingham Tiered Maxi', src: img('v-look-05.jpg') },
      { n: '06', name: 'Pearl Button Corset', src: img('v-look-06.jpg') },
      { n: '07', name: 'Knit & Lace', src: img('v-look-07.jpg') },
    ],
    recommendedNote: 'Fresh, easy and true to the brand’s pink, while the denim keeps it grounded and everyday.',
    sheets: [
      { src: img('v-look-02-body-sheet.jpg'), caption: 'LOOK 02 / FULL-BODY SHEET / RECOMMENDED' },
      { src: img('v-look-02-face-sheet.jpg'), caption: 'LOOK 02 / FACE CLOSE-UP SHEET / RECOMMENDED' },
    ],
  },
}
