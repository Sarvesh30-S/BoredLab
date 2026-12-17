<script setup lang="ts">
import { drawLogo, heroLogoRect, type LogoPart } from '~/data/brand-logo'

/**
 * ParticleWordmark: samples BOREDLAB in the exact Inter Variable display font
 * into thousands of crisp micro-particles. Particles lock cleanly at rest,
 * scatter magnetically with #fec52d yellow highlights on hover, pulse on
 * click, and evaporate upward as you scroll down.
 *
 * With `logo`, the particles sample The Bored Lab logo instead of text, each
 * keeping its part's colour (word / Lab box / Lab letters). With `flyTo` (a
 * CSS selector), scrolling makes the particles fly into that element's exact
 * on-screen position instead of evaporating, so the mark visibly travels
 * there (the header logo).
 *
 * Performance notes:
 * - Particle state lives in typed arrays (struct of arrays), sorted by colour
 *   class so each class is one contiguous range and one fill() call.
 * - Hover only simulates "awake" particles: a spatial grid finds the ones near
 *   the pointer, and particles go back to sleep (snapped home) once settled.
 *   At rest nothing runs; the crisp pre-rendered logo is blitted instead.
 * - Everything that depends only on a particle (fly target, arc, delay) is
 *   computed once per build, not per frame.
 * - Scroll progress can be pushed with the exposed setEvaporate(), so the
 *   parent does not have to re-render on every scroll frame.
 * - Particles render through WebGL2 points on a layer above the 2D canvas
 *   (which only holds the crisp resting mark). The scroll fly / evaporation
 *   runs entirely in the vertex shader from per-particle data uploaded once,
 *   so a scroll frame costs a handful of uniforms. Without WebGL2 (or after a
 *   lost context) the same effect is drawn with the 2D canvas.
 */
const props = withDefaults(
  defineProps<{
    text?: string
    color?: string
    accentColor?: string
    evaporate?: number
    fontWeight?: number
    letterSpacingEm?: number
    scaleY?: number
    logo?: boolean
    logoInk?: string
    flyTo?: string
  }>(),
  {
    text: 'BOREDLAB',
    color: '#f4f1ea',
    accentColor: '#fec52d',
    evaporate: 0,
    fontWeight: 900,
    letterSpacingEm: -0.055,
    scaleY: 1.06,
    logo: false,
    logoInk: '#0b0b0b',
    flyTo: undefined,
  },
)

const emit = defineEmits<{
  ready: []
}>()

const { reducedMotion } = useReducedMotion()

const wrapRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const glCanvasRef = ref<HTMLCanvasElement | null>(null)
const probeTL = ref<HTMLElement | null>(null)
const probeTR = ref<HTMLElement | null>(null)
const probeBL = ref<HTMLElement | null>(null)

/** Scroll progress (evaporate) at which the last particle has landed in flyTo. */
const FLY_END = 0.6
const BUCKETS = 5
const CLASSES = 3

// ─── Particle state (struct of arrays) ──────────────────────────────────────
let count = 0
let hx = new Float32Array(0)
let hy = new Float32Array(0)
let px = new Float32Array(0)
let py = new Float32Array(0)
let vx = new Float32Array(0)
let vy = new Float32Array(0)
let seed = new Float32Array(0)
let disp = new Float32Array(0)
/** Particles are sorted by class; class c owns [classStart[c], classStart[c + 1]). */
const classStart = new Int32Array(CLASSES + 1)
let clsOf = new Uint8Array(0)
// Fly hand-off constants, per particle
let flyU = new Float32Array(0)
let flyV = new Float32Array(0)
let flyDelay = new Float32Array(0)
let flySway = new Float32Array(0)
let flyLift = new Float32Array(0)

// Awake set for the hover simulation
let awake = new Int32Array(0)
let awakeCount = 0
let isAwake = new Uint8Array(0)

// Spatial grid (CSR) over home positions
let gridCell = 1
let gridCols = 0
let gridRows = 0
let gridX0 = 0
let gridY0 = 0
let gridStart = new Int32Array(0)
let gridItems = new Int32Array(0)

// Draw buckets for the hover state (class x displacement step)
let bucketLists: Int32Array[] = []
const bucketLen = new Int32Array(CLASSES * BUCKETS)

let solidOff: HTMLCanvasElement | null = null
let width = 0
let height = 0
let dpr = 1
let fontSize = 180
let particleSize = 2.4
let inkBounds = { left: 0, right: 0, top: 0, bottom: 0 }
let logoBox = { x: 0, y: 0, width: 0, height: 0 }
let colors: Array<[[number, number, number], [number, number, number]]> = []
let classFill: string[] = []

let evap = props.evaporate
let pointerX = -9999
let pointerY = -9999
let lastHoverX = -9999
let lastHoverY = -9999
let pointerActive = false
let rafId = 0
let evapRafId = 0
let hasEmittedReady = false
let canvasClear = false
let resizeObserver: ResizeObserver | null = null
let targetRect: DOMRect | null = null

const parseHex = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return [244, 241, 234]
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ]
}

const mix = (a: [number, number, number], b: [number, number, number], t: number) =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)}, ${Math.round(a[1] + (b[1] - a[1]) * t)}, ${Math.round(a[2] + (b[2] - a[2]) * t)})`

/** Per class: [resting colour, highlight colour]. Class 0 is also the text colour. */
const computeColors = () => {
  const paper = parseHex(props.color)
  const accent = parseHex(props.accentColor)
  const ink = parseHex(props.logoInk)
  colors = [
    [paper, accent],
    [accent, paper],
    [ink, accent],
  ]
  classFill = colors.map(([base]) => mix(base, base, 0))
}

// ─── WebGL2 particle layer ──────────────────────────────────────────────────

const GL_STATIC_STRIDE = 9 // home.xy, uv.xy, delay, sway, lift, seed, cls
const GL_HOVER_STRIDE = 4 // x, y, disp, cls

const VERT_COMMON = `#version 300 es
precision highp float;
uniform vec2 uView;
uniform float uDpr;
uniform vec3 uBase[3];
uniform vec3 uHi[3];
out vec3 vColor;
out float vAlpha;
out float vSize;
out float vPoint;
void emit(vec2 pos, float size, vec3 color, float alpha) {
  vec2 clip = pos / uView * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  vSize = size * uDpr;
  // Pad the point so the square's anti-aliased edge fits inside it.
  vPoint = ceil(vSize) + 2.0;
  gl_PointSize = size > 0.0 ? vPoint : 0.0;
  vColor = color;
  vAlpha = alpha;
}
`

/** Scroll: fly into the target (mode 1) or evaporate upward (mode 0). */
const VERT_SCROLL = VERT_COMMON + `
in vec2 aHome;
in vec2 aUV;
in vec3 aFly;
in vec2 aMisc;
uniform float uMode;
uniform float uT;
uniform vec2 uTL;
uniform vec2 uA;
uniform vec2 uB;
uniform float uEndScale;
uniform float uPs;
uniform float uFont;
void main() {
  int cls = int(aMisc.y + 0.5);
  vec3 base = uBase[cls];
  if (uMode > 0.5) {
    float t = clamp((uT - aFly.x) / 0.7, 0.0, 1.0);
    t = t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
    if (t >= 0.999) { emit(vec2(-99.0), 0.0, base, 0.0); return; }
    float arc = 4.0 * t * (1.0 - t);
    vec2 target = uTL + aUV.x * uA + aUV.y * uB;
    vec2 pos = aHome + (target - aHome) * t + vec2(aFly.y * arc, -aFly.z * arc);
    float land = t > 0.82 ? (1.0 - t) / 0.18 : 1.0;
    emit(pos, uPs * (1.0 + uEndScale * t) * (1.0 + arc * 0.35) * land, base, 1.0);
  } else {
    float sd = aMisc.x;
    float le = clamp((uT - sd * 0.22) / 0.78, 0.0, 1.0);
    if (le >= 0.99) { emit(vec2(-99.0), 0.0, base, 0.0); return; }
    float lift = pow(le, 1.35) * uFont * 1.15 * (0.55 + sd * 0.85);
    float drift = sin(sd * 18.0 + le * 4.5) * le * uFont * 0.22;
    float baseAlpha = 1.0 - max(0.0, (uT - 0.15) / 0.85);
    vec3 col = mix(base, uHi[cls], min(1.0, le * 0.5));
    emit(aHome + vec2(drift, -lift), uPs * (1.0 - uT * 0.42) * (1.0 - le * 0.35), col, clamp((1.0 - le) * baseAlpha, 0.0, 1.0));
  }
}
`

/** Hover: awake particles at their simulated positions, tinted by displacement. */
const VERT_HOVER = VERT_COMMON + `
in vec4 aState;
uniform float uPs;
void main() {
  int cls = int(aState.w + 0.5);
  float d = aState.z;
  float t = d <= 0.05 ? 0.0 : min(1.0, d + 0.25);
  emit(aState.xy, uPs * (1.0 + t * 0.22), mix(uBase[cls], uHi[cls], t), 1.0);
}
`

const FRAG = `#version 300 es
precision highp float;
in vec3 vColor;
in float vAlpha;
in float vSize;
in float vPoint;
out vec4 outColor;
void main() {
  // Exact square coverage (matches the 2D canvas rects, with smooth edges).
  vec2 d = abs(gl_PointCoord - 0.5) * vPoint;
  vec2 c = clamp(vSize * 0.5 + 0.5 - d, 0.0, 1.0);
  float a = c.x * c.y * vAlpha;
  if (a <= 0.0) discard;
  outColor = vec4(vColor * a, a);
}
`

interface GLLayer {
  gl: WebGL2RenderingContext
  scroll: WebGLProgram
  hover: WebGLProgram
  scrollVao: WebGLVertexArrayObject
  hoverVao: WebGLVertexArrayObject
  staticBuf: WebGLBuffer
  hoverBuf: WebGLBuffer
  u: Record<string, WebGLUniformLocation | null>
  hu: Record<string, WebGLUniformLocation | null>
}

let glLayer: GLLayer | null = null
let glDirty = false
let hoverData = new Float32Array(0)

const compile = (gl: WebGL2RenderingContext, vsSrc: string): WebGLProgram | null => {
  const mk = (type: number, src: string) => {
    const sh = gl.createShader(type)
    if (!sh) return null
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('[ParticleWordmark] shader:', gl.getShaderInfoLog(sh))
      return null
    }
    return sh
  }
  const vs = mk(gl.VERTEX_SHADER, vsSrc)
  const fs = mk(gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null
  const prog = gl.createProgram()
  if (!prog) return null
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  return gl.getProgramParameter(prog, gl.LINK_STATUS) ? prog : null
}

const initGL = (): GLLayer | null => {
  const canvas = glCanvasRef.value
  if (!canvas) return null
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false })
  if (!gl) return null
  const scroll = compile(gl, VERT_SCROLL)
  const hover = compile(gl, VERT_HOVER)
  const scrollVao = gl.createVertexArray()
  const hoverVao = gl.createVertexArray()
  const staticBuf = gl.createBuffer()
  const hoverBuf = gl.createBuffer()
  if (!scroll || !hover || !scrollVao || !hoverVao || !staticBuf || !hoverBuf) return null

  const F = 4
  gl.bindVertexArray(scrollVao)
  gl.bindBuffer(gl.ARRAY_BUFFER, staticBuf)
  const attr = (name: string, size: number, offset: number) => {
    const loc = gl.getAttribLocation(scroll, name)
    if (loc < 0) return
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, GL_STATIC_STRIDE * F, offset * F)
  }
  attr('aHome', 2, 0)
  attr('aUV', 2, 2)
  attr('aFly', 3, 4)
  attr('aMisc', 2, 7)

  gl.bindVertexArray(hoverVao)
  gl.bindBuffer(gl.ARRAY_BUFFER, hoverBuf)
  const hl = gl.getAttribLocation(hover, 'aState')
  gl.enableVertexAttribArray(hl)
  gl.vertexAttribPointer(hl, 4, gl.FLOAT, false, GL_HOVER_STRIDE * F, 0)
  gl.bindVertexArray(null)

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0, 0, 0, 0)

  const uniforms = (prog: WebGLProgram, names: string[]) =>
    Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)]))
  const common = ['uView', 'uDpr', 'uBase', 'uHi', 'uPs']
  return {
    gl,
    scroll,
    hover,
    scrollVao,
    hoverVao,
    staticBuf,
    hoverBuf,
    u: uniforms(scroll, [...common, 'uMode', 'uT', 'uTL', 'uA', 'uB', 'uEndScale', 'uFont']),
    hu: uniforms(hover, common),
  }
}

/** Upload per-particle data and size the GL canvas (once per build). */
const uploadGL = () => {
  const canvas = glCanvasRef.value
  if (!glLayer || !canvas) return
  const { gl } = glLayer
  canvas.width = Math.max(1, Math.round(width * dpr))
  canvas.height = Math.max(1, Math.round(height * dpr))
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  gl.viewport(0, 0, canvas.width, canvas.height)

  const data = new Float32Array(count * GL_STATIC_STRIDE)
  for (let k = 0; k < count; k++) {
    const o = k * GL_STATIC_STRIDE
    data[o] = hx[k]!
    data[o + 1] = hy[k]!
    data[o + 2] = flyU[k]!
    data[o + 3] = flyV[k]!
    data[o + 4] = flyDelay[k]!
    data[o + 5] = flySway[k]!
    data[o + 6] = flyLift[k]!
    data[o + 7] = seed[k]!
    data[o + 8] = clsOf[k]!
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, glLayer.staticBuf)
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  hoverData = new Float32Array(count * GL_HOVER_STRIDE)
  gl.bindBuffer(gl.ARRAY_BUFFER, glLayer.hoverBuf)
  gl.bufferData(gl.ARRAY_BUFFER, hoverData.byteLength, gl.DYNAMIC_DRAW)

  const flat = (pick: 0 | 1) => new Float32Array(colors.flatMap((c) => c[pick].map((v) => v / 255)))
  for (const [prog, u] of [[glLayer.scroll, glLayer.u], [glLayer.hover, glLayer.hu]] as const) {
    gl.useProgram(prog)
    gl.uniform2f(u.uView ?? null, width, height)
    gl.uniform1f(u.uDpr ?? null, dpr)
    gl.uniform3fv(u.uBase ?? null, flat(0))
    gl.uniform3fv(u.uHi ?? null, flat(1))
  }
  glDirty = true
}

const clearGL = () => {
  if (!glLayer || !glDirty) return
  glLayer.gl.clear(glLayer.gl.COLOR_BUFFER_BIT)
  glDirty = false
}

const onGLLost = (e: Event) => {
  e.preventDefault()
  glLayer = null // fall back to the 2D canvas
  scheduleDraw()
}

// ─── Build ──────────────────────────────────────────────────────────────────

interface Sample {
  x: number
  y: number
  cls: number
}

const sizeCanvas = (): { w: number; h: number } | null => {
  const wrap = wrapRef.value
  const canvas = canvasRef.value
  if (!wrap || !canvas) return null
  const rect = wrap.getBoundingClientRect()
  const w = Math.round(rect.width)
  const h = Math.round(rect.height)
  if (w < 16 || h < 8) return null
  width = w
  height = h
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.max(1, Math.round(w * dpr))
  canvas.height = Math.max(1, Math.round(h * dpr))
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`
  canvasClear = false
  return { w, h }
}

const sampleSteps = (w: number) => {
  // ~10k particles on desktop, a fine 2px grid on phones
  const step = w < 768 ? 2 : Math.max(3, Math.round(fontSize / 72))
  particleSize = w < 768 ? 2.05 : Math.max(1.8, step * 1.02)
  return step
}

const buildParticles = () => {
  const size = sizeCanvas()
  if (!size) return
  const { w, h } = size
  const off = document.createElement('canvas')
  off.width = w
  off.height = h
  const octx = off.getContext('2d', { willReadFrequently: true })
  if (!octx) return
  computeColors()
  commitParticles(props.logo ? sampleLogo(octx, w, h) : sampleText(octx, w, h))
}

const sampleText = (octx: CanvasRenderingContext2D, w: number, h: number): Sample[] => {
  const wrap = wrapRef.value!
  const cs = getComputedStyle(wrap)
  const family = cs.fontFamily || '"Inter Variable", Inter, sans-serif'
  const parsedSize = parseFloat(cs.fontSize) || Math.min(w * 0.18, h * 0.3)

  const setFont = (c: CanvasRenderingContext2D, px: number) => {
    c.font = `${props.fontWeight} ${px}px ${family}`
    if ('letterSpacing' in c) {
      ;(c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
        `${props.letterSpacingEm * px}px`
    }
  }

  setFont(octx, 100)
  const w100 = Math.max(1, octx.measureText(props.text).width)
  fontSize = Math.max(18, Math.min(parsedSize, (w * 0.96 * 100) / w100))
  setFont(octx, fontSize)
  const m = octx.measureText(props.text)
  const asc = m.actualBoundingBoxAscent || fontSize * 0.72
  const desc = m.actualBoundingBoxDescent || 0
  const baseline = h * 0.5 + (asc - desc) / 2

  const paint = (c: CanvasRenderingContext2D, fill: string) => {
    c.save()
    c.translate(0, h / 2)
    c.scale(1, props.scaleY)
    c.translate(0, -h / 2)
    c.textAlign = 'center'
    c.textBaseline = 'alphabetic'
    c.fillStyle = fill
    c.fillText(props.text, w / 2, baseline)
    c.restore()
  }
  paint(octx, '#fff')

  // Crisp solid text at full DPR for the resting state
  const solid = document.createElement('canvas')
  solid.width = Math.max(1, Math.round(w * dpr))
  solid.height = Math.max(1, Math.round(h * dpr))
  const sctx = solid.getContext('2d')
  if (sctx) {
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    setFont(sctx, fontSize)
    paint(sctx, props.color)
  }
  solidOff = solid

  const textW = m.width
  const pad = fontSize * 0.25
  inkBounds = {
    left: (w - textW) / 2 - pad,
    right: (w + textW) / 2 + pad,
    top: h / 2 + (baseline - asc - h / 2) * props.scaleY - pad,
    bottom: h / 2 + (baseline + desc - h / 2) * props.scaleY + pad,
  }
  logoBox = { x: (w - textW) / 2, y: inkBounds.top + pad, width: textW, height: inkBounds.bottom - inkBounds.top - 2 * pad }

  const step = sampleSteps(w)
  const x0 = Math.max(0, Math.floor(inkBounds.left))
  const y0 = Math.max(0, Math.floor(inkBounds.top))
  const cropW = Math.max(1, Math.min(w - 1, Math.ceil(inkBounds.right)) - x0 + 1)
  const cropH = Math.max(1, Math.min(h - 1, Math.ceil(inkBounds.bottom)) - y0 + 1)
  const img = octx.getImageData(x0, y0, cropW, cropH).data
  const out: Sample[] = []
  for (let ry = 0; ry < cropH; ry += step) {
    for (let rx = 0; rx < cropW; rx += step) {
      if ((img[(ry * cropW + rx) * 4 + 3] ?? 0) > 110) out.push({ x: x0 + rx, y: y0 + ry, cls: 0 })
    }
  }
  return out
}

const LOGO_CLASS: Record<LogoPart, number> = { word: 0, box: 1, lab: 2 }

const partColor = (part: LogoPart): string =>
  part === 'word' ? props.color : part === 'box' ? props.accentColor : props.logoInk

/** Logo mode: sample the vector logo, classifying each particle by part. */
const sampleLogo = (octx: CanvasRenderingContext2D, w: number, h: number): Sample[] => {
  const rect = heroLogoRect(w, h)
  logoBox = rect
  fontSize = rect.height * 0.85

  // Classification mask: one pure channel per part (Lab letters drawn over the box).
  const maskColor: Record<LogoPart, string> = { word: '#ff0000', box: '#00ff00', lab: '#0000ff' }
  drawLogo(octx, rect.x, rect.y, rect.width, (part) => maskColor[part])

  // Crisp resting logo at full DPR.
  const solid = document.createElement('canvas')
  solid.width = Math.max(1, Math.round(w * dpr))
  solid.height = Math.max(1, Math.round(h * dpr))
  const sctx = solid.getContext('2d')
  if (sctx) {
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    drawLogo(sctx, rect.x, rect.y, rect.width, partColor)
  }
  solidOff = solid

  const pad = fontSize * 0.25
  inkBounds = {
    left: rect.x - pad,
    right: rect.x + rect.width + pad,
    top: rect.y - pad,
    bottom: rect.y + rect.height + pad,
  }

  const step = sampleSteps(w)
  const x0 = Math.max(0, Math.floor(rect.x))
  const y0 = Math.max(0, Math.floor(rect.y))
  const cropW = Math.max(1, Math.min(w - x0, Math.ceil(rect.width) + 2))
  const cropH = Math.max(1, Math.min(h - y0, Math.ceil(rect.height) + 2))
  const img = octx.getImageData(x0, y0, cropW, cropH).data
  const out: Sample[] = []
  for (let ry = 0; ry < cropH; ry += step) {
    for (let rx = 0; rx < cropW; rx += step) {
      const o = (ry * cropW + rx) * 4
      if ((img[o + 3] ?? 0) <= 110) continue
      const r = img[o] ?? 0
      const g = img[o + 1] ?? 0
      const b = img[o + 2] ?? 0
      const cls = b >= r && b >= g ? LOGO_CLASS.lab : g >= r ? LOGO_CLASS.box : LOGO_CLASS.word
      out.push({ x: x0 + rx, y: y0 + ry, cls })
    }
  }
  return out
}

const commitParticles = (samples: Sample[]) => {
  // Deterministic pseudo-random seed per particle (raster order), then sort by class.
  const seeds = samples.map((s, i) => {
    const v = Math.sin(i * 12.9898 + s.x * 0.17 + s.y * 0.31) * 43758.5453
    return v - Math.floor(v)
  })
  const order = samples.map((_, i) => i).sort((a, b) => samples[a]!.cls - samples[b]!.cls || a - b)

  count = samples.length
  hx = new Float32Array(count)
  hy = new Float32Array(count)
  px = new Float32Array(count)
  py = new Float32Array(count)
  vx = new Float32Array(count)
  vy = new Float32Array(count)
  seed = new Float32Array(count)
  disp = new Float32Array(count)
  clsOf = new Uint8Array(count)
  flyU = new Float32Array(count)
  flyV = new Float32Array(count)
  flyDelay = new Float32Array(count)
  flySway = new Float32Array(count)
  flyLift = new Float32Array(count)
  awake = new Int32Array(count)
  isAwake = new Uint8Array(count)
  awakeCount = 0
  classStart.fill(count)
  for (let k = count - 1; k >= 0; k--) {
    const i = order[k]!
    const s = samples[i]!
    hx[k] = px[k] = s.x
    hy[k] = py[k] = s.y
    seed[k] = seeds[i]!
    clsOf[k] = s.cls
    classStart[s.cls] = k
  }
  for (let c = CLASSES - 1; c >= 0; c--) classStart[c] = Math.min(classStart[c]!, classStart[c + 1]!)

  const bw = Math.max(1, logoBox.width)
  const bh = Math.max(1, logoBox.height)
  for (let k = 0; k < count; k++) {
    const sd = seed[k]!
    flyU[k] = (hx[k]! - logoBox.x) / bw
    flyV[k] = (hy[k]! - logoBox.y) / bh
    flyDelay[k] = sd * 0.3
    flySway[k] = Math.sin(sd * 21) * fontSize * 0.35
    flyLift[k] = fontSize * (0.25 + sd * 0.35)
  }

  // Spatial grid over home positions, cell = physics radius.
  gridCell = Math.max(4, fontSize * 0.42)
  gridX0 = inkBounds.left
  gridY0 = inkBounds.top
  gridCols = Math.max(1, Math.ceil((inkBounds.right - inkBounds.left) / gridCell) + 1)
  gridRows = Math.max(1, Math.ceil((inkBounds.bottom - inkBounds.top) / gridCell) + 1)
  const cellOf = new Int32Array(count)
  gridStart = new Int32Array(gridCols * gridRows + 1)
  for (let k = 0; k < count; k++) {
    const cx = Math.min(gridCols - 1, Math.max(0, Math.floor((hx[k]! - gridX0) / gridCell)))
    const cy = Math.min(gridRows - 1, Math.max(0, Math.floor((hy[k]! - gridY0) / gridCell)))
    const c = cy * gridCols + cx
    cellOf[k] = c
    gridStart[c + 1]!++
  }
  for (let c = 0; c < gridCols * gridRows; c++) gridStart[c + 1]! += gridStart[c]!
  const fillPos = gridStart.slice(0, gridCols * gridRows)
  gridItems = new Int32Array(count)
  for (let k = 0; k < count; k++) gridItems[fillPos[cellOf[k]!]!++] = k

  bucketLists = Array.from({ length: CLASSES * BUCKETS }, () => new Int32Array(count))
  uploadGL()

  window.requestAnimationFrame(() => {
    draw()
    if (!hasEmittedReady) {
      hasEmittedReady = true
      emit('ready')
    }
  })
}

// ─── Hover simulation ───────────────────────────────────────────────────────

/** Wake every particle whose home is within r of (x, y). */
const wakeAround = (x: number, y: number, r: number) => {
  const r2 = r * r
  const c0 = Math.max(0, Math.floor((x - r - gridX0) / gridCell))
  const c1 = Math.min(gridCols - 1, Math.floor((x + r - gridX0) / gridCell))
  const r0 = Math.max(0, Math.floor((y - r - gridY0) / gridCell))
  const r1 = Math.min(gridRows - 1, Math.floor((y + r - gridY0) / gridCell))
  for (let cy = r0; cy <= r1; cy++) {
    for (let cx = c0; cx <= c1; cx++) {
      const c = cy * gridCols + cx
      for (let j = gridStart[c]!; j < gridStart[c + 1]!; j++) {
        const k = gridItems[j]!
        if (isAwake[k]) continue
        const dx = hx[k]! - x
        const dy = hy[k]! - y
        if (dx * dx + dy * dy < r2) {
          isAwake[k] = 1
          awake[awakeCount++] = k
        }
      }
    }
  }
}

const tick = () => {
  rafId = 0
  const radius = fontSize * 0.42
  const r2 = radius * radius
  const hoverR = fontSize * 0.56
  const hoverR2 = hoverR * hoverR
  const force = fontSize * 0.045
  const spring = 0.085
  const damp = 0.78
  const invDispNorm = 1 / Math.max(12, fontSize * 0.22)

  if (pointerActive) wakeAround(pointerX, pointerY, hoverR)

  let n = 0
  for (let a = 0; a < awakeCount; a++) {
    const k = awake[a]!
    let x = px[k]!
    let y = py[k]!
    let vxk = vx[k]!
    let vyk = vy[k]!
    if (pointerActive) {
      const dx = x - pointerX
      const dy = y - pointerY
      const d2 = dx * dx + dy * dy
      if (d2 < r2 && d2 > 0.01) {
        const d = Math.sqrt(d2)
        const q = 1 - d / radius
        const f = (q * q * force) / d
        vxk += dx * f
        vyk += dy * f
      }
    }
    const hxk = hx[k]!
    const hyk = hy[k]!
    vxk = (vxk + (hxk - x) * spring) * damp
    vyk = (vyk + (hyk - y) * spring) * damp
    x += vxk
    y += vyk
    const ox = x - hxk
    const oy = y - hyk
    disp[k] = Math.sqrt(ox * ox + oy * oy) * invDispNorm

    // Settled and not under the pointer: snap home and sleep.
    let inZone = false
    if (pointerActive) {
      const zx = hxk - pointerX
      const zy = hyk - pointerY
      inZone = zx * zx + zy * zy < hoverR2
    }
    if (!inZone && Math.abs(ox) <= 0.25 && Math.abs(oy) <= 0.25 && Math.abs(vxk) <= 0.1 && Math.abs(vyk) <= 0.1) {
      px[k] = hxk
      py[k] = hyk
      vx[k] = 0
      vy[k] = 0
      disp[k] = 0
      isAwake[k] = 0
      continue
    }
    px[k] = x
    py[k] = y
    vx[k] = vxk
    vy[k] = vyk
    awake[n++] = k
  }
  awakeCount = n

  draw()
  if (pointerActive || awakeCount > 0) rafId = window.requestAnimationFrame(tick)
}

const startLoop = () => {
  if (rafId || reducedMotion.value) return
  rafId = window.requestAnimationFrame(tick)
}

// ─── Drawing ────────────────────────────────────────────────────────────────

const clearCanvas = (ctx: CanvasRenderingContext2D) => {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)
}

/** Resting / hover state: the crisp pre-rendered mark, with particles where it is disturbed. */
const drawRest = (ctx: CanvasRenderingContext2D) => {
  clearCanvas(ctx)
  if (solidOff) ctx.drawImage(solidOff, 0, 0, width, height)
  canvasClear = false
  if (pointerActive) {
    lastHoverX = pointerX
    lastHoverY = pointerY
  }
  if (!awakeCount) {
    clearGL()
    return
  }

  const hoverR = fontSize * 0.56
  const hoverR2 = hoverR * hoverR
  bucketLen.fill(0)
  let any = false
  for (let a = 0; a < awakeCount; a++) {
    const k = awake[a]!
    const d = disp[k]!
    let show = d > 0.025
    if (!show && pointerActive) {
      const dx = hx[k]! - lastHoverX
      const dy = hy[k]! - lastHoverY
      show = dx * dx + dy * dy < hoverR2
    }
    if (!show) continue
    any = true
    const bi = d <= 0.05 ? 0 : Math.min(BUCKETS - 1, 1 + Math.floor(Math.min(0.999, d) * (BUCKETS - 1)))
    const g = clsOf[k]! * BUCKETS + bi
    bucketLists[g]![bucketLen[g]!++] = k
  }
  if (!any) {
    clearGL()
    return
  }

  // Erase the solid mark where particles are active so nothing ghosts behind them.
  if (solidOff && lastHoverX > -9000) {
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    const grad = ctx.createRadialGradient(lastHoverX, lastHoverY, hoverR * 0.86, lastHoverX, lastHoverY, hoverR)
    grad.addColorStop(0, 'rgba(0, 0, 0, 1)')
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(lastHoverX, lastHoverY, hoverR, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  if (glLayer) {
    const { gl, hover, hoverVao, hoverBuf, hu } = glLayer
    let n = 0
    for (let g = 0; g < CLASSES * BUCKETS; g++) {
      const list = bucketLists[g]!
      const len = bucketLen[g]!
      for (let j = 0; j < len; j++) {
        const k = list[j]!
        const o = n * GL_HOVER_STRIDE
        hoverData[o] = px[k]!
        hoverData[o + 1] = py[k]!
        hoverData[o + 2] = disp[k]!
        hoverData[o + 3] = clsOf[k]!
        n++
      }
    }
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(hover)
    gl.uniform1f(hu.uPs ?? null, particleSize)
    gl.bindBuffer(gl.ARRAY_BUFFER, hoverBuf)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, hoverData, 0, n * GL_HOVER_STRIDE)
    gl.bindVertexArray(hoverVao)
    gl.drawArrays(gl.POINTS, 0, n)
    gl.bindVertexArray(null)
    glDirty = true
    return
  }

  for (let g = 0; g < CLASSES * BUCKETS; g++) {
    const len = bucketLen[g]!
    if (!len) continue
    const list = bucketLists[g]!
    const b = g % BUCKETS
    const [base, hi] = colors[Math.floor(g / BUCKETS)]!
    const t = b === 0 ? 0 : b / (BUCKETS - 1)
    const s = particleSize * (1 + t * 0.22)
    const hs = s * 0.5
    ctx.fillStyle = mix(base, hi, t)
    ctx.beginPath()
    for (let j = 0; j < len; j++) {
      const k = list[j]!
      ctx.rect(px[k]! - hs, py[k]! - hs, s, s)
    }
    ctx.fill()
  }
}

/** Clears the 2D canvas once (the scroll states draw only on the GL layer). */
const clear2DOnce = (ctx: CanvasRenderingContext2D) => {
  if (canvasClear) return
  clearCanvas(ctx)
  canvasClear = true
}

const drawScrollGL = (mode: 0 | 1, t: number, fly?: { tl: [number, number]; a: [number, number]; b: [number, number]; endScale: number }) => {
  if (!glLayer) return
  const { gl, scroll, scrollVao, u } = glLayer
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.useProgram(scroll)
  gl.uniform1f(u.uMode ?? null, mode)
  gl.uniform1f(u.uT ?? null, t)
  gl.uniform1f(u.uPs ?? null, particleSize)
  gl.uniform1f(u.uFont ?? null, fontSize)
  if (fly) {
    gl.uniform2f(u.uTL ?? null, fly.tl[0], fly.tl[1])
    gl.uniform2f(u.uA ?? null, fly.a[0], fly.a[1])
    gl.uniform2f(u.uB ?? null, fly.b[0], fly.b[1])
    gl.uniform1f(u.uEndScale ?? null, fly.endScale)
  }
  gl.bindVertexArray(scrollVao)
  gl.drawArrays(gl.POINTS, 0, count)
  gl.bindVertexArray(null)
  glDirty = true
}

/** Scroll evaporation (no flyTo): particles drift up and fade. */
const drawEvaporate = (ctx: CanvasRenderingContext2D, e: number) => {
  if (glLayer) {
    clear2DOnce(ctx)
    drawScrollGL(0, e)
    return
  }
  clearCanvas(ctx)
  canvasClear = false
  const size = particleSize * (1 - e * 0.42)
  const maxLift = fontSize * 1.15
  const baseAlpha = 1 - Math.max(0, (e - 0.15) / 0.85)
  bucketLen.fill(0)
  for (let k = 0; k < count; k++) {
    const le = Math.min(1, Math.max(0, (e - seed[k]! * 0.22) / 0.78))
    if (le >= 0.99) continue
    const g = clsOf[k]! * BUCKETS + Math.min(BUCKETS - 1, Math.floor(le * BUCKETS))
    bucketLists[g]![bucketLen[g]!++] = k
  }
  for (let g = 0; g < CLASSES * BUCKETS; g++) {
    const len = bucketLen[g]!
    if (!len) continue
    const list = bucketLists[g]!
    const b = g % BUCKETS
    const [base, hi] = colors[Math.floor(g / BUCKETS)]!
    const tEvap = (b + 0.5) / BUCKETS
    const s = size * (1 - tEvap * 0.35)
    const hs = s * 0.5
    ctx.globalAlpha = Math.max(0, Math.min(1, (1 - tEvap) * baseAlpha))
    ctx.fillStyle = mix(base, hi, Math.min(1, tEvap * 0.5))
    ctx.beginPath()
    for (let j = 0; j < len; j++) {
      const k = list[j]!
      const sd = seed[k]!
      const le = Math.min(1, Math.max(0, (e - sd * 0.22) / 0.78))
      const lift = Math.pow(le, 1.35) * maxLift * (0.55 + sd * 0.85)
      const driftX = Math.sin(sd * 18.0 + le * 4.5) * le * fontSize * 0.22
      ctx.rect(px[k]! + driftX - hs, py[k]! - lift - hs, s, s)
    }
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

/**
 * Affine map from this component's local (canvas) space to the screen, read
 * from three zero-size probes at its corners, so it stays exact while an
 * ancestor is translated, scaled or rotated by the scroll animation.
 */
const readLocalToScreen = () => {
  const a = probeTL.value?.getBoundingClientRect()
  const b = probeTR.value?.getBoundingClientRect()
  const c = probeBL.value?.getBoundingClientRect()
  if (!a || !b || !c || !width || !height) return null
  return {
    ox: a.left,
    oy: a.top,
    ux: (b.left - a.left) / width,
    uy: (b.top - a.top) / width,
    vx: (c.left - a.left) / height,
    vy: (c.top - a.top) / height,
  }
}

/** Scroll hand-off: particles travel into the flyTo element and shrink away as they land. */
const drawFly = (ctx: CanvasRenderingContext2D, e: number): boolean => {
  // The target is fixed-position chrome: measure it once (and again after a resize).
  if (!targetRect || targetRect.width < 1) {
    targetRect = props.flyTo ? document.querySelector(props.flyTo)?.getBoundingClientRect() ?? null : null
  }
  const target = targetRect
  const m = readLocalToScreen()
  if (!target || !m || target.width < 1) return false
  const det = m.ux * m.vy - m.vx * m.uy
  if (Math.abs(det) < 1e-6) return false
  const toLocal = (sx: number, sy: number): [number, number] => {
    const dx = sx - m.ox
    const dy = sy - m.oy
    return [(dx * m.vy - dy * m.vx) / det, (dy * m.ux - dx * m.uy) / det]
  }
  const [tlx, tly] = toLocal(target.left, target.top)
  const [trx, try_] = toLocal(target.right, target.top)
  const [blx, bly] = toLocal(target.left, target.bottom)
  const ax = trx - tlx
  const ay = try_ - tly
  const bx = blx - tlx
  const by = bly - tly
  const endScale = Math.max(0.05, Math.hypot(ax, ay) / Math.max(1, logoBox.width)) - 1
  const flyT = Math.min(1, e / FLY_END)

  if (glLayer) {
    clear2DOnce(ctx)
    drawScrollGL(1, flyT, { tl: [tlx, tly], a: [ax, ay], b: [bx, by], endScale })
    return true
  }

  clearCanvas(ctx)
  canvasClear = false
  const ps = particleSize

  // One fill per colour class (particles are sorted by class).
  for (let c = 0; c < CLASSES; c++) {
    const k0 = classStart[c]!
    const k1 = classStart[c + 1]!
    if (k0 >= k1) continue
    ctx.fillStyle = classFill[c]!
    ctx.beginPath()
    for (let k = k0; k < k1; k++) {
      let t = (flyT - flyDelay[k]!) / 0.7
      if (t >= 1) continue
      if (t < 0) t = 0
      // ease in-out cubic
      t = t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2
      if (t >= 0.999) continue
      const u = flyU[k]!
      const v = flyV[k]!
      const h0x = hx[k]!
      const h0y = hy[k]!
      // sin(pi t) ~ 4t(1-t): same arc shape, no trig per particle per frame
      const arc = 4 * t * (1 - t)
      const x = h0x + (tlx + u * ax + v * bx - h0x) * t + flySway[k]! * arc
      const y = h0y + (tly + u * ay + v * by - h0y) * t - flyLift[k]! * arc
      // Grow mid-flight, shrink to the header's scale, and vanish over the last 18%.
      const land = t > 0.82 ? (1 - t) / 0.18 : 1
      const sz = ps * (1 + endScale * t) * (1 + arc * 0.35) * land
      const hs = sz * 0.5
      ctx.rect(x - hs, y - hs, sz, sz)
    }
    ctx.fill()
  }
  return true
}

const draw = () => {
  const canvas = canvasRef.value
  if (!canvas || !width || !height) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const e = Math.min(1, Math.max(0, evap))
  const flying = !!props.flyTo && props.logo
  if (e >= 0.995 || (flying && e >= FLY_END)) {
    // Fully gone: clear once, then stay idle.
    clear2DOnce(ctx)
    clearGL()
    return
  }
  if (e < 0.005) {
    drawRest(ctx)
    return
  }
  if (flying && drawFly(ctx, e)) return
  drawEvaporate(ctx, e)
}

const scheduleDraw = () => {
  if (rafId || evapRafId) return
  evapRafId = window.requestAnimationFrame(() => {
    evapRafId = 0
    draw()
  })
}

/** Push scroll progress without a parent re-render. */
const setEvaporate = (value: number) => {
  if (value === evap) return
  evap = value
  if (evap > 0.35) pointerActive = false
  scheduleDraw()
}

defineExpose({ setEvaporate })

watch(
  () => props.evaporate,
  (v) => setEvaporate(v),
)

// ─── Pointer ────────────────────────────────────────────────────────────────

const toLocal = (e: PointerEvent): [number, number] | null => {
  const wrap = wrapRef.value
  if (!wrap) return null
  const r = wrap.getBoundingClientRect()
  return [e.clientX - r.left, e.clientY - r.top]
}

const inInk = (x: number, y: number) =>
  x >= inkBounds.left && x <= inkBounds.right && y >= inkBounds.top && y <= inkBounds.bottom

const onPointerMove = (e: PointerEvent) => {
  if (reducedMotion.value || evap > 0.35) {
    pointerActive = false
    return
  }
  const pt = toLocal(e)
  if (!pt) return
  if (!inInk(pt[0], pt[1])) {
    if (pointerActive) {
      pointerActive = false
      startLoop()
    }
    return
  }
  pointerX = pt[0]
  pointerY = pt[1]
  pointerActive = true
  startLoop()
}

const onPointerLeave = () => {
  pointerActive = false
  startLoop()
}

const onClick = (e: PointerEvent) => {
  if (reducedMotion.value || evap > 0.35) return
  const pt = toLocal(e)
  if (!pt) return
  const [lx, ly] = pt
  if (!inInk(lx, ly)) return

  const pulseR = fontSize * 0.75
  wakeAround(lx, ly, pulseR + fontSize * 0.1)
  for (let a = 0; a < awakeCount; a++) {
    const k = awake[a]!
    const dx = px[k]! - lx
    const dy = py[k]! - ly
    const d = Math.sqrt(dx * dx + dy * dy)
    if (d < pulseR && d > 0.5) {
      const f = ((1 - d / pulseR) * (fontSize * 0.14)) / d
      vx[k]! += dx * f
      vy[k]! += dy * f
    }
  }
  startLoop()
}

// ─── Lifecycle ──────────────────────────────────────────────────────────────

const onWindowResize = () => {
  targetRect = null
}

onMounted(() => {
  const wrap = wrapRef.value
  if (!wrap) return

  glLayer = initGL()
  glCanvasRef.value?.addEventListener('webglcontextlost', onGLLost)
  const init = () => buildParticles()
  if (props.logo) {
    init()
  } else if (document.fonts) {
    const cs = getComputedStyle(wrap)
    const family = cs.fontFamily || '"Inter Variable", Inter, sans-serif'
    document.fonts
      .load(`${props.fontWeight} 100px ${family}`, props.text)
      .then(init, init)
  } else {
    init()
  }

  resizeObserver = new ResizeObserver(() => {
    const r = wrap.getBoundingClientRect()
    if (Math.round(r.width) === width && Math.round(r.height) === height) return
    targetRect = null
    buildParticles()
  })
  resizeObserver.observe(wrap)
  window.addEventListener('resize', onWindowResize, { passive: true })
})

onUnmounted(() => {
  if (rafId) window.cancelAnimationFrame(rafId)
  if (evapRafId) window.cancelAnimationFrame(evapRafId)
  rafId = 0
  evapRafId = 0
  resizeObserver?.disconnect()
  resizeObserver = null
  window.removeEventListener('resize', onWindowResize)
  glCanvasRef.value?.removeEventListener('webglcontextlost', onGLLost)
  glLayer?.gl.getExtension('WEBGL_lose_context')?.loseContext()
  glLayer = null
})
</script>

<template>
  <div
    ref="wrapRef"
    class="particle-wordmark"
    role="img"
    :aria-label="props.logo ? 'The Bored Lab' : props.text"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
    @click="onClick"
  >
    <canvas
      ref="canvasRef"
      class="particle-wordmark__canvas"
      aria-hidden="true"
    />
    <canvas
      ref="glCanvasRef"
      class="particle-wordmark__canvas"
      aria-hidden="true"
    />
    <template v-if="props.flyTo">
      <span ref="probeTL" class="particle-wordmark__probe" style="left: 0; top: 0" aria-hidden="true" />
      <span ref="probeTR" class="particle-wordmark__probe" style="right: 0; top: 0" aria-hidden="true" />
      <span ref="probeBL" class="particle-wordmark__probe" style="left: 0; bottom: 0" aria-hidden="true" />
    </template>
  </div>
</template>

<style scoped>
.particle-wordmark {
  font-family: var(--font-sans);
  font-size: min(18vw, 30vh);
  font-weight: 900;
  inset: 0;
  letter-spacing: -0.055em;
  position: absolute;
  touch-action: pan-y;
  user-select: none;
  z-index: 3;
}

.particle-wordmark__probe {
  height: 0;
  pointer-events: none;
  position: absolute;
  width: 0;
}

.particle-wordmark__canvas {
  display: block;
  height: 100%;
  left: 0;
  position: absolute;
  top: 0;
  width: 100%;
}
</style>
