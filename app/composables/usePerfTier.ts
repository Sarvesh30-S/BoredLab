import type { PerfProfile, PerfTier } from '~/utils/perf-tier'

/** Device/network profile detected by plugins/perf-tier.client.ts (null on the server). */
export const usePerfProfile = () => useState<PerfProfile | null>('perf-profile', () => null)

/** Sources that failed to load this session (missing renditions fall back). */
export const useFailedVideoSources = () => useState<string[]>('video-failed-srcs', () => [])

export function usePerfTier() {
  const profile = usePerfProfile()
  const renderTier = computed<PerfTier>(() => profile.value?.renderTier ?? 'high')
  const videoTier = computed<PerfTier>(() => profile.value?.videoTier ?? 'high')
  const liteVideo = computed(() => profile.value?.liteVideo ?? false)
  return { profile, renderTier, videoTier, liteVideo }
}

/**
 * Ordered source candidates for a film, best-fitting first, then every better
 * source as a fallback in case a rendition is missing on the server.
 */
export function videoCandidates(
  tier: PerfTier,
  isMobile: boolean,
  src: string,
  srcMobile?: string | null,
  renditions?: { high?: string | null, medium?: string | null, low?: string | null } | null,
): string[] {
  const high = renditions?.high ?? null
  const medium = renditions?.medium ?? null
  const low = renditions?.low ?? null
  let order: (string | null | undefined)[]
  if (tier === 'low') order = [low, medium, srcMobile, high, src]
  else if (tier === 'medium') order = [medium, srcMobile, high, src]
  else order = isMobile ? [srcMobile, medium, high, src] : [high, src]
  return [...new Set(order.filter((s): s is string => !!s))]
}
