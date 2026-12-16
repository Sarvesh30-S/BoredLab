/**
 * Central lifecycle for every <video> on the site (client only).
 *
 * Owners (BaseVideo, the book intro's hero video) still decide *when* a video
 * should play. The manager enforces the device-wide rules on top:
 *   - ambient (muted, looping) videos only run while on screen;
 *   - at most `maxAmbient` ambient videos decode at once (oldest yields);
 *   - everything ambient pauses while the tab is hidden and resumes after;
 *   - a video the visitor started (showreel with sound/controls) is never
 *     paused by these rules;
 *   - sustained dropped frames step the video tier down (via onDegrade);
 *   - detached videos release their decoder and buffers.
 * Videos the manager paused are resumed by it; a pause made by the owner
 * cancels any pending resume, so owner intent always wins.
 */

export type VideoKind = 'ambient' | 'user'

interface Entry {
  kind: VideoKind
  /** null until the first IntersectionObserver report */
  visible: boolean | null
  startedAt: number
  /** paused by the manager and waiting to resume: */
  offscreen: boolean
  suspended: boolean
  hidden: boolean
  expectPause: number
  qT: number
  qD: number
  onPlaying: () => void
  onPause: () => void
}

const entries = new Map<HTMLVideoElement, Entry>()
let io: IntersectionObserver | null = null
let maxAmbient = 2
let onDegrade: (() => void) | null = null
let qualityTimer = 0
let winT = 0
let winD = 0
let lastDegrade = 0
let started = false

export function configureVideoManager(opts: { maxAmbient?: number, onDegrade?: () => void }) {
  if (typeof opts.maxAmbient === 'number') maxAmbient = Math.max(1, opts.maxAmbient)
  if (opts.onDegrade) onDegrade = opts.onDegrade
  if (!started && typeof document !== 'undefined') {
    started = true
    document.addEventListener('visibilitychange', onVisibility)
  }
}

const isPlaying = (el: HTMLVideoElement) => !el.paused && !el.ended

const nativePause = (el: HTMLVideoElement) => HTMLMediaElement.prototype.pause.call(el)

const pauseBy = (el: HTMLVideoElement, e: Entry) => {
  if (el.paused) return
  e.expectPause++
  nativePause(el)
}

const resume = (el: HTMLVideoElement) => {
  el.play().catch(() => {})
}

const ambientPlaying = (except?: HTMLVideoElement) => {
  let n = 0
  entries.forEach((e, el) => {
    if (el !== except && e.kind === 'ambient' && isPlaying(el)) n++
  })
  return n
}

const canResume = (e: Entry) => !document.hidden && e.visible !== false

/** Give freed decode slots back to suspended videos, newest first. */
const refill = () => {
  if (document.hidden) return
  const waiting = [...entries].filter(([el, e]) => e.suspended && el.paused && canResume(e))
  waiting.sort((a, b) => b[1].startedAt - a[1].startedAt)
  for (const [el, e] of waiting) {
    if (ambientPlaying() >= maxAmbient) break
    e.suspended = false
    resume(el)
  }
}

const enforceLimit = (el: HTMLVideoElement) => {
  let over = ambientPlaying(el) + 1 - maxAmbient
  if (over <= 0) return
  const others = [...entries]
    .filter(([o, e]) => o !== el && e.kind === 'ambient' && isPlaying(o))
    .sort((a, b) => a[1].startedAt - b[1].startedAt)
  for (const [o, e] of others) {
    if (over <= 0) break
    e.suspended = true
    pauseBy(o, e)
    over--
  }
}

function onVisibility() {
  if (document.hidden) {
    entries.forEach((e, el) => {
      if (e.kind === 'ambient' && isPlaying(el)) {
        e.hidden = true
        pauseBy(el, e)
      }
    })
    stopQuality()
  } else {
    entries.forEach((e, el) => {
      if (e.hidden) {
        e.hidden = false
        if (e.visible !== false) resume(el)
      }
    })
    refill()
  }
}

const getIO = () => {
  if (io || typeof IntersectionObserver === 'undefined') return io
  io = new IntersectionObserver(
    (list) => {
      for (const entry of list) {
        const el = entry.target as HTMLVideoElement
        const e = entries.get(el)
        if (!e) continue
        e.visible = entry.isIntersecting
        if (e.kind !== 'ambient') continue
        if (!entry.isIntersecting && isPlaying(el)) {
          e.offscreen = true
          pauseBy(el, e)
        } else if (entry.isIntersecting && (e.offscreen || e.suspended) && el.paused && !document.hidden) {
          e.offscreen = false
          if (ambientPlaying() < maxAmbient) {
            e.suspended = false
            resume(el)
          } else {
            e.suspended = true
          }
        }
      }
    },
    { rootMargin: '80px 0px', threshold: 0 },
  )
  return io
}

/* ── Playback quality: step the video tier down on sustained frame drops ── */

const sampleQuality = () => {
  if (document.hidden) return
  let any = false
  const now = performance.now()
  entries.forEach((e, el) => {
    if (!isPlaying(el) || typeof el.getVideoPlaybackQuality !== 'function') return
    any = true
    const q = el.getVideoPlaybackQuality()
    const dT = q.totalVideoFrames - e.qT
    const dD = q.droppedVideoFrames - e.qD
    e.qT = q.totalVideoFrames
    e.qD = q.droppedVideoFrames
    // Ignore start-up (first 1.5s) and seeks/loops that reset counters.
    if (now - e.startedAt < 1500 || dT <= 0 || dD < 0) return
    winT += dT
    winD += dD
  })
  if (!any) {
    stopQuality()
    return
  }
  if (winT >= 120) {
    const ratio = winD / winT
    if (ratio > 0.15 && now - lastDegrade > 15000) {
      lastDegrade = now
      onDegrade?.()
    }
    winT = winD = 0
  }
}

const startQuality = () => {
  if (qualityTimer || !onDegrade) return
  winT = winD = 0
  qualityTimer = window.setInterval(sampleQuality, 2000)
}

function stopQuality() {
  if (!qualityTimer) return
  window.clearInterval(qualityTimer)
  qualityTimer = 0
}

/* ── Public API ── */

export function registerVideo(el: HTMLVideoElement, kind: VideoKind = 'ambient') {
  if (entries.has(el)) {
    entries.get(el)!.kind = kind
    return
  }
  const e: Entry = {
    kind,
    visible: null,
    startedAt: 0,
    offscreen: false,
    suspended: false,
    hidden: false,
    expectPause: 0,
    qT: 0,
    qD: 0,
    onPlaying: () => {
      e.startedAt = performance.now()
      e.offscreen = e.suspended = e.hidden = false
      if (typeof el.getVideoPlaybackQuality === 'function') {
        const q = el.getVideoPlaybackQuality()
        e.qT = q.totalVideoFrames
        e.qD = q.droppedVideoFrames
      }
      if (e.kind === 'ambient') {
        if (document.hidden) {
          e.hidden = true
          pauseBy(el, e)
          return
        }
        if (e.visible === false) {
          e.offscreen = true
          pauseBy(el, e)
          return
        }
        enforceLimit(el)
      }
      startQuality()
    },
    onPause: () => {
      if (e.expectPause > 0) {
        e.expectPause--
      } else {
        // The owner paused it: drop any resume the manager had queued.
        e.offscreen = e.suspended = e.hidden = false
      }
      refill()
    },
  }
  entries.set(el, e)
  // An owner pause on an already-paused element fires no event, so catch the
  // call itself: whatever the owner pauses must stay paused.
  el.pause = () => {
    e.offscreen = e.suspended = e.hidden = false
    nativePause(el)
  }
  el.addEventListener('playing', e.onPlaying)
  el.addEventListener('pause', e.onPause)
  el.addEventListener('ended', e.onPause)
  getIO()?.observe(el)
}

export function setVideoKind(el: HTMLVideoElement, kind: VideoKind) {
  const e = entries.get(el)
  if (e) e.kind = kind
}

/** Stop managing a video; optionally free its decoder and buffers once it has left the DOM. */
export function unregisterVideo(el: HTMLVideoElement, release = true) {
  const e = entries.get(el)
  if (e) {
    el.removeEventListener('playing', e.onPlaying)
    el.removeEventListener('pause', e.onPause)
    el.removeEventListener('ended', e.onPause)
    delete (el as { pause?: unknown }).pause
    entries.delete(el)
    io?.unobserve(el)
  }
  if (release) releaseWhenDetached(el)
  refill()
}

/**
 * Drop the media resource after the element is gone. Waiting for detachment
 * keeps the last frame on screen during the page-leave transition.
 */
export function releaseWhenDetached(el: HTMLVideoElement) {
  const startedAt = performance.now()
  const check = () => {
    if (el.isConnected && performance.now() - startedAt < 8000) {
      window.setTimeout(check, 400)
      return
    }
    if (el.isConnected) return
    try {
      el.pause()
      el.removeAttribute('src')
      el.load()
    } catch {}
  }
  window.setTimeout(check, 400)
}

/** Debug snapshot (used by tests and the ?perf overlay in dev tools). */
export function videoManagerStats() {
  return [...entries].map(([el, e]) => ({
    src: (el.currentSrc || el.src).split('/').pop(),
    kind: e.kind,
    playing: isPlaying(el),
    visible: e.visible,
    queued: e.offscreen || e.suspended || e.hidden,
  }))
}
