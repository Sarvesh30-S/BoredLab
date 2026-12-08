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
  /** Optional poster image for video slots */
  poster?: string | null
  alt?: string
}

export const MEDIA_MANIFEST: Record<string, MediaSlotSpec> = {
  'VID-HOME-HERO': {
    id: 'VID-HOME-HERO',
    kind: 'video',
    aspectRatio: '16 / 9',
    recommendedSize: '1920x1080 + 1280x720 MP4 (loop, muted)',
    description: 'Home hero background montage (keep key action in central 70%)',
    fit: 'cover',
    focalPoint: '50% 50%',
    src: '/media/video/vid-home-hero.mp4',
    srcMobile: null,
    poster: null,
    alt: 'The Bored Lab showreel montage',
  },
  'VID-FEATURED-01': {
    id: 'VID-FEATURED-01',
    kind: 'video',
    aspectRatio: '16 / 9',
    recommendedSize: '1920x1080 + 1280x720 MP4 (loop, muted)',
    description: 'Featured work card 01 — Neeman',
    fit: 'cover',
    focalPoint: '50% 50%',
    src: '/media/video/vid-featured-01.mp4',
    srcMobile: null,
    poster: null,
    alt: 'Neeman',
  },
  'VID-FEATURED-02': {
    id: 'VID-FEATURED-02',
    kind: 'video',
    aspectRatio: '16 / 9',
    recommendedSize: '1920x1080 + 1280x720 MP4 (loop, muted)',
    description: 'Featured work card 02 — Eclipse Solaire',
    fit: 'cover',
    focalPoint: '50% 50%',
    src: '/media/video/vid-featured-02.mp4',
    srcMobile: null,
    poster: null,
    alt: 'Eclipse Solaire',
  },
  'VID-FEATURED-03': {
    id: 'VID-FEATURED-03',
    kind: 'video',
    aspectRatio: '16 / 9',
    recommendedSize: '1920x1080 + 1280x720 MP4 (loop, muted)',
    description: 'Featured work card 03 — Upstox',
    fit: 'cover',
    focalPoint: '50% 50%',
    src: '/media/video/vid-featured-03.mp4',
    srcMobile: null,
    poster: null,
    alt: 'Upstox',
  },
  'IMG-HOME-STUDIO-01': {
    id: 'IMG-HOME-STUDIO-01',
    kind: 'image',
    aspectRatio: '530 / 744',
    recommendedSize: '1400x2100 (portrait 2:3 / 5:7)',
    description: 'Home Studio collage — large primary photo',
    fit: 'cover',
    focalPoint: '50% 50%',
    src: null,
    alt: 'The Bored Lab studio photo 01',
  },
  'IMG-HOME-STUDIO-02': {
    id: 'IMG-HOME-STUDIO-02',
    kind: 'image',
    aspectRatio: '360 / 487',
    recommendedSize: '1400x2100 (portrait 2:3)',
    description: 'Home Studio collage — overlapping secondary photo',
    fit: 'cover',
    focalPoint: '50% 50%',
    src: null,
    alt: 'The Bored Lab studio photo 02',
  },
  'VID-REEL-PREVIEW': {
    id: 'VID-REEL-PREVIEW',
    kind: 'video',
    aspectRatio: '1712 / 964',
    recommendedSize: '1920x1080 + 1280x720 MP4 (loop, muted)',
    description: 'Showreel player ambient preview behind acetate box',
    fit: 'cover',
    focalPoint: '50% 50%',
    src: null,
    srcMobile: null,
    poster: null,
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
    src: null,
    poster: null,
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
