import { WORK_FILMS, filmSlotId, stillSlotId } from './work-films'

export type MediaKind = 'video' | 'image' | 'illustration' | 'logo'

export interface MediaSlotSpec {
  id: string
  kind: MediaKind
  aspectRatio: string
  recommendedSize: string
  description: string
  fit?: 'cover' | 'contain'
  focalPoint?: string
  /** Populated when Bored Lab asset is uploaded; null renders exact-ratio placeholder */
  src: string | null
  /** Optional 720p rendition for viewports < 1024px */
  srcMobile?: string | null
  /**
   * Optional lighter renditions chosen by the device/network tier
   * (utils/perf-tier.ts): high = web-encoded 1080p, medium ~720p, low ~480p. When a rendition is missing
   * on the server, BaseVideo falls back to the next better source.
   */
  renditions?: { high?: string | null, medium?: string | null, low?: string | null }
  /** Optional poster image for video slots */
  poster?: string | null
  alt?: string
}

const HERO_RENDITIONS = {
  medium: '/media/video/vid-home-hero-mobile.mp4',
  low: '/media/video/vid-home-hero-480.mp4',
}

const STATIC_SLOTS: Record<string, MediaSlotSpec> = {
  'VID-HOME-HERO': {
    id: 'VID-HOME-HERO',
    kind: 'video',
    aspectRatio: '16 / 9',
    recommendedSize: '1920x1080 + 1280x720 MP4 (loop, muted)',
    description: 'Home hero background montage (keep key action in central 70%)',
    fit: 'cover',
    focalPoint: '50% 50%',
    src: '/media/video/vid-home-hero.mp4',
    srcMobile: '/media/video/vid-home-hero-mobile.mp4',
    renditions: HERO_RENDITIONS,
    poster: '/media/video/vid-home-hero-poster.webp',
    alt: 'The Bored Lab showreel montage',
  },
  'IMG-HOME-STUDIO-01': {
    id: 'IMG-HOME-STUDIO-01',
    kind: 'image',
    aspectRatio: '530 / 744',
    recommendedSize: '1400x2100 (portrait 2:3 / 5:7)',
    description: 'Home Studio collage — large primary photo',
    fit: 'cover',
    focalPoint: '50% 50%',
    src: '/media/studio/ai-studio-01.jpg',
    alt: 'AI film studio workstation with timeline and scene generation preview',
  },
  'IMG-HOME-STUDIO-02': {
    id: 'IMG-HOME-STUDIO-02',
    kind: 'image',
    aspectRatio: '360 / 487',
    recommendedSize: '1400x2100 (portrait 2:3)',
    description: 'Home Studio collage — overlapping secondary photo',
    fit: 'cover',
    focalPoint: '50% 50%',
    src: '/media/studio/ai-studio-02.jpg',
    alt: 'Multi-screen AI film studio monitor rack and color grading feed',
  },
  'VID-REEL-PREVIEW': {
    id: 'VID-REEL-PREVIEW',
    kind: 'video',
    aspectRatio: '1712 / 964',
    recommendedSize: '1920x1080 + 1280x720 MP4 (loop, muted)',
    description: 'Showreel player ambient preview behind acetate box',
    fit: 'cover',
    focalPoint: '50% 50%',
    src: '/media/video/vid-home-hero.mp4',
    srcMobile: '/media/video/vid-home-hero-mobile.mp4',
    renditions: HERO_RENDITIONS,
    poster: '/media/video/vid-home-hero-poster.webp',
    alt: 'The Bored Lab showreel preview',
  },
  'VID-REEL-FULL': {
    id: 'VID-REEL-FULL',
    kind: 'video',
    aspectRatio: '16 / 9',
    recommendedSize: '1920x1080 MP4 (sound on, non-looping)',
    description: 'Full showreel player with audio',
    fit: 'contain',
    focalPoint: '50% 50%',
    src: '/media/video/vid-home-hero.mp4',
    srcMobile: '/media/video/vid-home-hero-mobile.mp4',
    renditions: HERO_RENDITIONS,
    poster: '/media/video/vid-home-hero-poster.webp',
    alt: 'The Bored Lab full showreel',
  },
  'IMG-NEWS-01': {
    id: 'IMG-NEWS-01',
    kind: 'image',
    aspectRatio: '852 / 544',
    recommendedSize: '2400px+ wide (centre-cropped 852:544)',
    description: 'Home news card 01 cover',
    fit: 'cover',
    focalPoint: '50% 50%',
    src: null,
    alt: 'News card 01',
  },
  'IMG-NEWS-02': {
    id: 'IMG-NEWS-02',
    kind: 'image',
    aspectRatio: '852 / 544',
    recommendedSize: '2400px+ wide (centre-cropped 852:544)',
    description: 'Home news card 02 cover',
    fit: 'cover',
    focalPoint: '50% 50%',
    src: null,
    alt: 'News card 02',
  },
  'IMG-FOOTER-ILLUSTRATION': {
    id: 'IMG-FOOTER-ILLUSTRATION',
    kind: 'illustration',
    aspectRatio: '375 / 457',
    recommendedSize: '900x1100 transparent PNG/WebP (0.82 portrait)',
    description: 'Footer signal-red panel character illustration',
    fit: 'contain',
    focalPoint: '50% 100%',
    src: null,
    alt: 'The Bored Lab illustration',
  },
}

/** Film + still slots generated from the work film catalogue. */
const WORK_SLOTS: Record<string, MediaSlotSpec> = Object.fromEntries(
  WORK_FILMS.flatMap((film) => {
    const dir = `/media/work/${film.project}/${film.file}`
    const ratio = `${film.width} / ${film.height}`
    const video: MediaSlotSpec = {
      id: filmSlotId(film.file),
      kind: 'video',
      aspectRatio: ratio,
      recommendedSize: `${film.width}x${film.height} MP4`,
      description: film.title,
      fit: 'cover',
      focalPoint: '50% 50%',
      src: `${dir}.mp4`,
      srcMobile: null,
      renditions: { high: `${dir}-1080.mp4`, medium: `${dir}-720.mp4`, low: `${dir}-480.mp4` },
      poster: `${dir}-poster.jpg`,
      alt: film.title,
    }
    const stills = [1, 2, 3, 4].map<MediaSlotSpec>((n) => ({
      id: stillSlotId(film.file, n),
      kind: 'image',
      aspectRatio: ratio,
      recommendedSize: '1600px long side JPG',
      description: `${film.title}: still ${n}`,
      fit: 'cover',
      focalPoint: '50% 50%',
      src: `${dir}-still-0${n}.jpg`,
      alt: `${film.title}: frame ${n}`,
    }))
    return [video, ...stills].map((slot) => [slot.id, slot] as const)
  }),
)

export const MEDIA_MANIFEST: Record<string, MediaSlotSpec> = { ...STATIC_SLOTS, ...WORK_SLOTS }

export function getMediaSlot(slotId: string): MediaSlotSpec {
  return (
    MEDIA_MANIFEST[slotId] ?? {
      id: slotId,
      kind: 'image',
      aspectRatio: '16 / 9',
      recommendedSize: '1920x1080',
      description: 'Unregistered media slot',
      fit: 'cover',
      focalPoint: '50% 50%',
      src: null,
      alt: slotId,
    }
  )
}
