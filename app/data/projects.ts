import { filmSlotId, findFilm, stillSlotId } from './work-films'

export interface ProjectCredit {
  role: string
  name: string
}

export interface ProjectModuleFrame {
  slotId: string
  caption: string
}

/** Optional case-page modules: 2-up stills, carousel, key-frames slider */
export type CaseModule = 'stillPair' | 'carousel' | 'slider'

export interface ProjectCaseStudy {
  slug: string
  id: string
  /** Short file-name code used in captions, e.g. TBL/ES/... */
  code: string
  title: string
  client: string
  tagline: string
  category: string
  year: string
  duration: string
  slateMetaLeft: string
  slateMetaCenter: string
  /** Main film slot: grid loop, case hero, player, next-project card */
  videoSlotId: string
  /** Every film delivered for this project (file names from WORK_FILMS), main film first */
  films: string[]
  /** Shown in the home "Highlights" stack */
  featured?: boolean
  /** Case-page still modules to leave out for this project */
  hiddenModules?: CaseModule[]
  intro: string
  overview: string
  assignment: string
  created: string
  approach: string
  frames: ProjectModuleFrame[]
  credits: ProjectCredit[]
  nextSlug: string
}

/** Four case-study frames drawn round-robin from the project's films (real stills). */
function framesFor(code: string, files: string[]): ProjectModuleFrame[] {
  return [1, 2, 3, 4].map((n) => {
    const file = files[(n - 1) % files.length]!
    return {
      slotId: stillSlotId(file, n),
      caption: `0${n} TBL/${code}/${file.toUpperCase().replace(/-/g, '_')}_F0${n}.JPG`,
    }
  })
}

const STUDIO = { role: 'Production Studio', name: 'Boredlabs | AI Film Studio' }

type ProjectInput = Omit<ProjectCaseStudy, 'id' | 'videoSlotId' | 'frames' | 'nextSlug' | 'duration'>

const INPUT: ProjectInput[] = [
  {
    slug: 'eclipse-solaire',
    code: 'ES',
    hiddenModules: ['stillPair', 'carousel', 'slider'],
    title: 'Eclipse Solaire',
    client: 'Eclipse Solaire',
    tagline: '“Two Pop Changes Everything” · Brand Film + Vertical Films',
    category: 'AI AD FILMS',
    year: '2026',
    slateMetaLeft: 'TBL / ECLIPSE_SOLAIRE.MP4',
    slateMetaCenter: '24FPS / BRAND FILM / 16:9 + 9:16',
    films: ['eclipse-online-cut', 'eclipse-vertical-01', 'eclipse-vertical-02', 'eclipse-active', 'eclipse-aqua-fusion'],
    featured: true,
    intro:
      'One horizontal brand film and four vertical films using AI-led production for Beauty & Personal Care.',
    overview:
      'Designed before it was generated: scene-by-scene storyboards fixed the colour shift, paired with six full-bloom locations and front/back/portrait character looks.',
    assignment: 'Develop a brand film, vertical creative concepts and product films for the sunscreen range.',
    created: 'One widescreen brand film, two vertical concept films and two vertical product films.',
    approach:
      'Concept, visual direction, character and location design, storyboard, scene generation, and post-production.',
    credits: [
      STUDIO,
      { role: 'Client', name: 'Eclipse Solaire' },
      { role: 'Direction & Storyboard', name: 'The Bored Lab' },
      { role: 'Character & World Design', name: 'The Bored Lab' },
      { role: 'Deliverables', name: '1 Brand Film + 2 Vertical Concepts + 2 Vertical Product Films' },
    ],
  },
  {
    slug: 'neeman',
    code: 'NEEMAN',
    title: 'Neeman’s',
    client: 'Neeman’s',
    tagline: 'A Four-Film Product Series',
    category: 'AI PRODUCT & CGI-STYLE FILMS',
    year: '2026',
    slateMetaLeft: 'TBL / NEEMAN.MP4',
    slateMetaCenter: '24FPS / AI FILM SERIES / 16:9',
    films: ['neeman-product', 'neeman-product-features', 'neeman-product-usecase', 'neeman-indian-culture'],
    featured: true,
    intro:
      'A four-film product series for one everyday shoe, filmed across every kind of ground in India, without a single location shoot.',
    overview:
      'One shoe, four short films, each with one job: show the product, prove the features, place it in daily life, and carry it across India.',
    assignment: 'Highlight product versatility and everyday performance across multiple environments.',
    created: '4 product films (16:9): the product, its features, everyday use and Indian culture.',
    approach:
      'Concept, visual direction, product lock, terrain and lighting design, storyboard, scene generation, and post-production.',
    credits: [
      STUDIO,
      { role: 'Client', name: 'Neeman’s' },
      { role: 'Direction & Concept', name: 'The Bored Lab' },
      { role: 'AI Production & Post', name: 'The Bored Lab' },
      { role: 'Deliverables', name: '4 Product Films (16:9)' },
    ],
  },
  {
    slug: 'upstox',
    code: 'UPSTOX',
    title: 'Upstox',
    client: 'Upstox',
    tagline: 'Concept-Led Product Communication',
    category: 'AI AD FILMS',
    year: '2026',
    slateMetaLeft: 'TBL / UPSTOX.MP4',
    slateMetaCenter: '24FPS / CONCEPT FILM / 16:9',
    films: ['upstox-us-stock'],
    featured: true,
    intro:
      'A concept-led film for Upstox that launches US stock investing from a Mumbai street.',
    overview:
      'A Mumbai morning, told through the global brands already in it: the runner’s Nike tee, an iPhone selfie, Netflix in a Tesla, a Coca-Cola, an Amazon rider.',
    assignment: 'Communicate US stock investing through a memorable, concept-driven film.',
    created: '1 campaign film (16:9): “US Stocks now live”.',
    approach:
      'Concept and script first, then visual world design, a frame-by-frame review board, AI scene generation, and finishing.',
    credits: [
      STUDIO,
      { role: 'Client', name: 'Upstox' },
      { role: 'Creative Direction', name: 'The Bored Lab' },
      { role: 'AI Production & Finishing', name: 'The Bored Lab' },
      { role: 'Deliverables', name: '1 Campaign Film (16:9)' },
    ],
  },
  {
    slug: 'the-funeral',
    code: 'FUNERAL',
    title: 'The Funeral',
    client: 'The Bored Lab Original',
    tagline: 'An Original AI Short Film',
    category: 'AI SHORT FILM',
    year: '2026',
    slateMetaLeft: 'TBL / THE_FUNERAL.MP4',
    slateMetaCenter: '24FPS / SHORT FILM / SCOPE',
    films: ['the-funeral'],
    intro:
      'A cinematic comedy: a full church funeral, held with a completely straight face, for a spreadsheet.',
    overview:
      'Mourners, a bishop, a brass plaque. The film plays as real drama until you read the name on the coffin, and then nobody in it ever laughs.',
    assignment: 'Say goodbye to the spreadsheet every company depends on, using AI-generated performance and cinematography.',
    created: 'A 01:32 widescreen comedy short.',
    approach: 'Script, shot design, character consistency, lighting and grade, scene generation, edit and sound.',
    credits: [
      STUDIO,
      { role: 'Written & Directed', name: 'The Bored Lab' },
      { role: 'AI Production & Post', name: 'The Bored Lab' },
      { role: 'Format', name: 'Widescreen Short Film' },
    ],
  },
  {
    slug: 'pureit',
    code: 'PUREIT',
    title: 'Pureit',
    client: 'Pureit',
    tagline: '10 Stages of Purification',
    category: 'AI PRODUCT & CGI-STYLE FILMS',
    year: '2026',
    slateMetaLeft: 'TBL / PUREIT.MP4',
    slateMetaCenter: '24FPS / PRODUCT FILM / 16:9',
    films: ['pureit-main'],
    intro:
      'A product film that makes the invisible visible: a CGI-style journey of water through every stage of purification.',
    overview:
      'Technical storytelling built as a single transparent cut-away, with each filtration layer given its own material, light and label.',
    assignment: 'Explain a 10-stage purification system clearly and beautifully.',
    created: 'A 16:9 product explainer film for digital and broadcast.',
    approach: 'Technical breakdown, cut-away design, material and lighting look-dev, scene generation, motion graphics.',
    credits: [
      STUDIO,
      { role: 'Client', name: 'Pureit' },
      { role: 'Direction & Design', name: 'The Bored Lab' },
      { role: 'Format', name: '16:9 Product Film' },
    ],
  },
  {
    slug: 'vu-glow',
    code: 'VU',
    title: 'VU Glow',
    client: 'VU Televisions',
    tagline: 'Glow MiniLED',
    category: 'AI AD FILMS',
    year: '2026',
    slateMetaLeft: 'TBL / VU_GLOW.MP4',
    slateMetaCenter: '24FPS / PRODUCT FILM / 16:9',
    films: ['vu-glow-miniled'],
    intro:
      'A launch film for the Glow MiniLED range, using high-energy on-screen worlds to show off brightness, contrast and motion.',
    overview:
      'Cinematic content was generated for the screen itself (racing, cityscapes, colour) and composited into premium living spaces.',
    assignment: 'Showcase picture quality and gaming performance for a new TV range.',
    created: 'A 16:9 product launch film.',
    approach: 'Concept, on-screen content generation, set and lighting design, compositing and finishing.',
    credits: [
      STUDIO,
      { role: 'Client', name: 'VU Televisions' },
      { role: 'Creative & AI Production', name: 'The Bored Lab' },
      { role: 'Format', name: '16:9 Launch Film' },
    ],
  },
  {
    slug: 'gufic',
    code: 'GUFIC',
    title: 'Gufic',
    client: 'Gufic',
    tagline: 'Pharmaceutical Explainer',
    category: 'AI EXPLAINER FILMS',
    year: '2026',
    slateMetaLeft: 'TBL / GUFIC.MP4',
    slateMetaCenter: '24FPS / EXPLAINER / 16:9',
    films: ['gufic-explainer'],
    intro:
      'A long-form explainer that turns clinical information into clear, cinematic product storytelling for a pharmaceutical audience.',
    overview:
      'Lab-grade visuals and clean typography carry the science, keeping a complex message precise and easy to follow over two minutes.',
    assignment: 'Explain a pharmaceutical product and the problem it solves.',
    created: 'A 2:02 16:9 explainer film.',
    approach: 'Script structuring, visual metaphors, lab environment design, scene generation, typography and edit.',
    credits: [
      STUDIO,
      { role: 'Client', name: 'Gufic' },
      { role: 'Script, Design & Production', name: 'The Bored Lab' },
      { role: 'Format', name: '16:9 Explainer' },
    ],
  },
  {
    slug: 'sportzfirst',
    code: 'SPORTZFIRST',
    title: 'SportzFirst',
    client: 'SportzFirst',
    tagline: 'Vertical Social Reels',
    category: 'AI SOCIAL REELS',
    year: '2026',
    slateMetaLeft: 'TBL / SPORTZFIRST.MP4',
    slateMetaCenter: '24FPS / REELS / 9:16',
    films: ['sportzfirst-reel-02', 'sportzfirst-reel-04'],
    intro: 'Fast, atmospheric vertical reels built for the feed, with aerial city-sport worlds cut for maximum stop-scroll.',
    overview: 'Short-form storytelling designed natively for 9:16: bold opening frames, strong motion and a clear hook in seconds.',
    assignment: 'Create thumb-stopping social reels for a sports platform.',
    created: 'Two 9:16 social reels.',
    approach: 'Hook-first concepts, aerial world design, scene generation, rhythm-led edit.',
    credits: [
      STUDIO,
      { role: 'Client', name: 'SportzFirst' },
      { role: 'Creative & AI Production', name: 'The Bored Lab' },
      { role: 'Deliverables', name: '2 Vertical Reels (9:16)' },
    ],
  },
  {
    slug: 'diverter',
    code: 'SALUS',
    title: 'Salus Diverter',
    client: 'Salus',
    tagline: 'Product Reel',
    category: 'AI PRODUCT & CGI-STYLE FILMS',
    year: '2026',
    slateMetaLeft: 'TBL / SALUS_DIVERTER.MP4',
    slateMetaCenter: '24FPS / PRODUCT REEL / 3:4',
    films: ['diverter-reel'],
    intro: 'A tactile product reel for a bathroom diverter: matte finish, marble, light and the satisfying turn of a dial.',
    overview: 'Close, material-led framing in a social-friendly portrait format puts the design detail front and centre.',
    assignment: 'Present a premium bath fitting in a short, social-first product reel.',
    created: 'A 3:4 portrait product reel.',
    approach: 'Product look-dev, material and lighting design, scene generation, edit.',
    credits: [
      STUDIO,
      { role: 'Client', name: 'Salus' },
      { role: 'Creative & AI Production', name: 'The Bored Lab' },
      { role: 'Format', name: '3:4 Product Reel' },
    ],
  },
]

export const PROJECTS: ProjectCaseStudy[] = INPUT.map(({ code, ...p }, idx, all) => ({
  ...p,
  code,
  id: String(idx + 1).padStart(2, '0'),
  duration: findFilm(p.films[0]!)?.duration ?? '',
  videoSlotId: filmSlotId(p.films[0]!),
  frames: framesFor(code, p.films),
  nextSlug: all[(idx + 1) % all.length]!.slug,
}))

export const FEATURED_PROJECTS = PROJECTS.filter((p) => p.featured)

export function findProjectBySlug(slug: string): ProjectCaseStudy | undefined {
  return PROJECTS.find((p) => p.slug === slug)
}

export function getProjectBySlug(slug: string): ProjectCaseStudy {
  return findProjectBySlug(slug) ?? PROJECTS[0]!
}
