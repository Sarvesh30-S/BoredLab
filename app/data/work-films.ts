/**
 * Catalogue of every Bored Lab work film.
 *
 * Files live in /public/media/work/<project>/ and follow one naming scheme:
 *   <file>.mp4               original film (fast-start MP4, streams progressively)
 *   <file>-poster.jpg        poster frame (15% in)
 *   <file>-still-01..04.jpg  stills at 20/40/60/80% (used by case-study modules)
 *
 * Dimensions and durations were measured from the files themselves.
 * Each film registers media slots automatically (see media-manifest.ts):
 *   VID-<FILE>          the film
 *   IMG-<FILE>-STILL-0N its stills
 */

export type FilmOrientation = 'landscape' | 'portrait'

export interface WorkFilm {
  /** File base name, e.g. 'neeman-product' */
  file: string
  /** Project folder / slug */
  project: string
  title: string
  width: number
  height: number
  /** Formatted runtime, mm:ss */
  duration: string
  /** Optional language / version note */
  note?: string
}

export const WORK_FILMS: WorkFilm[] = [
  // Eclipse Solaire: 1 brand film + 2 vertical concepts + 2 vertical product films
  { file: 'eclipse-online-cut', project: 'eclipse-solaire', title: 'Brand Film: Online Cut', width: 1984, height: 1116, duration: '00:44' },
  { file: 'eclipse-vertical-01', project: 'eclipse-solaire', title: 'Vertical Concept 01', width: 1080, height: 1920, duration: '00:29' },
  { file: 'eclipse-vertical-02', project: 'eclipse-solaire', title: 'Vertical Concept 02', width: 1080, height: 1920, duration: '00:28' },
  { file: 'eclipse-active', project: 'eclipse-solaire', title: 'Active', width: 1080, height: 1920, duration: '00:30' },
  { file: 'eclipse-aqua-fusion', project: 'eclipse-solaire', title: 'Aqua Fusion', width: 1080, height: 1920, duration: '00:37' },

  // Neeman's: 4-film product series
  { file: 'neeman-product', project: 'neeman', title: 'The Product', width: 1280, height: 720, duration: '00:16' },
  { file: 'neeman-product-features', project: 'neeman', title: 'Product Features', width: 1280, height: 720, duration: '00:15' },
  { file: 'neeman-product-usecase', project: 'neeman', title: 'Everyday Use Case', width: 1280, height: 720, duration: '00:17' },
  { file: 'neeman-indian-culture', project: 'neeman', title: 'Indian Culture', width: 1280, height: 720, duration: '00:17' },

  // Upstox: 1 campaign film
  { file: 'upstox-us-stock', project: 'upstox', title: 'US Stocks Now Live', width: 1920, height: 1080, duration: '00:41' },

  // The Funeral: original AI short film
  { file: 'the-funeral', project: 'the-funeral', title: 'The Funeral', width: 2752, height: 1536, duration: '01:32' },

  // Pureit
  { file: 'pureit-main', project: 'pureit', title: '10 Stages of Purification', width: 1920, height: 1080, duration: '01:02' },

  // VU Glow
  { file: 'vu-glow-miniled', project: 'vu-glow', title: 'Glow MiniLED', width: 1920, height: 1080, duration: '00:52' },

  // Gufic
  { file: 'gufic-explainer', project: 'gufic', title: 'Product Explainer', width: 1920, height: 1080, duration: '02:02' },

  // SportzFirst: 2 vertical reels
  { file: 'sportzfirst-reel-02', project: 'sportzfirst', title: 'Reel 01', width: 1080, height: 1920, duration: '00:13' },
  { file: 'sportzfirst-reel-04', project: 'sportzfirst', title: 'Reel 02', width: 1080, height: 1920, duration: '00:13' },

  // Salus diverter
  { file: 'diverter-reel', project: 'diverter', title: 'Diverter Reel', width: 1244, height: 1660, duration: '00:17' },
]

export const filmOrientation = (film: WorkFilm): FilmOrientation =>
  film.width >= film.height ? 'landscape' : 'portrait'

export const filmSlotId = (file: string) => `VID-${file.toUpperCase()}`
export const stillSlotId = (file: string, n: number) => `IMG-${file.toUpperCase()}-STILL-0${n}`

export const filmsForProject = (project: string) => WORK_FILMS.filter((f) => f.project === project)

export const findFilm = (file: string) => WORK_FILMS.find((f) => f.file === file)
