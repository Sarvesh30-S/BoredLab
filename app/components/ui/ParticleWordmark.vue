<script setup lang="ts">
import { drawLogo, heroLogoRect, LOGO_BOX_SPAN, LOGO_COLORS, LOGO_VIEWBOX, logoBoxGradient, type LogoPart } from '~/data/brand-logo'

/**
 * ParticleWordmark: The Bored Lab logo in the hero, which breaks into small
 * squares under the pointer, tints towards the accent colour, bursts on click
 * and springs back into the crisp mark.
 *
 * How it draws (one WebGL2 canvas, cropped to the logo and its scatter margin):
 *   1. the crisp logo, a texture copied 1:1 to device pixels;
 *   2. an eraser square over the home of every displaced particle, so only the
 *      pieces that really left are missing from the mark;
 *   3. the displaced particles themselves.
 *
 * What keeps it cheap:
 * - A spatial grid finds the particles near the pointer; only those "awake"
 *   ones are simulated, and they go back to sleep once home.
 * - Nothing runs at rest, nor while the pointer holds still and the particles
 *   around it have settled.
 * - Pointer events only store coordinates; layout is read once per frame.
 * - The simulation steps at a fixed 60 Hz and is interpolated when drawn, so it
 *   moves at the same speed, and smoothly, on 60, 120 and 144 Hz screens.
 *
 * Without WebGL2 (or while its context is lost) this draws nothing and says so
 * through `ready` / `lost`: the parent keeps showing the static logo.
 */
const props = withDefaults(
  defineProps<{
    color?: string
    /** The Lab box runs from accentColor to accentEndColor. */
    accentColor?: string
    accentEndColor?: string
    logoInk?: string
  }>(),
  {
    color: LOGO_COLORS.paper,
    accentColor: LOGO_COLORS.boxFrom,
    accentEndColor: LOGO_COLORS.boxTo,
    logoInk: LOGO_COLORS.ink,
  },
)

const emit = defineEmits<{
  ready: []
  lost: []
}>()

const { reducedMotion } = useReducedMotion()

const wrapRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)

// ─── Particle state (struct of arrays, in stage pixels) ─────────────────────

let count = 0
let hx = new Float32Array(0)
let hy = new Float32Array(0)
let px = new Float32Array(0)
let py = new Float32Array(0)
let vx = new Float32Array(0)
let vy = new Float32Array(0)
let clsOf = new Uint8Array(0)

let awake = new Int32Array(0)
let awakeCount = 0
let isAwake = new Uint8Array(0)

// Spatial grid (CSR) over home positions
let gridCell = 1
let gridCols = 0
let gridRows = 0
let gridStart = new Int32Array(0)
let gridItems = new Int32Array(0)

let stageW = 0
let stageH = 0
let dpr = 1
let fontSize = 180
let step = 3
/** Hover zone, in stage pixels. */
let ink = { left: 0, right: 0, top: 0, bottom: 0 }

// ─── Pointer ────────────────────────────────────────────────────────────────

let clientX = 0
let clientY = 0
let pointerOver = false
let pointerActive = false
let pointerX = 0
let pointerY = 0
/** Where the pointer was at the previous step: it pushes along the whole path. */
let fromX = 0
let fromY = 0

// ─── WebGL2 ─────────────────────────────────────────────────────────────────

const STRIDE = 6 // x, y, displacement, class, home x, home y

const VERT_MARK = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0);
}`

const FRAG_MARK = `#version 300 es
precision highp float;
uniform sampler2D uMark;
out vec4 outColor;
void main() { outColor = texelFetch(uMark, ivec2(gl_FragCoord.xy), 0); }`

const VERT_PIECE = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aState;
layout(location = 1) in vec2 aHome;
uniform vec4 uRegion;
uniform float uDpr;
uniform float uStep;
uniform bool uErase;
uniform vec3 uBase[3];
uniform vec3 uHi[3];
uniform vec3 uBoxEnd;
uniform vec2 uBoxSpan;
out vec3 vColor;
out float vSize;
out float vPoint;
void main() {
  int cls = int(aState.w + 0.5);
  float d = aState.z;
  float t = min(1.0, d + 0.25) * smoothstep(0.015, 0.12, d);
  // The eraser grows past its cell so the mark's anti-aliased rim goes too.
  // Pieces overlap while they are still nearly in place, so no grid shows.
  float size = uErase
    ? uStep * (1.0 + smoothstep(0.01, 0.1, d))
    : mix(uStep + 1.0, uStep * 1.02, smoothstep(0.0, 0.35, d)) * (1.0 + t * 0.22);
  vec2 clip = ((uErase ? aHome : aState.xy) - uRegion.xy) / uRegion.zw * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  vSize = size * uDpr;
  // Pad the point so the square's anti-aliased edge fits inside it.
  vPoint = ceil(vSize) + 2.0;
  gl_PointSize = vPoint;
  // A piece of the box carries the gradient colour of its home.
  float along = clamp((aHome.x - uBoxSpan.x) / (uBoxSpan.y - uBoxSpan.x), 0.0, 1.0);
  vec3 base = cls == 1 ? mix(uBase[1], uBoxEnd, along) : uBase[cls];
  vColor = mix(base, uHi[cls], t);
}`

const FRAG_PIECE = `#version 300 es
precision highp float;
in vec3 vColor;
in float vSize;
in float vPoint;
out vec4 outColor;
void main() {
  vec2 d = abs(gl_PointCoord - 0.5) * vPoint;
  vec2 c = clamp(vSize * 0.5 + 0.5 - d, 0.0, 1.0);
  float a = c.x * c.y;
  outColor = vec4(vColor * a, a);
}`

interface Layer {
  gl: WebGL2RenderingContext
  mark: WebGLProgram
  piece: WebGLProgram
  markVao: WebGLVertexArrayObject
  pieceVao: WebGLVertexArrayObject
  buffer: WebGLBuffer
  uErase: WebGLUniformLocation | null
}

let layer: Layer | null = null
let pieces = new Float32Array(0)

const buildProgram = (gl: WebGL2RenderingContext, vert: string, frag: string): WebGLProgram | null => {
  const prog = gl.createProgram()
  if (!prog) return null
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    gl.attachShader(prog, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(prog)
  if (gl.getProgramParameter(prog, gl.LINK_STATUS)) return prog
  if (!gl.isContextLost()) console.warn('[ParticleWordmark]', gl.getProgramInfoLog(prog))
  return null
}

const createLayer = (): Layer | null => {
  const gl = canvasRef.value?.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  })
  if (!gl) return null
  const mark = buildProgram(gl, VERT_MARK, FRAG_MARK)
  const piece = buildProgram(gl, VERT_PIECE, FRAG_PIECE)
  const markVao = gl.createVertexArray()
  const pieceVao = gl.createVertexArray()
  const buffer = gl.createBuffer()
  if (!mark || !piece || !markVao || !pieceVao || !buffer) return null

  gl.bindVertexArray(pieceVao)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, STRIDE * 4, 0)
  gl.enableVertexAttribArray(1)
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, STRIDE * 4, 16)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  return { gl, mark, piece, markVao, pieceVao, buffer, uErase: gl.getUniformLocation(piece, 'uErase') }
}

// ─── Build ──────────────────────────────────────────────────────────────────

const LOGO_CLASS: Record<LogoPart, number> = { word: 0, box: 1, lab: 2 }

const hexToRgb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

const build = () => {
  const wrap = wrapRef.value
  const canvas = canvasRef.value
  if (!layer || !wrap || !canvas) return
  const w = Math.round(wrap.clientWidth)
  const h = Math.round(wrap.clientHeight)
  if (w < 16 || h < 8) return
  stageW = w
  stageH = h
  dpr = Math.min(window.devicePixelRatio || 1, 2)

  const logo = heroLogoRect(w, h)
  fontSize = logo.height * 0.85
  // ~10k particles on desktop, a fine 2px grid on phones
  step = w < 768 ? 2 : Math.max(3, Math.round(fontSize / 72))
  const pad = fontSize * 0.25
  ink = {
    left: logo.x - pad,
    right: logo.x + logo.width + pad,
    top: logo.y - pad,
    bottom: logo.y + logo.height + pad,
  }

  // The canvas covers the logo plus the furthest a particle can fly, snapped to
  // whole device pixels so the resting mark stays sharp at any display scale.
  const reach = fontSize * 0.7
  const x0 = Math.floor(Math.max(0, logo.x - reach) * dpr)
  const y0 = Math.floor(Math.max(0, logo.y - reach) * dpr)
  const cw = Math.ceil(Math.min(w, logo.x + logo.width + reach) * dpr) - x0
  const ch = Math.ceil(Math.min(h, logo.y + logo.height + reach) * dpr) - y0
  canvas.width = cw
  canvas.height = ch
  canvas.style.left = `${x0 / dpr}px`
  canvas.style.top = `${y0 / dpr}px`
  canvas.style.width = `${cw / dpr}px`
  canvas.style.height = `${ch / dpr}px`

  // The crisp mark, at device resolution.
  const crisp = document.createElement('canvas')
  crisp.width = cw
  crisp.height = ch
  const cctx = crisp.getContext('2d')
  // A mask with one pure channel per part, to sort each sample by colour.
  const mx = Math.floor(logo.x)
  const my = Math.floor(logo.y)
  const mask = document.createElement('canvas')
  mask.width = Math.ceil(logo.width) + 2
  mask.height = Math.ceil(logo.height) + 2
  const mctx = mask.getContext('2d', { willReadFrequently: true })
  if (!cctx || !mctx) return
  const paint: Record<LogoPart, string | CanvasGradient> = { word: props.color, box: logoBoxGradient(cctx), lab: props.logoInk }
  drawLogo(cctx, logo.x * dpr - x0, logo.y * dpr - y0, logo.width * dpr, (part) => paint[part])
  const channel: Record<LogoPart, string> = { word: '#ff0000', box: '#00ff00', lab: '#0000ff' }
  drawLogo(mctx, logo.x - mx, logo.y - my, logo.width, (part) => channel[part])

  const img = mctx.getImageData(0, 0, mask.width, mask.height).data
  const xs: number[] = []
  const ys: number[] = []
  const cs: number[] = []
  for (let y = 0; y < mask.height; y += step) {
    for (let x = 0; x < mask.width; x += step) {
      const o = (y * mask.width + x) * 4
      if (img[o + 3]! <= 110) continue
      const r = img[o]!
      const g = img[o + 1]!
      const b = img[o + 2]!
      // Centre of the sampled pixel
      xs.push(mx + x + 0.5)
      ys.push(my + y + 0.5)
      cs.push(b >= r && b >= g ? LOGO_CLASS.lab : g >= r ? LOGO_CLASS.box : LOGO_CLASS.word)
    }
  }
  count = xs.length
  hx = Float32Array.from(xs)
  hy = Float32Array.from(ys)
  px = hx.slice()
  py = hy.slice()
  vx = new Float32Array(count)
  vy = new Float32Array(count)
  clsOf = Uint8Array.from(cs)
  awake = new Int32Array(count)
  isAwake = new Uint8Array(count)
  awakeCount = 0
  buildGrid()

  const { gl, mark, piece, buffer } = layer
  gl.viewport(0, 0, cw, ch)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, crisp)
  pieces = new Float32Array(count * STRIDE)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, pieces.byteLength, gl.STREAM_DRAW)
  gl.useProgram(mark)
  gl.uniform1i(gl.getUniformLocation(mark, 'uMark'), 0)
  gl.useProgram(piece)
  gl.uniform4f(gl.getUniformLocation(piece, 'uRegion'), x0 / dpr, y0 / dpr, cw / dpr, ch / dpr)
  gl.uniform1f(gl.getUniformLocation(piece, 'uDpr'), dpr)
  gl.uniform1f(gl.getUniformLocation(piece, 'uStep'), step)
  const paper = hexToRgb(props.color)
  const accent = hexToRgb(props.accentColor)
  gl.uniform3fv(gl.getUniformLocation(piece, 'uBase'), [...paper, ...accent, ...hexToRgb(props.logoInk)])
  gl.uniform3fv(gl.getUniformLocation(piece, 'uHi'), [...accent, ...paper, ...accent])
  gl.uniform3fv(gl.getUniformLocation(piece, 'uBoxEnd'), hexToRgb(props.accentEndColor))
  gl.uniform2f(
    gl.getUniformLocation(piece, 'uBoxSpan'),
    logo.x + (LOGO_BOX_SPAN.x0 - LOGO_VIEWBOX.x) * logo.scale,
    logo.x + (LOGO_BOX_SPAN.x1 - LOGO_VIEWBOX.x) * logo.scale,
  )

  draw(1)
  emit('ready')
}

const cellX = (x: number) => Math.min(gridCols - 1, Math.max(0, Math.floor((x - ink.left) / gridCell)))
const cellY = (y: number) => Math.min(gridRows - 1, Math.max(0, Math.floor((y - ink.top) / gridCell)))

const buildGrid = () => {
  gridCell = Math.max(4, fontSize * 0.21)
  gridCols = Math.ceil((ink.right - ink.left) / gridCell) + 1
  gridRows = Math.ceil((ink.bottom - ink.top) / gridCell) + 1
  const cells = gridCols * gridRows
  gridStart = new Int32Array(cells + 1)
  const cellOf = new Int32Array(count)
  for (let k = 0; k < count; k++) {
    const c = cellY(hy[k]!) * gridCols + cellX(hx[k]!)
    cellOf[k] = c
    gridStart[c + 1]!++
  }
  for (let c = 0; c < cells; c++) gridStart[c + 1]! += gridStart[c]!
  const next = gridStart.slice(0, cells)
  gridItems = new Int32Array(count)
  for (let k = 0; k < count; k++) gridItems[next[cellOf[k]!]!++] = k
}

// ─── Simulation ─────────────────────────────────────────────────────────────

const STEP_MS = 1000 / 60
const SPRING = 0.085
const DAMP = 0.78

/** Squared distance from (x, y) to the pointer's path; the nearest point lands in nearX / nearY. */
let nearX = 0
let nearY = 0
const pathDistance2 = (x: number, y: number): number => {
  const sx = pointerX - fromX
  const sy = pointerY - fromY
  const len2 = sx * sx + sy * sy
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((x - fromX) * sx + (y - fromY) * sy) / len2)) : 1
  nearX = fromX + sx * t
  nearY = fromY + sy * t
  return (x - nearX) * (x - nearX) + (y - nearY) * (y - nearY)
}

/** Wake every particle whose home is within r of the pointer's path. */
const wakePath = (r: number) => {
  const r2 = r * r
  const c0 = cellX(Math.min(fromX, pointerX) - r)
  const c1 = cellX(Math.max(fromX, pointerX) + r)
  const r0 = cellY(Math.min(fromY, pointerY) - r)
  const r1 = cellY(Math.max(fromY, pointerY) + r)
  for (let cy = r0; cy <= r1; cy++) {
    // Cells of a row are contiguous, so a row is one range.
    const end = gridStart[cy * gridCols + c1 + 1]!
    for (let j = gridStart[cy * gridCols + c0]!; j < end; j++) {
      const k = gridItems[j]!
      if (isAwake[k] || pathDistance2(hx[k]!, hy[k]!) >= r2) continue
      isAwake[k] = 1
      awake[awakeCount++] = k
    }
  }
}

/** One 60 Hz step. Returns true while anything still moves. */
const simulate = (): boolean => {
  const radius = fontSize * 0.42
  const r2 = radius * radius
  const force = fontSize * 0.045
  if (pointerActive) wakePath(radius)

  let moving = false
  let n = 0
  for (let a = 0; a < awakeCount; a++) {
    const k = awake[a]!
    let x = px[k]!
    let y = py[k]!
    let vxk = vx[k]!
    let vyk = vy[k]!
    let pushed = false
    if (pointerActive) {
      const d2 = pathDistance2(x, y)
      if (d2 < r2 && d2 > 0.01) {
        pushed = true
        const d = Math.sqrt(d2)
        const q = 1 - d / radius
        const f = (q * q * force) / d
        vxk += (x - nearX) * f
        vyk += (y - nearY) * f
      }
    }
    const homeX = hx[k]!
    const homeY = hy[k]!
    vxk = (vxk + (homeX - x) * SPRING) * DAMP
    vyk = (vyk + (homeY - y) * SPRING) * DAMP
    x += vxk
    y += vyk
    const speed = Math.abs(vxk) + Math.abs(vyk)

    // Home again and left alone: snap into place and sleep.
    if (!pushed && speed <= 0.12 && Math.abs(x - homeX) <= 0.25 && Math.abs(y - homeY) <= 0.25) {
      px[k] = homeX
      py[k] = homeY
      vx[k] = 0
      vy[k] = 0
      isAwake[k] = 0
      continue
    }
    if (!pushed || speed > 0.05) moving = true
    px[k] = x
    py[k] = y
    vx[k] = vxk
    vy[k] = vyk
    awake[n++] = k
  }
  awakeCount = n
  return moving
}

// ─── Drawing ────────────────────────────────────────────────────────────────

/** `alpha`: how far between the previous step (0) and the latest one (1) to draw. */
const draw = (alpha: number) => {
  if (!layer) return
  const { gl, mark, piece, markVao, pieceVao, uErase } = layer
  const back = 1 - alpha
  const norm = 1 / Math.max(12, fontSize * 0.22)
  let n = 0
  for (let a = 0; a < awakeCount; a++) {
    const k = awake[a]!
    const x = px[k]! - vx[k]! * back
    const y = py[k]! - vy[k]! * back
    const ox = x - hx[k]!
    const oy = y - hy[k]!
    const d2 = ox * ox + oy * oy
    if (d2 < 0.16) continue // still part of the crisp mark
    const o = n++ * STRIDE
    pieces[o] = x
    pieces[o + 1] = y
    pieces[o + 2] = Math.sqrt(d2) * norm
    pieces[o + 3] = clsOf[k]!
    pieces[o + 4] = hx[k]!
    pieces[o + 5] = hy[k]!
  }

  gl.disable(gl.BLEND)
  gl.useProgram(mark)
  gl.bindVertexArray(markVao)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  if (!n) return

  gl.enable(gl.BLEND)
  gl.useProgram(piece)
  gl.bindVertexArray(pieceVao)
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, pieces, 0, n * STRIDE)
  gl.uniform1i(uErase, 1)
  gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA)
  gl.drawArrays(gl.POINTS, 0, n)
  gl.uniform1i(uErase, 0)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.drawArrays(gl.POINTS, 0, n)
}

// ─── Loop ───────────────────────────────────────────────────────────────────

let rafId = 0
let lastTime = 0
let owed = 0
/** Steps since the pointer last moved or clicked. */
let stillSteps = 0
/** After this many the last pieces only creep imperceptibly: hold the frame. */
const HOLD_AFTER = 120

/** Turn the latest pointer event into stage coordinates (the frame's only layout read). */
const readPointer = () => {
  const wrap = wrapRef.value
  if (!pointerOver || !wrap) {
    pointerActive = false
    return
  }
  const r = wrap.getBoundingClientRect()
  const x = clientX - r.left
  const y = clientY - r.top
  const inside = x >= ink.left && x <= ink.right && y >= ink.top && y <= ink.bottom
  if (inside) {
    // Entering the logo: start here, not from where the pointer last left it.
    if (!pointerActive) {
      fromX = x
      fromY = y
    }
    pointerX = x
    pointerY = y
  }
  pointerActive = inside
}

const tick = (now: number) => {
  rafId = 0
  readPointer()
  if (!pointerActive && !awakeCount) {
    lastTime = 0
    return
  }

  const dt = lastTime ? now - lastTime : STEP_MS
  lastTime = now
  let steps = 1
  let alpha = 1
  // A 60 Hz screen gets exactly one step a frame; others are interpolated.
  if (Math.abs(dt - STEP_MS) < 2.5) {
    owed = 0
  } else {
    owed = Math.min(owed + dt, STEP_MS * 3)
    steps = Math.floor(owed / STEP_MS)
    owed -= steps * STEP_MS
    alpha = owed / STEP_MS
  }

  let moving = steps === 0
  for (let s = 0; s < steps; s++) {
    const travelled = pointerX !== fromX || pointerY !== fromY
    stillSteps = travelled || !pointerActive ? 0 : stillSteps + 1
    moving = (simulate() || travelled) && stillSteps < HOLD_AFTER
    fromX = pointerX
    fromY = pointerY
  }
  if (!moving) {
    // Settled: leave this frame on screen until something changes.
    draw(1)
    lastTime = 0
    owed = 0
    return
  }
  draw(alpha)
  rafId = window.requestAnimationFrame(tick)
}

const startLoop = () => {
  if (rafId || !layer || reducedMotion.value) return
  rafId = window.requestAnimationFrame(tick)
}

const onPointerMove = (e: PointerEvent) => {
  clientX = e.clientX
  clientY = e.clientY
  pointerOver = true
  startLoop()
}

const onPointerLeave = () => {
  pointerOver = false
  startLoop()
}

/** A click bursts the particles outward from the pointer. */
const onClick = (e: MouseEvent) => {
  if (!layer || reducedMotion.value) return
  clientX = e.clientX
  clientY = e.clientY
  // A tap clicks after the finger has left: burst once, then let go.
  const hovering = pointerOver
  pointerOver = true
  readPointer()
  pointerOver = hovering
  if (!pointerActive) return
  fromX = pointerX
  fromY = pointerY
  stillSteps = 0
  const burst = fontSize * 0.75
  wakePath(burst)
  for (let a = 0; a < awakeCount; a++) {
    const k = awake[a]!
    const dx = px[k]! - pointerX
    const dy = py[k]! - pointerY
    const d = Math.sqrt(dx * dx + dy * dy)
    if (d >= burst || d <= 0.5) continue
    const f = ((1 - d / burst) * fontSize * 0.14) / d
    vx[k]! += dx * f
    vy[k]! += dy * f
  }
  startLoop()
}

// ─── Lifecycle ──────────────────────────────────────────────────────────────

const onContextLost = (e: Event) => {
  e.preventDefault()
  layer = null
  emit('lost')
}

const onContextRestored = () => {
  layer = createLayer()
  build()
}

const onResize = () => {
  const wrap = wrapRef.value
  if (!wrap) return
  const scale = Math.min(window.devicePixelRatio || 1, 2)
  if (wrap.clientWidth === stageW && wrap.clientHeight === stageH && scale === dpr) return
  build()
}

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  const wrap = wrapRef.value
  const canvas = canvasRef.value
  if (!wrap || !canvas) return
  layer = createLayer()
  if (!layer) return
  canvas.addEventListener('webglcontextlost', onContextLost)
  canvas.addEventListener('webglcontextrestored', onContextRestored)
  build()
  resizeObserver = new ResizeObserver(onResize)
  resizeObserver.observe(wrap)
  // Also catches moving to a screen with another pixel density.
  window.addEventListener('resize', onResize, { passive: true })
})

onBeforeUnmount(() => {
  if (rafId) window.cancelAnimationFrame(rafId)
  rafId = 0
  resizeObserver?.disconnect()
  window.removeEventListener('resize', onResize)
  canvasRef.value?.removeEventListener('webglcontextlost', onContextLost)
  canvasRef.value?.removeEventListener('webglcontextrestored', onContextRestored)
  layer?.gl.getExtension('WEBGL_lose_context')?.loseContext()
  layer = null
})
</script>

<template>
  <div
    ref="wrapRef"
    class="particle-wordmark"
    role="img"
    aria-label="The Bored Lab"
    @pointermove.passive="onPointerMove"
    @pointerleave="onPointerLeave"
    @click="onClick"
  >
    <canvas ref="canvasRef" class="particle-wordmark__canvas" aria-hidden="true" />
  </div>
</template>

<style scoped>
.particle-wordmark {
  inset: 0;
  position: absolute;
  touch-action: pan-y;
  user-select: none;
  z-index: 3;
}

.particle-wordmark__canvas {
  display: block;
  pointer-events: none;
  position: absolute;
}
</style>
