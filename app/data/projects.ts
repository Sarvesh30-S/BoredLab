export interface ProjectCredit {
  role: string
  name: string
}

export interface ProjectModuleFrame {
  slotId: string
  caption: string
}

export interface ProjectCaseStudy {
  slug: string
  id: string
  title: string
  client: string
  tagline: string
  category: string
  year: string
  duration: string
  slateMetaLeft: string
  slateMetaCenter: string
  videoSlotId: string
  intro: string
  overview: string
  assignment: string
  created: string
  approach: string
  frames: ProjectModuleFrame[]
  credits: ProjectCredit[]
  nextSlug: string
}

export const PROJECTS: ProjectCaseStudy[] = [
  {
    slug: 'neeman',
    id: '01',
    title: 'Neeman',
    client: 'Neeman’s',
    tagline: 'Product-Focused Creative Films',
    category: 'AI PRODUCT & CGI-STYLE FILMS',
    year: '2026',
    duration: '00:16',
    slateMetaLeft: 'TBL / NEEMAN.MP4',
    slateMetaCenter: '24FPS / AI FILM / 16:9',
    videoSlotId: 'VID-FEATURED-01',
    intro:
      'Product-focused creative film showcasing footwear comfort, terrain adaptability, and tactile material storytelling through AI-directed cinematography.',
    overview:
      'Built around the brief without physical location constraints—moving seamlessly from studio product close-ups to rain-soaked night streets and rugged terrain.',
    assignment: 'Highlight product versatility and everyday performance across multiple environments.',
    created: 'A 16:9 product-led commercial film directed with intent and AI production craft.',
    approach:
      'Concept development, visual direction, terrain & lighting design, storyboard, scene generation, and post-production.',
    frames: [
      { slotId: 'IMG-CASE-NEEMAN-01', caption: '01 TBL/NEEMAN/STORYBOARD.JPG' },
      { slotId: 'IMG-CASE-NEEMAN-02', caption: '02 TBL/NEEMAN/TEXTURE_STUDY.JPG' },
      { slotId: 'IMG-CASE-NEEMAN-03', caption: '03 TBL/NEEMAN/NIGHT_TERRAIN.JPG' },
      { slotId: 'IMG-CASE-NEEMAN-04', caption: '04 TBL/NEEMAN/FINAL_FRAME.JPG' },
    ],
    credits: [
      { role: 'Production Studio', name: 'Boredlabs | AI Film Studio' },
      { role: 'Client', name: 'Neeman’s' },
      { role: 'Direction & Concept', name: 'The Bored Lab' },
      { role: 'AI Production & Post', name: 'The Bored Lab' },
      { role: 'Format', name: '16:9 Brand Commercial' },
    ],
    nextSlug: 'eclipse-solaire',
  },
  {
    slug: 'eclipse-solaire',
    id: '02',
    title: 'Eclipse Solaire',
    client: 'Eclipse Solaire',
    tagline: '“Two Pop Changes Everything” · Brand Film — 16:9',
    category: 'AI AD FILMS',
    year: '2026',
    duration: '00:43',
    slateMetaLeft: 'TBL / ECLIPSE_SOLAIRE.MP4',
    slateMetaCenter: '24FPS / BRAND FILM / 16:9',
    videoSlotId: 'VID-FEATURED-02',
    intro:
      'One horizontal brand film of about 30 seconds and two vertical creative concepts using AI-led production for Beauty & Personal Care.',
    overview:
      'Designed before it was generated: scene-by-scene storyboards fixed the colour shift, paired with six full-bloom locations and front/back/portrait character looks.',
    assignment: 'Develop a brand film and vertical creative concepts for the product.',
    created: '1 Brand Film (16:9) | 2 Vertical Concepts (9:16).',
    approach:
      'Concept, visual direction, character and location design, storyboard, scene generation, and post-production.',
    frames: [
      { slotId: 'IMG-CASE-ECLIPSE-01', caption: '01 TBL/ES/STORYBOARD.JPG' },
      { slotId: 'IMG-CASE-ECLIPSE-02', caption: '02 TBL/ES/CHARACTER_LOOK.JPG' },
      { slotId: 'IMG-CASE-ECLIPSE-03', caption: '03 TBL/ES/LOCATIONS.JPG' },
      { slotId: 'IMG-CASE-ECLIPSE-04', caption: '04 TBL/ES/FINAL_FRAME.JPG' },
    ],
    credits: [
      { role: 'Production Studio', name: 'Boredlabs | AI Film Studio' },
      { role: 'Client', name: 'Eclipse Solaire' },
      { role: 'Direction & Storyboard', name: 'The Bored Lab' },
      { role: 'Character & World Design', name: 'The Bored Lab' },
      { role: 'Deliverables', name: '1 Brand Film + 2 Vertical Concepts' },
    ],
    nextSlug: 'upstox',
  },
  {
    slug: 'upstox',
    id: '03',
    title: 'Upstox',
    client: 'Upstox',
    tagline: 'Concept-Led Product Communication',
    category: 'AI AD FILMS',
    year: '2026',
    duration: '00:30',
    slateMetaLeft: 'TBL / UPSTOX.MP4',
    slateMetaCenter: '24FPS / CONCEPT FILM / 16:9',
    videoSlotId: 'VID-FEATURED-03',
    intro:
      'Concept-led product communication translating market momentum and global investing into tactile, surrealist visual storytelling.',
    overview:
      'Every project begins with the story, audience, and communication objective—combining filmmaking discipline with AI production flexibility.',
    assignment: 'Communicate US stock investing through a memorable, concept-driven film.',
    created: 'A 16:9 concept-led brand film built for digital and campaign rollout.',
    approach:
      'Creative thinking before prompting, concept scripting, visual world design, AI scene generation, and finishing.',
    frames: [
      { slotId: 'IMG-CASE-UPSTOX-01', caption: '01 TBL/UPSTOX/CONCEPT.JPG' },
      { slotId: 'IMG-CASE-UPSTOX-02', caption: '02 TBL/UPSTOX/SET_DESIGN.JPG' },
      { slotId: 'IMG-CASE-UPSTOX-03', caption: '03 TBL/UPSTOX/KEY_FRAMES.JPG' },
      { slotId: 'IMG-CASE-UPSTOX-04', caption: '04 TBL/UPSTOX/FINAL_FRAME.JPG' },
    ],
    credits: [
      { role: 'Production Studio', name: 'Boredlabs | AI Film Studio' },
      { role: 'Client', name: 'Upstox' },
      { role: 'Creative Direction', name: 'The Bored Lab' },
      { role: 'AI Production & Finishing', name: 'The Bored Lab' },
      { role: 'Format', name: '16:9 Concept Film' },
    ],
    nextSlug: 'neeman',
  },
]

export function findProjectBySlug(slug: string): ProjectCaseStudy | undefined {
  return PROJECTS.find((p) => p.slug === slug)
}

export function getProjectBySlug(slug: string): ProjectCaseStudy {
  return findProjectBySlug(slug) ?? PROJECTS[0]!
}
