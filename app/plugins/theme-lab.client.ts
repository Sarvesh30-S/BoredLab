/**
 * Theme lab: a floating panel for trying colour themes and fonts on the real
 * site. Development only (`npm run dev`); it never ships in a production
 * build. It only overrides the colour tokens in tokens.css and the font, so
 * layout, scroll and animations are untouched. Delete this one file to remove
 * it completely.
 */

interface Theme {
  canvas: string
  paper: string
  ink: string
  mist: string
  signal: string
  veil: string
  dim: string
}

const THEMES: Record<string, Theme | null> = {
  'Current (studio grey)': null,
  'Midnight cinema': {
    canvas: '#0e0e10', paper: '#151518', ink: '#f2f0ea', mist: '#1f1f24',
    signal: '#ff391e', veil: 'rgba(20, 20, 24, 0.95)', dim: 'rgba(242, 240, 234, 0.4)',
  },
  'Banana monkey': {
    canvas: '#f3eddf', paper: '#fffaf0', ink: '#1c1712', mist: '#ece4d2',
    signal: '#f5b400', veil: 'rgba(243, 237, 223, 0.95)', dim: 'rgba(28, 23, 18, 0.4)',
  },
  'AI lab lime': {
    canvas: '#e6e8e1', paper: '#f6f7f2', ink: '#0b0b0b', mist: '#dfe2d8',
    signal: '#9bd400', veil: 'rgba(230, 232, 225, 0.95)', dim: 'rgba(11, 11, 11, 0.4)',
  },
  'Film stock': {
    canvas: '#ece4d6', paper: '#f7f1e6', ink: '#241f1b', mist: '#e3d9c7',
    signal: '#e85d1f', veil: 'rgba(236, 228, 214, 0.95)', dim: 'rgba(36, 31, 27, 0.4)',
  },
  'Electric blue': {
    canvas: '#dfe3ea', paper: '#f5f7fb', ink: '#0a0f1e', mist: '#d5dbe6',
    signal: '#2b4bff', veil: 'rgba(223, 227, 234, 0.95)', dim: 'rgba(10, 15, 30, 0.4)',
  },
}

/** [Google Fonts family query, CSS family name, applies to] */
const FONTS: Record<string, [string, string, 'all' | 'headings'] | null> = {
  'Inter (current)': null,
  'Space Grotesk': ['Space+Grotesk:wght@300..700', "'Space Grotesk'", 'all'],
  'Syne': ['Syne:wght@400..800', "'Syne'", 'all'],
  'Bricolage Grotesque': ['Bricolage+Grotesque:opsz,wght@12..96,200..800', "'Bricolage Grotesque'", 'all'],
  'Archivo condensed': ['Archivo:wdth,wght@62..125,100..900', "'Archivo'", 'all'],
  'Instrument Serif (titles)': ['Instrument+Serif:ital@0;1', "'Instrument Serif'", 'headings'],
}

const STORE = 'theme-lab'

export default defineNuxtPlugin(() => {
  if (!import.meta.dev) return

  const saved = JSON.parse(localStorage.getItem(STORE) ?? '{}') as { theme?: string, font?: string, open?: boolean }
  let theme = saved.theme && saved.theme in THEMES ? saved.theme : 'Current (studio grey)'
  let font = saved.font && saved.font in FONTS ? saved.font : 'Inter (current)'
  let open = saved.open ?? true

  const root = document.documentElement
  const fontLink = document.createElement('link')
  fontLink.rel = 'stylesheet'
  document.head.appendChild(fontLink)
  const fontStyle = document.createElement('style')
  document.head.appendChild(fontStyle)

  const apply = () => {
    const t = THEMES[theme]
    const vars: [string, string | undefined][] = [
      ['--c-canvas', t?.canvas], ['--c-paper', t?.paper], ['--c-ink', t?.ink],
      ['--c-ink-soft', t?.ink], ['--c-mist', t?.mist], ['--c-signal', t?.signal],
      ['--c-veil', t?.veil], ['--c-dim', t?.dim],
    ]
    for (const [k, v] of vars) {
      if (v) root.style.setProperty(k, v)
      else root.style.removeProperty(k)
    }

    const f = FONTS[font]
    fontLink.href = f ? `https://fonts.googleapis.com/css2?family=${f[0]}&display=swap` : ''
    fontStyle.textContent = !f
      ? ''
      : f[2] === 'all'
        ? `:root { --font-sans: ${f[1]}, 'Inter Variable', sans-serif; }`
        : `.h1, .h2, .h2--s, .h3, .h4, .h5, h1, h2, h3, h4, h5 { font-family: ${f[1]}, serif !important; font-weight: 400 !important; letter-spacing: -0.01em !important; }`

    localStorage.setItem(STORE, JSON.stringify({ theme, font, open }))
    render()
  }

  const panel = document.createElement('div')
  panel.setAttribute('data-lenis-prevent', '')
  panel.style.cssText = [
    'position:fixed', 'right:12px', 'bottom:12px', 'z-index:2147483647', 'width:250px',
    'background:#111', 'color:#f4f4f4', 'border-radius:12px', 'padding:12px',
    'font:12px/1.35 system-ui,sans-serif', 'box-shadow:0 8px 30px rgba(0,0,0,.35)', 'cursor:auto',
  ].join(';')

  const button = (label: string, active: boolean, onClick: () => void) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = label
    b.style.cssText = `display:block;width:100%;text-align:left;padding:6px 8px;margin:2px 0;border-radius:6px;cursor:pointer;color:inherit;font:inherit;border:1px solid ${active ? '#ff391e' : 'transparent'};background:${active ? '#2a2a2a' : 'transparent'}`
    b.onclick = onClick
    return b
  }

  const heading = (text: string) => {
    const h = document.createElement('p')
    h.textContent = text
    h.style.cssText = 'margin:8px 0 2px;opacity:.6;font-size:11px;letter-spacing:.06em;text-transform:uppercase'
    return h
  }

  function render() {
    panel.replaceChildren()
    const top = document.createElement('div')
    top.style.cssText = 'display:flex;justify-content:space-between;align-items:center;font-weight:600'
    top.append('Theme lab (local only)')
    const toggle = button(open ? 'Hide' : 'Show', false, () => { open = !open; apply() })
    toggle.style.width = 'auto'
    toggle.style.margin = '0'
    top.append(toggle)
    panel.append(top)
    if (!open) return

    panel.append(heading('Colour theme'))
    for (const name of Object.keys(THEMES)) {
      const t = THEMES[name]
      const b = button(name, name === theme, () => { theme = name; apply() })
      const sw = document.createElement('span')
      sw.style.cssText = `float:right;width:22px;height:12px;border-radius:3px;margin-top:2px;background:linear-gradient(90deg,${t?.canvas ?? '#dddee2'} 50%,${t?.signal ?? '#ff391e'} 50%)`
      b.append(sw)
      panel.append(b)
    }
    panel.append(heading('Font'))
    for (const name of Object.keys(FONTS)) {
      panel.append(button(name, name === font, () => { font = name; apply() }))
    }
    const reset = button('Reset to current look', false, () => {
      theme = 'Current (studio grey)'
      font = 'Inter (current)'
      apply()
    })
    reset.style.marginTop = '8px'
    reset.style.border = '1px solid #444'
    reset.style.textAlign = 'center'
    panel.append(reset)
  }

  document.body.appendChild(panel)
  apply()
})
