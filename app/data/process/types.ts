export interface ProcessFrame { id: string; src: string; text: string }
export interface ProcessScene { n: string; title: string; tc: string; colour: string; frames: ProcessFrame[] }
export interface ProcessSheet { src: string; caption: string }
export interface ProcessCompare { mono: string; bloom: string }

/** A colour rule; swatch draws its chip, scenes are the storyboard beats it governs */
export interface ProcessRule {
  term: string
  text: string
  swatch?: 'grey' | 'dot' | 'half' | 'pink' | 'pass'
  scenes?: string[]
}

export interface ProjectProcess {
  intro: string
  chapters: { id: string; label: string }[]
  concept: {
    title: string
    line: string
    overview: string
    idea: string
    why: string
    rules: ProcessRule[]
    format: string
  }
  storyboard: ProcessScene[]
  casting: {
    note: string
    selected: string
    options: { n: string; src: string; title: string; traits: string }[]
    sheets: ProcessSheet[]
  }
  wardrobe: {
    note: string
    looks: { n: string; name: string; mood: string; line: string; src: string; pieces: string[] }[]
  }
  locations: {
    line: string
    note: string
    master: { hex: string; label: string }
    swatches: { label: string; hex: string }[]
    items: {
      n: string
      type: string
      name: string
      scenes: string
      hex: string
      bloom: string
      mono: string
      about: string
      arrival: string[]
      direction: string
    }[]
  }
  props: { n: string; name: string; where: string; text: string; src?: string; compare?: ProcessCompare }[]
  vertical: {
    title: string
    tag: string
    note: string
    recommended: string
    looks: { n: string; name: string; src: string }[]
    recommendedNote: string
    sheets: ProcessSheet[]
  }
}
