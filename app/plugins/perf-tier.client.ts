import { detectPerfProfile, stepDown, VIDEO_DOWNGRADE_KEY } from '~/utils/perf-tier'
import { configureVideoManager } from '~/utils/video-manager'

/**
 * Detects the device/network tier once, before any component mounts, exposes
 * it as data-perf on <html> for CSS, and wires the central video manager.
 */
export default defineNuxtPlugin({
  name: 'perf-tier',
  enforce: 'pre',
  setup() {
    const profile = usePerfProfile()
    const detected = detectPerfProfile()
    profile.value = detected
    document.documentElement.dataset.perf = detected.renderTier

    if (import.meta.dev || detected.override) {
      console.info(
        `[perf] render=${detected.renderTier} video=${detected.videoTier}${detected.liteVideo ? ' lite' : ''}`,
        detected.reasons,
      )
    }

    configureVideoManager({
      maxAmbient: detected.renderTier === 'high' ? 3 : detected.renderTier === 'medium' ? 2 : 1,
      onDegrade: () => {
        const p = profile.value
        if (!p || p.override || p.videoTier === 'low') return
        const next = stepDown(p.videoTier)
        profile.value = { ...p, videoTier: next, reasons: [...p.reasons, `video→${next}: dropped frames`] }
        try {
          sessionStorage.setItem(VIDEO_DOWNGRADE_KEY, next)
        } catch {}
        if (import.meta.dev) console.info(`[perf] playback dropping frames, video tier → ${next}`)
      },
    })
  },
})
