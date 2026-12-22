/** Content shape shared by the canvas-style case studies (FilmCaseStudy.vue). */
export interface CaseFrame {
  src: string
  label: string
  note?: string
  /** Short ruled list under the caption, e.g. wardrobe */
  details?: string[]
}

export interface CaseChapter {
  id: string
  n: string
  title: string
  note: string
  text?: string
  facts?: { label: string; text: string }[]
  beats?: { label: string; rows: { time: string; title: string; text: string; tag: string }[] }
  notes?: { label: string; rows: { quote: string; where: string }[] }
  groups?: { label?: string; count?: string; frames: CaseFrame[] }[]
  palettes?: { film: string; light: string; src: string; colours: string[] }[]
}

export interface CaseContent {
  clientNote: string
  /** One line per film, in project order */
  filmLines: string[]
  runtime: string
  stats: { value: string; label: string; note: string }[]
  /** Second table beside the film list */
  table: { label: string; count: string; rows: { title: string; sub: string; kind: string }[] }
  processIntro: string
  /** Picture held under the main film's Play button, when the poster has words there */
  cover?: string
  /** Shape of the process frames when it differs from the film, e.g. '2752 / 1228' */
  frameRatio?: string
  chapters: CaseChapter[]
}
