<script setup lang="ts">
import {
  WORDMARK_ALL_PATHS,
  WORDMARK_INK_BOTTOM,
  WORDMARK_INK_TOP,
  WORDMARK_VIEWBOX_H,
  WORDMARK_VIEWBOX_W,
} from '~/data/wordmark-paths'

/**
 * LiquidWordmark: renders the exact 1684x419 "BORED—LAB" SVG wordmark as a
 * viscous WebGL2 signed-distance-field surface with a sprung metaball trail
 * that reacts to pointer movement/drag and settles back with surface tension.
 */
const props = withDefaults(
  defineProps<{
    text?: string
    fontWeight?: number
    fontFamily?: string
    letterSpacingEm?: number
    scaleY?: number
    tone?: 'dark' | 'light'
    ariaLabel?: string
    color?: string
    highlight?: string
    accentColor?: string
    viscosity?: number
    trailLength?: number
    blobRadiusRatio?: number
    evaporate?: number
    autoplay?: boolean
  }>(),
  {
    text: undefined,
    fontWeight: 900,
    fontFamily: undefined,
    letterSpacingEm: -0.055,
    scaleY: 1,
    tone: 'dark',
    ariaLabel: 'The Bored Lab',
    color: '#e8e9ee',
    highlight: '#ffffff',
    accentColor: undefined,
    viscosity: 0.55,
    trailLength: 8,
    blobRadiusRatio: 0.13,
    evaporate: 0,
    autoplay: true,
  },
)

const emit = defineEmits<{
  ready: []
}>()

const MAX_TRAIL = 10
const INF = 1e20

const { reducedMotion } = useReducedMotion()

const wrapRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const hasDrawnOnce = ref(false)

interface Layout {
  width: number
  height: number
  fontSize: number
  textWidth: number
  inkTop: number
  inkBottom: number
}

interface Field {
  data: Float32Array
  packed: Float32Array
  w: number
  h: number
  scale: number
}

interface Sim {
  n: number
  x: Float32Array
  y: Float32Array
  vx: Float32Array
  vy: Float32Array
  mass: number
  massV: number
  load: number
  mode: 'idle' | 'pointer' | 'release'
  tx: number
  ty: number
  homeX: number
  homeY: number
  releaseT: number
  idleBlend: number
  clock: number
  seeded: boolean
  anchorX: number
  anchorY: number
  tether: number
}

interface GLState {
  gl: WebGL2RenderingContext
  prog: WebGLProgram
  buf: WebGLBuffer
  tex: WebGLTexture
  vs: WebGLShader
  fs: WebGLShader
  u: Record<string, WebGLUniformLocation | null>
}

// ─── WebGL2 support + color helpers ─────────────────────────────────────────

let scratchCtx: CanvasRenderingContext2D | null = null
function getScratch(): CanvasRenderingContext2D | null {
  if (!import.meta.client) return null
  if (!scratchCtx) scratchCtx = document.createElement('canvas').getContext('2d')
  return scratchCtx
}

function parseColor(
  input: string,
  fallback: [number, number, number],
): [number, number, number, number] {
  const ctx = getScratch()
  if (!ctx) return [...fallback, 1]
  ctx.fillStyle = '#000'
  ctx.fillStyle = input
  const v = String(ctx.fillStyle)
  if (v.startsWith('#')) {
    const n = parseInt(v.slice(1, 7), 16)
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1]
  }
  const m = v.match(/[\d.]+/g)
  if (!m || m.length < 3) return [...fallback, 1]
  return [
    +m[0]! / 255,
    +m[1]! / 255,
    +m[2]! / 255,
    m[3] !== undefined ? +m[3] : 1,
  ]
}

// ─── Signed Distance Field (TinySDF) ─────────────────────────────────────────

function edt1d(
  grid: Float64Array,
  offset: number,
  stride: number,
  length: number,
  f: Float64Array,
  v: Uint32Array,
  z: Float64Array,
) {
  v[0] = 0
  z[0] = -INF
  z[1] = INF
  f[0] = grid[offset] ?? 0
  for (let q = 1, k = 0, s = 0; q < length; q++) {
    f[q] = grid[offset + q * stride] ?? 0
    const q2 = q * q
    do {
      const r = v[k] ?? 0
      s = ((f[q] ?? 0) - (f[r] ?? 0) + q2 - r * r) / (q - r) / 2
    } while (s <= (z[k] ?? 0) && --k > -1)
    k++
    v[k] = q
    z[k] = s
    z[k + 1] = INF
  }
  for (let q = 0, k = 0; q < length; q++) {
    while ((z[k + 1] ?? INF) < q) k++
    const r = v[k] ?? 0
    const qr = q - r
    grid[offset + q * stride] = (f[r] ?? 0) + qr * qr
  }
}

function edt(
  grid: Float64Array,
  w: number,
  h: number,
  f: Float64Array,
  v: Uint32Array,
  z: Float64Array,
) {
  for (let x = 0; x < w; x++) edt1d(grid, x, w, h, f, v, z)
  for (let y = 0; y < h; y++) edt1d(grid, y * w, 1, w, f, v, z)
}

function boxBlur(
  src: Float32Array,
  dst: Float32Array,
  len: number,
  lines: number,
  r: number,
  step: number,
  stride: number,
) {
  const span = 2 * r + 1
  for (let line = 0; line < lines; line++) {
    const base = line * stride
    let acc = 0
    for (let k = -r; k <= r; k++) {
      acc += src[base + Math.min(len - 1, Math.max(0, k)) * step] ?? 0
    }
    for (let i = 0; i < len; i++) {
      dst[base + i * step] = acc / span
      const out = Math.max(0, i - r)
      const inn = Math.min(len - 1, i + r + 1)
      acc += (src[base + inn * step] ?? 0) - (src[base + out * step] ?? 0)
    }
  }
}

function buildSdfFromImage(
  img: Uint8ClampedArray,
  w: number,
  h: number,
  scale: number,
  fontSize: number,
): Field {
  const n = w * h
  const outer = new Float64Array(n)
  const inner = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const a = (img[i * 4 + 3] ?? 0) / 255
    if (a >= 1) {
      outer[i] = 0
      inner[i] = INF
    } else if (a <= 0) {
      outer[i] = INF
      inner[i] = 0
    } else {
      const d = 0.5 - a
      outer[i] = d > 0 ? d * d : 0
      inner[i] = d < 0 ? d * d : 0
    }
  }

  const len = Math.max(w, h)
  const f = new Float64Array(len)
  const v = new Uint32Array(len)
  const z = new Float64Array(len + 1)
  edt(outer, w, h, f, v, z)
  edt(inner, w, h, f, v, z)

  const data = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    data[i] = (Math.sqrt(outer[i] ?? 0) - Math.sqrt(inner[i] ?? 0)) / scale
  }

  const soft = Float32Array.from(data)
  const tmp = new Float32Array(n)
  const radius = Math.max(1, Math.round(fontSize * 0.035 * scale))
  for (let pass = 0; pass < 3; pass++) {
    boxBlur(soft, tmp, w, h, radius, 1, w)
    boxBlur(tmp, soft, h, w, radius, w, 1)
  }

  const packed = new Float32Array(n * 2)
  for (let i = 0; i < n; i++) {
    packed[i * 2] = data[i] ?? 0
    packed[i * 2 + 1] = soft[i] ?? 0
  }

  return { data, packed, w, h, scale }
}

function buildWordmarkField(width: number, height: number): { layout: Layout; field: Field } | null {
  if (width < 16 || height < 8) return null
  const scale = Math.min(1.25, 1600 / width)
  const w = Math.max(2, Math.round(width * scale))
  const h = Math.max(2, Math.round(height * scale))

  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null

  const sx = w / WORDMARK_VIEWBOX_W
  const sy = h / WORDMARK_VIEWBOX_H
  ctx.scale(sx, sy)
  ctx.fillStyle = '#fff'
  for (const d of WORDMARK_ALL_PATHS) {
    ctx.fill(new Path2D(d))
  }

  const img = ctx.getImageData(0, 0, w, h).data
  const inkTop = (WORDMARK_INK_TOP / WORDMARK_VIEWBOX_H) * height
  const inkBottom = (WORDMARK_INK_BOTTOM / WORDMARK_VIEWBOX_H) * height
  const fontSize = inkBottom - inkTop
  const field = buildSdfFromImage(img, w, h, scale, fontSize)

  return {
    layout: {
      width,
      height,
      fontSize,
      textWidth: width * 0.96,
      inkTop,
      inkBottom,
    },
    field,
  }
}

function buildTextField(
  width: number,
  height: number,
  text: string,
  family: string,
  weight: number,
  targetFontSize: number,
  letterSpacingEm: number,
  scaleY: number,
): { layout: Layout; field: Field } | null {
  const scratch = getScratch()
  if (!scratch || width < 16 || height < 8) return null

  const setFont = (c: CanvasRenderingContext2D, px: number) => {
    c.font = `${weight} ${px}px ${family}`
    if ('letterSpacing' in c) {
      ;(c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
        `${letterSpacingEm * px}px`
    }
  }

  setFont(scratch, 100)
  const w100 = Math.max(1, scratch.measureText(text).width)
  const maxFitW = (width * 0.98 * 100) / w100
  const maxFitH = (height * 0.95) / Math.max(0.5, scaleY)
  const fontSize = Math.max(14, Math.min(targetFontSize > 0 ? targetFontSize : maxFitW, maxFitW, maxFitH))

  setFont(scratch, fontSize)
  const m = scratch.measureText(text)
  const asc = m.actualBoundingBoxAscent || fontSize * 0.72
  const desc = m.actualBoundingBoxDescent || 0
  const baseline = height * 0.5 + (asc - desc) / 2

  const scale = Math.min(1.25, 1600 / width)
  const w = Math.max(2, Math.round(width * scale))
  const h = Math.max(2, Math.round(height * scale))

  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null

  ctx.translate(0, (height * scale) / 2)
  ctx.scale(scale, scale * scaleY)
  ctx.translate(0, -height / 2)
  setFont(ctx, fontSize)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#fff'
  ctx.fillText(text, width / 2, baseline)

  const img = ctx.getImageData(0, 0, w, h).data
  const field = buildSdfFromImage(img, w, h, scale, fontSize)

  const inkTop = height / 2 + (baseline - asc - height / 2) * scaleY
  const inkBottom = height / 2 + (baseline + desc - height / 2) * scaleY

  return {
    layout: {
      width,
      height,
      fontSize,
      textWidth: m.width,
      inkTop,
      inkBottom,
    },
    field,
  }
}

function sampleField(field: Field, x: number, y: number): number {
  const fx = Math.min(field.w - 1, Math.max(0, Math.round(x * field.scale)))
  const fy = Math.min(field.h - 1, Math.max(0, Math.round(y * field.scale)))
  return field.data[fy * field.w + fx] ?? 0
}

function nearestInside(
  field: Field,
  x: number,
  y: number,
  inset: number,
): [number, number] {
  let px = x
  let py = y
  for (let i = 0; i < 10; i++) {
    const d = sampleField(field, px, py) + inset
    if (Math.abs(d) < 0.5) break
    const e = 1.5
    const gx = (sampleField(field, px + e, py) - sampleField(field, px - e, py)) / (2 * e)
    const gy = (sampleField(field, px, py + e) - sampleField(field, px, py - e)) / (2 * e)
    const gl = Math.hypot(gx, gy) || 1
    px -= (gx / gl) * d
    py -= (gy / gl) * d
  }
  return [px, py]
}

// ─── WebGL2 Shaders ──────────────────────────────────────────────────────────

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uSdf;
uniform vec2 uSize;
uniform float uDpr;
uniform float uCanvasH;
uniform vec4 uBlob[${MAX_TRAIL}];
uniform vec2 uWarp[${MAX_TRAIL}];
uniform int uCount;
uniform float uSigma;
uniform float uBevel;
uniform vec3 uInk;
uniform vec3 uHi;
uniform vec4 uAccent;
uniform float uSpec;
uniform float uShade;
uniform float uEvaporate;
uniform vec3 uLight;
out vec4 outColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  return vnoise(p) * 0.65 + vnoise(p * 2.13 + vec2(7.1, 3.7)) * 0.35;
}

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

float glyph(vec2 p, float soft) {
  vec2 t = texture(uSdf, p / uSize).rg;
  return mix(t.r, t.g, soft);
}

float field(vec2 p, float soft, out float g0) {
  vec2 warp = vec2(0.0);
  float wsum = 0.0;
  for (int i = 0; i < ${MAX_TRAIL}; i++) {
    if (i >= uCount) break;
    vec2 d = p - uBlob[i].xy;
    float g = exp(-dot(d, d) / (uSigma * uSigma));
    warp += uWarp[i] * g;
    wsum += g;
  }
  warp /= max(1.0, wsum);
  float f = glyph(p - warp, soft);
  g0 = f;
  for (int i = 0; i < ${MAX_TRAIL}; i++) {
    if (i >= uCount) break;
    float r = uBlob[i].z;
    if (r < 0.05) continue;
    float b = length(p - uBlob[i].xy) - r;
    f = smin(f, b, r * 1.45);
  }
  return f;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uCanvasH - gl_FragCoord.y) / uDpr;
  float evap = clamp(uEvaporate, 0.0, 1.0);
  vec2 pe = p + vec2(0.0, evap * uBevel * 3.8);
  float g0;
  float f = field(pe, 0.0, g0);
  float fw = max(fwidth(f), 1e-4);

  float n = evap > 0.001
    ? fbm(p / max(4.0, uBevel * 1.4) + vec2(0.0, evap * 2.8))
    : 0.0;
  float dissolve = evap * (uBevel * 2.2) + (evap * evap) * n * (uBevel * 3.2);
  float fEvap = f + dissolve;
  float edgeSoft = fw + evap * uBevel * 1.25;
  float fade = 1.0 - smoothstep(0.68, 1.0, evap);
  float alpha = clamp(0.5 - fEvap / edgeSoft, 0.0, 1.0) * fade;
  if (alpha <= 0.0) { outColor = vec4(0.0); return; }

  float e = 1.0;
  float tmp;
  vec2 grad = vec2(
    field(pe + vec2(e, 0.0), 1.0, tmp) - field(pe - vec2(e, 0.0), 1.0, tmp),
    field(pe + vec2(0.0, e), 1.0, tmp) - field(pe - vec2(0.0, e), 1.0, tmp)
  ) / (2.0 * e);
  float fs = field(pe, 1.0, tmp);
  float gl = length(grad);
  vec2 n2 = gl > 1e-4 ? grad / gl : vec2(0.0);

  float s = 1.0 - clamp(-min(fs, f + 0.5) / uBevel, 0.0, 1.0);
  s = pow(s, 1.6);
  vec3 N = normalize(vec3(n2 * s, sqrt(max(0.0, 1.0 - s * s))));
  vec3 L = normalize(uLight);
  float diff = clamp(dot(N, L), 0.0, 1.0);
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(N, H), 0.0), 48.0);

  vec3 col = uInk * mix(1.0 - uShade, 1.0, diff);
  float pulled = clamp((g0 - f) / (uBevel * 1.4), 0.0, 1.0);
  col = mix(col, uAccent.rgb, pulled * uAccent.a);
  col += uHi * spec * uSpec;
  outColor = vec4(col * alpha, alpha);
}`

const UNIFORMS = [
  'uSdf',
  'uSize',
  'uDpr',
  'uCanvasH',
  'uBlob',
  'uWarp',
  'uCount',
  'uSigma',
  'uBevel',
  'uInk',
  'uHi',
  'uAccent',
  'uSpec',
  'uShade',
  'uEvaporate',
  'uLight',
]

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  src: string,
): WebGLShader | null {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) {
    console.warn('LiquidWordmark shader:', gl.getShaderInfoLog(sh))
    gl.deleteShader(sh)
    return null
  }
  return sh
}

// ─── Sprung Metaball Simulation ──────────────────────────────────────────────

function createSim(): Sim {
  return {
    n: 8,
    x: new Float32Array(MAX_TRAIL),
    y: new Float32Array(MAX_TRAIL),
    vx: new Float32Array(MAX_TRAIL),
    vy: new Float32Array(MAX_TRAIL),
    mass: 0,
    massV: 0,
    load: 0.5,
    mode: 'idle',
    tx: 0,
    ty: 0,
    homeX: 0,
    homeY: 0,
    releaseT: 0,
    idleBlend: 1,
    clock: 0,
    seeded: false,
    anchorX: 0,
    anchorY: 0,
    tether: 0,
  }
}

function idlePoint(layout: Layout, t: number): [number, number] {
  const cx = layout.width / 2
  const capH = layout.inkBottom - layout.inkTop
  const ax = layout.textWidth * 0.44
  const y =
    layout.inkTop +
    capH * (0.04 + 0.2 * Math.sin(t * 0.53 + 1.1) + 0.08 * Math.sin(t * 1.27))
  return [cx + ax * Math.sin(t * 0.21), y]
}

function stepSim(
  sim: Sim,
  dt: number,
  layout: Layout,
  field: Field,
  viscosity: number,
  trail: number,
  autoplay: boolean,
) {
  const n = Math.max(2, Math.min(MAX_TRAIL, Math.round(trail)))
  sim.n = n
  const visc = Math.min(1, Math.max(0, viscosity))
  if (!sim.seeded) {
    const [ix, iy] = idlePoint(layout, sim.clock)
    for (let i = 0; i < MAX_TRAIL; i++) {
      sim.x[i] = ix
      sim.y[i] = iy
    }
    sim.seeded = true
  }

  let massTarget = 0
  let gx = sim.tx
  let gy = sim.ty
  if (sim.mode === 'pointer') {
    massTarget = 1
  } else if (sim.mode === 'release') {
    sim.releaseT += dt
    gx = sim.homeX
    gy = sim.homeY
    if (sim.releaseT > 2.2 && autoplay) {
      sim.mode = 'idle'
      sim.idleBlend = 0
    }
  }
  if (sim.mode === 'idle') {
    if (!autoplay) {
      gx = sim.homeX
      gy = sim.homeY
    } else {
      sim.clock += dt
      sim.idleBlend = Math.min(1, sim.idleBlend + dt / 2.4)
      const b = sim.idleBlend * sim.idleBlend * (3 - 2 * sim.idleBlend)
      const [ix, iy] = idlePoint(layout, sim.clock)
      gx = sim.homeX + (ix - sim.homeX) * b
      gy = sim.homeY + (iy - sim.homeY) * b
      massTarget = 0.55 * b
    }
  }

  const k = 330 - 270 * visc
  const c = 2 * 0.62 * Math.sqrt(k)
  const kf = k * 1.25
  const cf = 2 * 0.48 * Math.sqrt(kf)
  const km = 70
  const cm = 2 * 0.3 * Math.sqrt(km)

  const headD = sampleField(field, sim.x[0] ?? 0, sim.y[0] ?? 0)
  if (sim.mode === 'pointer' || (sim.mode === 'idle' && autoplay)) {
    if (headD < 0) {
      sim.tether = Math.min(1, sim.tether + dt * 8)
      const [ax, ay] = nearestInside(
        field,
        sim.x[0] ?? 0,
        sim.y[0] ?? 0,
        layout.fontSize * 0.04,
      )
      sim.anchorX = ax
      sim.anchorY = ay
    } else if (sim.tether > 0) {
      const stretch = Math.hypot((sim.x[0] ?? 0) - sim.anchorX, (sim.y[0] ?? 0) - sim.anchorY)
      const breakLen = layout.fontSize * (0.42 + 0.4 * visc)
      if (stretch > breakLen) sim.tether = 0
    }
  } else {
    sim.tether = Math.max(0, sim.tether - dt * 3)
  }

  const steps = Math.max(1, Math.ceil(dt / (1 / 120)))
  const h = dt / steps
  for (let s = 0; s < steps; s++) {
    for (let i = 0; i < n; i++) {
      const tx = i === 0 ? gx : (sim.x[i - 1] ?? 0)
      const ty = i === 0 ? gy : (sim.y[i - 1] ?? 0)
      const kk = i === 0 ? k : kf
      const cc = i === 0 ? c : cf
      const xi = sim.x[i] ?? 0
      const yi = sim.y[i] ?? 0
      let fx = (tx - xi) * kk
      let fy = (ty - yi) * kk
      if (i > 0 && sim.tether > 0) {
        const w = sim.tether * Math.pow(i / (n - 1), 1.3) * 1.6
        fx += (sim.anchorX - xi) * kk * w
        fy += (sim.anchorY - yi) * kk * w
      }
      const vxi = (sim.vx[i] ?? 0) + (fx - (sim.vx[i] ?? 0) * cc) * h
      const vyi = (sim.vy[i] ?? 0) + (fy - (sim.vy[i] ?? 0) * cc) * h
      sim.vx[i] = vxi
      sim.vy[i] = vyi
      sim.x[i] = xi + vxi * h
      sim.y[i] = yi + vyi * h
    }
    sim.massV += ((massTarget - sim.mass) * km - sim.massV * cm) * h
    sim.mass += sim.massV * h
  }

  for (let i = n; i < MAX_TRAIL; i++) {
    sim.x[i] = sim.x[n - 1] ?? 0
    sim.y[i] = sim.y[n - 1] ?? 0
    sim.vx[i] = 0
    sim.vy[i] = 0
  }

  const inside = sampleField(field, sim.x[0] ?? 0, sim.y[0] ?? 0) < layout.fontSize * 0.02
  sim.load = inside ? Math.min(1, sim.load + dt * 5) : Math.max(0.4, sim.load - dt * 0.35)
}

// ─── Runtime State ───────────────────────────────────────────────────────────

let glState: GLState | null = null
let fieldState: Field | null = null
let layoutState: Layout | null = null
let dpr = 1
const sim = createSim()
const blobBuf = new Float32Array(MAX_TRAIL * 4)
const warpBuf = new Float32Array(MAX_TRAIL * 2)

let rafId = 0
let lastTs = 0
let isVisible = true
let lightX = -0.45
let lightY = -0.7
let targetLightX = -0.45
let targetLightY = -0.7
let resizeObserver: ResizeObserver | null = null
let intersectionObserver: IntersectionObserver | null = null

const draw = () => {
  const g = glState
  const lay = layoutState
  const canvas = canvasRef.value
  if (!g || !lay || !canvas || g.gl.isContextLost()) return

  const { gl, u } = g
  const R = lay.fontSize * props.blobRadiusRatio
  const n = sim.n
  const visc = Math.min(1, Math.max(0, props.viscosity))
  const maxWarp = lay.fontSize * 0.032
  const warpTime = 0.028 - visc * 0.01
  const mass = Math.max(0, sim.mass)

  for (let i = 0; i < MAX_TRAIL; i++) {
    const taper =
      i === 0
        ? 1
        : 0.62 - 0.34 * (1 - 0.6 * sim.tether) * ((i - 1) / Math.max(1, n - 2))
    blobBuf[i * 4] = sim.x[i] ?? 0
    blobBuf[i * 4 + 1] = sim.y[i] ?? 0
    blobBuf[i * 4 + 2] = i < n ? R * mass * (0.45 + 0.55 * sim.load) * taper : 0
    blobBuf[i * 4 + 3] = 0
    let wx = (sim.vx[i] ?? 0) * warpTime * Math.min(1, mass * 1.4)
    let wy = (sim.vy[i] ?? 0) * warpTime * Math.min(1, mass * 1.4)
    const wl = Math.hypot(wx, wy)
    if (wl > maxWarp) {
      wx *= maxWarp / wl
      wy *= maxWarp / wl
    }
    warpBuf[i * 2] = wx
    warpBuf[i * 2 + 1] = wy
  }

  const ink = parseColor(props.color, [0.91, 0.91, 0.93])
  const hi = parseColor(props.highlight, [1, 1, 1])
  const acc: [number, number, number, number] = props.accentColor
    ? parseColor(props.accentColor, [0.93, 0.36, 0.07])
    : [0, 0, 0, 0]

  gl.viewport(0, 0, canvas.width, canvas.height)
  gl.clearColor(0, 0, 0, 0)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.useProgram(g.prog)
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, g.tex)
  gl.uniform1i(u.uSdf ?? null, 0)
  gl.uniform2f(u.uSize ?? null, lay.width, lay.height)
  gl.uniform1f(u.uDpr ?? null, dpr)
  gl.uniform1f(u.uCanvasH ?? null, canvas.height)
  gl.uniform4fv(u.uBlob ?? null, blobBuf)
  gl.uniform2fv(u.uWarp ?? null, warpBuf)
  const activeCount = mass > 0.002 ? n : 0
  gl.uniform1i(u.uCount ?? null, activeCount)
  gl.uniform1f(u.uSigma ?? null, R * 1.8)
  gl.uniform1f(u.uBevel ?? null, Math.max(2, lay.fontSize * 0.085))
  gl.uniform3f(u.uInk ?? null, ink[0], ink[1], ink[2])
  gl.uniform3f(u.uHi ?? null, hi[0], hi[1], hi[2])
  gl.uniform4f(u.uAccent ?? null, acc[0], acc[1], acc[2], acc[3] * 0.35)
  gl.uniform1f(u.uSpec ?? null, props.tone === 'light' ? 0.75 : 0.65)
  gl.uniform1f(u.uShade ?? null, props.tone === 'light' ? 0.0 : 0.25)
  gl.uniform1f(u.uEvaporate ?? null, Math.min(1, Math.max(0, props.evaporate)))
  gl.uniform3f(u.uLight ?? null, lightX, lightY, 0.62)
  gl.bindBuffer(gl.ARRAY_BUFFER, g.buf)
  gl.drawArrays(gl.TRIANGLES, 0, 3)

  if (!hasDrawnOnce.value) {
    hasDrawnOnce.value = true
    emit('ready')
  }
}

const rebuildField = () => {
  const wrap = wrapRef.value
  const canvas = canvasRef.value
  const g = glState
  if (!wrap || !canvas || !g || g.gl.isContextLost()) return

  const rect = wrap.getBoundingClientRect()
  const width = Math.round(rect.width)
  const height = Math.round(rect.height)
  if (width < 16 || height < 8) return

  let built: { layout: Layout; field: Field } | null = null
  if (props.text) {
    const cs = getComputedStyle(wrap)
    const family = props.fontFamily ?? (cs.fontFamily || '"Inter Variable", sans-serif')
    const parsedSize = parseFloat(cs.fontSize) || 0
    built = buildTextField(
      width,
      height,
      props.text,
      family,
      props.fontWeight,
      parsedSize,
      props.letterSpacingEm,
      props.scaleY,
    )
  } else {
    built = buildWordmarkField(width, height)
  }
  if (!built) return

  layoutState = built.layout
  fieldState = built.field

  const maxDpr = Math.min(window.devicePixelRatio || 1, 1.25)
  dpr = maxDpr
  canvas.width = Math.max(1, Math.round(width * maxDpr))
  canvas.height = Math.max(1, Math.round(height * maxDpr))
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`

  const { gl } = g
  gl.bindTexture(gl.TEXTURE_2D, g.tex)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RG16F,
    built.field.w,
    built.field.h,
    0,
    gl.RG,
    gl.FLOAT,
    built.field.packed,
  )

  const [hx, hy] = nearestInside(
    built.field,
    built.layout.width / 2,
    (built.layout.inkTop + built.layout.inkBottom) / 2,
    built.layout.fontSize * 0.03,
  )
  sim.homeX = hx
  sim.homeY = hy
  if (reducedMotion.value) {
    sim.mass = 0
    sim.massV = 0
  }
  draw()
}

const isSimActive = (): boolean => {
  if (props.autoplay) return true
  if (sim.mode === 'pointer') return true
  if (sim.mass > 0.002 || Math.abs(sim.massV) > 0.01) return true
  if (Math.abs(targetLightX - lightX) > 0.005 || Math.abs(targetLightY - lightY) > 0.005) return true
  for (let i = 0; i < sim.n; i++) {
    if (Math.abs(sim.vx[i] ?? 0) > 0.25 || Math.abs(sim.vy[i] ?? 0) > 0.25) return true
  }
  return false
}

const tick = (ts: number) => {
  rafId = 0
  if (!isVisible || document.hidden || reducedMotion.value) return
  const dt = lastTs ? Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) : 1 / 60
  lastTs = ts

  if (layoutState && fieldState && glState) {
    const ease = Math.min(1, dt * 8)
    lightX += (targetLightX - lightX) * ease
    lightY += (targetLightY - lightY) * ease
    stepSim(sim, dt, layoutState, fieldState, props.viscosity, props.trailLength, props.autoplay)
    draw()
  }
  if (isSimActive()) {
    rafId = window.requestAnimationFrame(tick)
  } else {
    sim.mass = 0
    sim.massV = 0
    sim.mode = 'idle'
    draw()
  }
}

const startLoop = () => {
  if (rafId || reducedMotion.value || !glState || !isVisible || document.hidden || !isSimActive()) return
  lastTs = 0
  rafId = window.requestAnimationFrame(tick)
}

const stopLoop = () => {
  if (rafId) {
    window.cancelAnimationFrame(rafId)
    rafId = 0
  }
}

const toLocal = (e: PointerEvent): [number, number] | null => {
  const wrap = wrapRef.value
  const lay = layoutState
  if (!wrap || !lay) return null
  const rect = wrap.getBoundingClientRect()
  const sx = rect.width > 0 ? lay.width / rect.width : 1
  const sy = rect.height > 0 ? lay.height / rect.height : 1
  return [(e.clientX - rect.left) * sx, (e.clientY - rect.top) * sy]
}

let isDragging = false

const isInsideWordmarkZone = (lay: Layout, x: number, y: number, extraPad = 0): boolean => {
  const pad = lay.fontSize * 0.06 + extraPad
  const left = (lay.width - lay.textWidth) / 2 - pad
  const right = (lay.width + lay.textWidth) / 2 + pad
  const top = lay.inkTop - pad
  const bottom = lay.inkBottom + pad
  return x >= left && x <= right && y >= top && y <= bottom
}

const onPointerMove = (e: PointerEvent) => {
  const pt = toLocal(e)
  const lay = layoutState
  if (!pt || !lay) return

  if (!isDragging && !isInsideWordmarkZone(lay, pt[0], pt[1])) {
    onPointerLeave()
    return
  }

  const dragPad = lay.fontSize * 0.32
  const minX = Math.max(lay.fontSize * 0.1, (lay.width - lay.textWidth) / 2 - dragPad)
  const maxX = Math.min(lay.width - lay.fontSize * 0.1, (lay.width + lay.textWidth) / 2 + dragPad)
  const minY = Math.max(lay.fontSize * 0.1, lay.inkTop - dragPad)
  const maxY = Math.min(lay.height - lay.fontSize * 0.1, lay.inkBottom + dragPad)

  sim.mode = 'pointer'
  sim.tx = Math.min(maxX, Math.max(minX, pt[0]))
  sim.ty = Math.min(maxY, Math.max(minY, pt[1]))
  const nx = Math.min(1, Math.max(-1, (pt[0] - lay.width / 2) / Math.max(1, lay.textWidth / 2)))
  const ny = Math.min(1, Math.max(-1, (pt[1] - (lay.inkTop + lay.inkBottom) / 2) / Math.max(1, lay.fontSize * 0.5)))
  targetLightX = -0.45 + nx * 0.55
  targetLightY = -0.7 + ny * 0.45
  startLoop()
}

const onPointerDown = (e: PointerEvent) => {
  const pt = toLocal(e)
  const lay = layoutState
  if (!pt || !lay || !isInsideWordmarkZone(lay, pt[0], pt[1])) return

  isDragging = true
  if (e.button === 0 && wrapRef.value) {
    try {
      wrapRef.value.setPointerCapture(e.pointerId)
    } catch {
      // capture is best-effort
    }
  }
  onPointerMove(e)
}

const onPointerLeave = () => {
  isDragging = false
  targetLightX = -0.45
  targetLightY = -0.7
  const field = fieldState
  const lay = layoutState
  if (sim.mode !== 'pointer' || !field || !lay) return
  const [hx, hy] = nearestInside(field, sim.x[0] ?? 0, sim.y[0] ?? 0, lay.fontSize * 0.03)
  sim.homeX = hx
  sim.homeY = hy
  sim.mode = 'release'
  sim.releaseT = 0
}

const onPointerUp = (e: PointerEvent) => {
  isDragging = false
  const wrap = wrapRef.value
  if (wrap?.hasPointerCapture(e.pointerId)) {
    wrap.releasePointerCapture(e.pointerId)
  }
  if (!wrap) return
  const pt = toLocal(e)
  const lay = layoutState
  const outside = !pt || !lay || !isInsideWordmarkZone(lay, pt[0], pt[1])
  if (e.pointerType !== 'mouse' || outside) onPointerLeave()
}

const onVisibilityChange = () => {
  if (document.hidden) {
    stopLoop()
  } else {
    startLoop()
  }
}

let evapRafId = 0
watch(
  () => props.evaporate,
  () => {
    if (rafId || evapRafId) return
    evapRafId = window.requestAnimationFrame(() => {
      evapRafId = 0
      draw()
    })
  },
)

onMounted(() => {
  const wrap = wrapRef.value
  const canvas = canvasRef.value
  if (!wrap || !canvas || reducedMotion.value) return

  const gl = canvas.getContext('webgl2', {
    premultipliedAlpha: true,
    antialias: false,
    alpha: true,
  })
  if (!gl) return

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG)
  const prog = gl.createProgram()
  const buf = gl.createBuffer()
  const tex = gl.createTexture()
  if (!vs || !fs || !prog || !buf || !tex) return

  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.bindAttribLocation(prog, 0, 'aPos')
  gl.linkProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  const u: GLState['u'] = {}
  for (const name of UNIFORMS) u[name] = gl.getUniformLocation(prog, name)

  glState = { gl, prog, buf, tex, vs, fs, u }

  if (props.text && document.fonts) {
    const cs = getComputedStyle(wrap)
    const family = props.fontFamily ?? (cs.fontFamily || '"Inter Variable", sans-serif')
    document.fonts
      .load(`${props.fontWeight} 100px ${family}`, props.text)
      .then(() => {
        if (glState) rebuildField()
      })
      .catch(() => {
        rebuildField()
      })
  } else {
    rebuildField()
  }

  resizeObserver = new ResizeObserver(() => {
    if (props.text && document.fonts) {
    const cs = getComputedStyle(wrap)
    const family = props.fontFamily ?? (cs.fontFamily || '"Inter Variable", sans-serif')
    document.fonts
      .load(`${props.fontWeight} 100px ${family}`, props.text)
      .then(() => {
        if (glState) rebuildField()
      })
      .catch(() => {
        rebuildField()
      })
  } else {
    rebuildField()
  }
  })
  resizeObserver.observe(wrap)

  intersectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries.some((e) => e.isIntersecting)
      isVisible = visible
      if (visible) startLoop()
      else stopLoop()
    },
    { threshold: 0.01 },
  )
  intersectionObserver.observe(wrap)

  document.addEventListener('visibilitychange', onVisibilityChange)
  startLoop()
})

onUnmounted(() => {
  stopLoop()
  document.removeEventListener('visibilitychange', onVisibilityChange)
  resizeObserver?.disconnect()
  resizeObserver = null
  intersectionObserver?.disconnect()
  intersectionObserver = null

  if (glState) {
    const { gl, tex, buf, prog, vs, fs } = glState
    glState = null
    if (!gl.isContextLost()) {
      gl.deleteTexture(tex)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }
})
</script>

<template>
  <div
    ref="wrapRef"
    class="liquid-wordmark"
    role="img"
    :aria-label="props.ariaLabel"
    @pointermove="onPointerMove"
    @pointerdown="onPointerDown"
    @pointerleave="onPointerLeave"
    @pointercancel="onPointerLeave"
    @pointerup="onPointerUp"
  >
    <canvas
      ref="canvasRef"
      class="liquid-wordmark__canvas"
      aria-hidden="true"
    />
  </div>
</template>

<style scoped>
.liquid-wordmark {
  inset: 0;
  position: absolute;
  touch-action: pan-y;
  user-select: none;
  z-index: 3;
}

.liquid-wordmark__canvas {
  display: block;
  height: 100%;
  left: 0;
  position: absolute;
  top: 0;
  width: 100%;
}
</style>
