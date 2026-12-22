/**
 * Device / network performance tiers.
 *
 * Two independent tiers are derived once per session on the client:
 *   - renderTier: GPU/CPU budget for WebGL (book intro), canvas particles and
 *     heavy compositing layers.
 *   - videoTier:  which rendition of each film to stream (HIGH = web-encoded
 *     1080p, else the master, MEDIUM = 720p, LOW = 480p).
 *
 * Every signal is a hint, never a user-agent sniff: WebGL renderer string,
 * navigator.deviceMemory, hardwareConcurrency, viewport, Save-Data and the
 * Network Information API. Missing signals (Safari, Firefox) leave the tier
 * at HIGH, so capable devices are never downgraded by guesswork. The video
 * manager can still step the video tier down at runtime when playback really
 * drops frames.
 *
 * Testing override: ?perf=high|medium|low (sticks for the tab session),
 * ?perf=auto clears it.
 */

export type PerfTier = 'high' | 'medium' | 'low'

export interface PerfProfile {
  renderTier: PerfTier
  videoTier: PerfTier
  /** Save-Data / 2G: ambient loops stay on their poster frame. */
  liteVideo: boolean
  gpu: string
  reasons: string[]
  override: PerfTier | null
}

const RANK: Record<PerfTier, number> = { low: 0, medium: 1, high: 2 }
const TIERS: PerfTier[] = ['low', 'medium', 'high']

export const minTier = (a: PerfTier, b: PerfTier): PerfTier => (RANK[a] <= RANK[b] ? a : b)
export const stepDown = (t: PerfTier): PerfTier => TIERS[Math.max(0, RANK[t] - 1)]!
export const tierRank = (t: PerfTier): number => RANK[t]

const OVERRIDE_KEY = 'boredlab-perf-override'
const GPU_KEY = 'boredlab-perf-gpu'
export const VIDEO_DOWNGRADE_KEY = 'boredlab-perf-video'

/** Classify the unmasked WebGL renderer string. null = unknown (no opinion). */
export function classifyGpu(renderer: string): PerfTier | null {
  const s = renderer.toLowerCase()
  if (!s) return null
  // Software rasterisers: WebGL works but every frame is CPU-drawn.
  if (/swiftshader|llvmpipe|softpipe|software|microsoft basic render/.test(s)) return 'low'
  // Discrete / high-end GPUs and Apple silicon.
  if (/geforce|rtx|gtx|quadro|nvidia|radeon(\(tm\))? (rx|pro)|arc\(tm\)? a\d|arc a\d|apple m\d|immortalis/.test(s)) return 'high'
  if (/adreno[^0-9]*(7[3-9]\d|[89]\d\d)|mali-g(7[1-9]|[6-9]\d\d)/.test(s)) return 'high'
  // Entry-level integrated / mobile GPUs.
  if (/intel.*(\bhd graphics|uhd graphics)/.test(s)) return 'low'
  if (/radeon(\(tm\))? (r[2-5]\b|6[01]0m)|vega [36]\b/.test(s)) return 'low'
  if (/mali-(t|4\d\d)|mali-g(3\d|5\d)\b|adreno[^0-9]*[2-5]\d\d\b|powervr|videocore/.test(s)) return 'low'
  // Mid-range integrated (Iris Xe, Radeon 680M/780M, Vega 7/8, Adreno 6xx...).
  if (/iris|radeon|vega|adreno|mali|intel/.test(s)) return 'medium'
  // "Apple GPU" (Safari masks the model) and anything else: no downgrade.
  return null
}

function readGpu(): string {
  try {
    const cached = sessionStorage.getItem(GPU_KEY)
    if (cached !== null) return cached
  } catch {}
  // Defer WebGL context probe until after first paint so plugin boot stays 0ms.
  if (typeof window !== 'undefined') {
    const schedule = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback
    const probe = () => {
      let name = ''
      try {
        const canvas = document.createElement('canvas')
        const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null
        if (!gl) {
          name = 'no-webgl'
        } else {
          const ext = gl.getExtension('WEBGL_debug_renderer_info')
          name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || '')
          gl.getExtension('WEBGL_lose_context')?.loseContext()
        }
      } catch {
        name = ''
      }
      try {
        sessionStorage.setItem(GPU_KEY, name)
      } catch {}
    }
    if (typeof schedule === 'function') schedule(probe, { timeout: 3000 })
    else window.setTimeout(probe, 1500)
  }
  return ''
}

function readOverride(): PerfTier | null {
  try {
    const q = new URLSearchParams(window.location.search).get('perf')
    if (q === 'auto') sessionStorage.removeItem(OVERRIDE_KEY)
    else if (q && q in RANK) sessionStorage.setItem(OVERRIDE_KEY, q)
    const v = sessionStorage.getItem(OVERRIDE_KEY)
    return v && v in RANK ? (v as PerfTier) : null
  } catch {
    return null
  }
}

export function detectPerfProfile(): PerfProfile {
  const reasons: string[] = []
  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean, effectiveType?: string, downlink?: number }
  }

  let render: PerfTier = 'high'
  let video: PerfTier = 'high'
  const cap = (which: 'render' | 'video' | 'both', t: PerfTier, why: string) => {
    if (which !== 'video') {
      if (RANK[t] < RANK[render]) reasons.push(`render≤${t}: ${why}`)
      render = minTier(render, t)
    }
    if (which !== 'render') {
      if (RANK[t] < RANK[video]) reasons.push(`video≤${t}: ${why}`)
      video = minTier(video, t)
    }
  }

  const gpu = readGpu()
  if (gpu === 'no-webgl') cap('render', 'low', 'no WebGL')
  const gpuClass = classifyGpu(gpu)
  if (gpuClass) cap('render', gpuClass, gpu)

  const mem = nav.deviceMemory
  if (typeof mem === 'number') {
    if (mem <= 2) cap('both', 'low', `deviceMemory ${mem}GB`)
    else if (mem <= 4) cap('both', 'medium', `deviceMemory ${mem}GB`)
  }
  const cores = nav.hardwareConcurrency
  if (typeof cores === 'number' && cores > 0) {
    if (cores <= 2) cap('both', 'low', `${cores} cores`)
    else if (cores <= 4) cap('render', 'medium', `${cores} cores`)
  }


  const conn = nav.connection
  let liteVideo = false
  if (conn) {
    const et = conn.effectiveType ?? ''
    if (conn.saveData) {
      liteVideo = true
      cap('video', 'low', 'Save-Data')
    } else if (/(^|-)2g$/.test(et)) {
      liteVideo = true
      cap('video', 'low', `network ${et}`)
    }
    // 3G / low downlink estimates are not used: on desktops they are often
    // wrong, and quality is only lowered on a clear signal. Real stalls are
    // caught at runtime by the video manager (dropped frames).
  }


  // Runtime downgrade recorded earlier in this session by the video manager.
  try {
    const d = sessionStorage.getItem(VIDEO_DOWNGRADE_KEY)
    if (d && d in RANK) cap('video', d as PerfTier, 'dropped frames earlier this session')
  } catch {}

  const override = readOverride()
  if (override) {
    reasons.push(`override: ${override}`)
    render = override
    video = override
  }

  return { renderTier: render, videoTier: video, liteVideo, gpu, reasons, override }
}
