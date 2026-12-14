/**
 * Exact geometric SVG paths for the 1684x419 "BORED—LAB" wordmark.
 * Shared between Wordmark.vue (DOM/Preloader) and LiquidWordmark.vue (WebGL2 SDF).
 */
export const WORDMARK_VIEWBOX_W = 1684
export const WORDMARK_VIEWBOX_H = 419
export const WORDMARK_INK_TOP = 102
export const WORDMARK_INK_BOTTOM = 418.592

export const WORDMARK_LINE_PATH = 'M0 215.276h1684v90.04H0z'

export interface WordmarkShape {
  d: string
  scaleType: 'xy' | 'x' | 'y'
}

export const WORDMARK_LETTERS: WordmarkShape[][] = [
  // B (0..184)
  [
    { d: 'M0 102h74v316.592H0z', scaleType: 'xy' },
    { d: 'M0 102h172v84H0z', scaleType: 'x' },
    { d: 'M0 334.592h172v84H0z', scaleType: 'x' },
    { d: 'M110 102h74v113.276h-74z', scaleType: 'y' },
    { d: 'M110 305.316h74v113.276h-74z', scaleType: 'y' },
  ],
  // O (206..394)
  [
    { d: 'M206 102h74v316.592h-74z', scaleType: 'xy' },
    { d: 'M320 102h74v316.592h-74z', scaleType: 'xy' },
    { d: 'M206 102h188v84H206z', scaleType: 'x' },
    { d: 'M206 334.592h188v84H206z', scaleType: 'x' },
  ],
  // R (416..604)
  [
    { d: 'M416 102h74v316.592h-74z', scaleType: 'xy' },
    { d: 'M416 102h176v84H416z', scaleType: 'x' },
    { d: 'M530 102h74v118h-74z', scaleType: 'y' },
    { d: 'M500 305.316h74l30 113.276h-74z', scaleType: 'xy' },
  ],
  // E (626..800)
  [
    { d: 'M626 102h74v316.592h-74z', scaleType: 'xy' },
    { d: 'M626 102h174v84H626z', scaleType: 'x' },
    { d: 'M626 334.592h174v84H626z', scaleType: 'x' },
  ],
  // D (822..1010)
  [
    { d: 'M822 102h74v316.592h-74z', scaleType: 'xy' },
    { d: 'M822 102h164v84H822z', scaleType: 'x' },
    { d: 'M822 334.592h164v84H822z', scaleType: 'x' },
    { d: 'M936 126h74v268.592h-74z', scaleType: 'y' },
  ],
  // L (1086..1254)
  [
    { d: 'M1086 102h74v316.592h-74z', scaleType: 'xy' },
    { d: 'M1086 334.592h168v84h-168z', scaleType: 'x' },
  ],
  // A (1276..1476)
  [
    { d: 'M1336 102h80l-64 316.592h-76z', scaleType: 'xy' },
    { d: 'M1336 102h80l60 316.592h-76z', scaleType: 'xy' },
  ],
  // B (1498..1684)
  [
    { d: 'M1498 102h74v316.592h-74z', scaleType: 'xy' },
    { d: 'M1498 102h174v84h-174z', scaleType: 'x' },
    { d: 'M1498 334.592h174v84h-174z', scaleType: 'x' },
    { d: 'M1610 102h74v113.276h-74z', scaleType: 'y' },
    { d: 'M1610 305.316h74v113.276h-74z', scaleType: 'y' },
  ],
]

export const WORDMARK_ALL_PATHS: string[] = [
  WORDMARK_LINE_PATH,
  ...WORDMARK_LETTERS.flatMap((group) => group.map((s) => s.d)),
]
