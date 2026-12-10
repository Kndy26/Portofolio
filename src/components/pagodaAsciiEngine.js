/*
 * Adaptive 4-Season x 4-Time-Phase Procedural Pagoda Halftone ASCII Engine
 *
 * Adapted from `autumn-pagoda-maples.js` in `kailashsr38/ascii-magic-art`
 * (MIT License — https://github.com/kailashsr38/ascii-magic-art).
 *
 * Features:
 *   - Responsive panoramic width (adapts grid columns to container aspect ratio
 *     so the full scene — spire, 5-tier pagoda, bridge, trees, and pond — is
 *     always visible without vertical cropping on any screen width)
 *   - Parameterized across 4 seasons (spring, summer, autumn, winter)
 *   - Parameterized across 4 time phases (morning, day, dusk, night)
 *   - Crisp 5x5 anti-aliased halftone-dot canvas rasterizer matching `look: "dots"`
 */

export const GRID_H = 104
export const MIN_GRID_W = 184
export const MAX_GRID_W = 360
export const CELL_PX = 5 // Odd 5x5 cell gives an exact center pixel for symmetrical dots
export const TARGET_FPS = 15

const SKY = 0
const HILL = 1
const MID = 2
const POND = 3
const BRIDGE = 4
const FORE = 5

const WL = 81 // Waterline row (rows 0..80 = full pagoda & bridge, 81..103 = pond reflection)

// --- Deterministic math & 2D value noise (matches fbm contract in [0, 1]) ---
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const lerp = (a, b, t) => a + (b - a) * t

function hash2(ix, iy, seed) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)
  n = (n ^ (n >>> 13)) >>> 0
  n = Math.imul(n, 1274126177) >>> 0
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

function noise2(x, y, seed = 0) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const a = hash2(ix, iy, seed)
  const b = hash2(ix + 1, iy, seed)
  const c = hash2(ix, iy + 1, seed)
  const d = hash2(ix + 1, iy + 1, seed)
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy)
}

function fbm(x, y, octaves = 3, seed = 0) {
  let val = 0
  let amp = 0.5
  let freq = 1
  let norm = 0
  for (let i = 0; i < octaves; i++) {
    val += amp * noise2(x * freq, y * freq, seed + i * 31)
    norm += amp
    amp *= 0.5
    freq *= 2.02
  }
  return val / norm
}

const HEX_CACHE = new Map()
function hex(h) {
  let v = HEX_CACHE.get(h)
  if (!v) {
    v = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
    HEX_CACHE.set(h, v)
  }
  return v
}

const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]

function ramp(stops, t) {
  const ct = clamp(t)
  for (let i = 1; i < stops.length; i++) {
    if (ct <= stops[i][0]) {
      const span = stops[i][0] - stops[i - 1][0] || 1
      return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (ct - stops[i - 1][0]) / span)
    }
  }
  return hex(stops[stops.length - 1][1])
}

function inPoly(x, y, poly) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside
    }
  }
  return inside
}

// --- Time-of-Day Atmospheric Lighting Palettes ---
const TIME_CONFIGS = {
  morning: {
    skyStops: [
      [0, '#8ba0bf'],
      [0.28, '#b5b4c7'],
      [0.54, '#e0c0b8'],
      [0.78, '#f1d4be'],
      [1, '#fae5cf'],
    ],
    sunOffset: [-34, 46],
    sunRadius: 6.5,
    sunCore: '#fffdf4',
    sunRim: '#ffecc4',
    sunGlow: '#fff0cf',
    sunGlowStrength: 0.48,
    hillTop: '#7686a3',
    hillBot: '#465470',
    tintColor: '#f7d8c4',
    tintAmount: 0.14,
    darken: 0.04,
    lanternGlow: 0.12,
    pondTint: '#b8b2bd',
    pondDeep: '#34415c',
    rippleLight: '#f3dcc8',
    rippleDark: '#263046',
    dotCanvasBg: '#1d263b',
    stars: false,
    moon: false,
  },
  day: {
    skyStops: [
      [0, '#5a84b0'],
      [0.32, '#7ba4ca'],
      [0.64, '#a6c6df'],
      [1, '#d3e4f0'],
    ],
    sunOffset: [-30, 26],
    sunRadius: 5.5,
    sunCore: '#ffffff',
    sunRim: '#eef6fc',
    sunGlow: '#e6f2fa',
    sunGlowStrength: 0.36,
    hillTop: '#5e7e9d',
    hillBot: '#39526c',
    tintColor: '#d9ecfa',
    tintAmount: 0.08,
    darken: 0.0,
    lanternGlow: 0.0,
    pondTint: '#9ab9d1',
    pondDeep: '#283d54',
    rippleLight: '#d8e9f5',
    rippleDark: '#1c2b3d',
    dotCanvasBg: '#162536',
    stars: false,
    moon: false,
  },
  dusk: {
    skyStops: [
      [0, '#9e6d82'],
      [0.24, '#c4817c'],
      [0.46, '#e09675'],
      [0.66, '#f2ac6f'],
      [0.84, '#ffc27b'],
      [1, '#ffd898'],
    ],
    sunOffset: [-34, 50],
    sunRadius: 6.5,
    sunCore: '#fffaea',
    sunRim: '#fff0c8',
    sunGlow: '#ffe2a8',
    sunGlowStrength: 0.45,
    hillTop: '#7a5470',
    hillBot: '#3a2a44',
    tintColor: '#f29f6d',
    tintAmount: 0.16,
    darken: 0.1,
    lanternGlow: 0.92,
    pondTint: '#c09088',
    pondDeep: '#3d2c44',
    rippleLight: '#e4b798',
    rippleDark: '#231a2c',
    dotCanvasBg: '#1b1626',
    stars: false,
    moon: false,
  },
  night: {
    skyStops: [
      [0, '#0d1426'],
      [0.34, '#15203a'],
      [0.68, '#203052'],
      [1, '#2f436b'],
    ],
    sunOffset: [-38, 25],
    sunRadius: 5.4,
    sunCore: '#f6f4ea',
    sunRim: '#cfdcf2',
    sunGlow: '#8da7d4',
    sunGlowStrength: 0.28,
    hillTop: '#243252',
    hillBot: '#131b30',
    tintColor: '#1b2b4d',
    tintAmount: 0.48,
    darken: 0.36,
    lanternGlow: 1.0,
    pondTint: '#4b5f87',
    pondDeep: '#101729',
    rippleLight: '#9cb3db',
    rippleDark: '#0b101d',
    dotCanvasBg: '#0c1120',
    stars: true,
    moon: true,
  },
}

// --- Seasonal Foliage, Particles & Ground Floor Themes ---
const SEASON_CONFIGS = {
  spring: {
    foliage: ['#fff1f5', '#fbd0dd', '#f0a6bc', '#db7e9c', '#b75b7c', '#873f5e', '#56263d'],
    branchLeaves: ['#f5b8c8', '#de849e', '#a95472'],
    particleType: 'petals',
    particleColors: ['#fff2f6', '#fcd4e0', '#f4afc4', '#e88ca9'],
    snowCap: false,
    bridgeHighlight: '#f29572',
    bridgeMid: '#d96950',
    bridgeDark: '#a64336',
    skyShift: '#f7cad2',
    skyShiftAmount: 0.1,
    floorBg: {
      morning: '#1f2336',
      day: '#1c2438',
      dusk: '#221c2e',
      night: '#101524',
    },
  },
  summer: {
    foliage: ['#bae2a0', '#87c580', '#5ca76d', '#3e865d', '#2b664b', '#1e4a3b', '#14322a'],
    branchLeaves: ['#6fb878', '#448c60', '#275943'],
    particleType: 'fireflies',
    particleColors: ['#fff29c', '#d8f584', '#a8e6cf'],
    snowCap: false,
    bridgeHighlight: '#f29a63',
    bridgeMid: '#d96c45',
    bridgeDark: '#9e412c',
    skyShift: '#99cce0',
    skyShiftAmount: 0.08,
    floorBg: {
      morning: '#172534',
      day: '#142433',
      dusk: '#192230',
      night: '#0e1624',
    },
  },
  autumn: {
    foliage: ['#ffb050', '#ff8a3a', '#f06a2a', '#d84a24', '#b8341e', '#8a2418', '#5e1a16'],
    branchLeaves: ['#e66a2e', '#bd3c22', '#8a2418'],
    particleType: 'leaves',
    particleColors: ['#ffb050', '#ff8a3a', '#f06a2a', '#d84a24', '#b8341e'],
    snowCap: false,
    bridgeHighlight: '#ffa060',
    bridgeMid: '#ff7a40',
    bridgeDark: '#c2462a',
    skyShift: '#f2b07e',
    skyShiftAmount: 0.07,
    floorBg: {
      morning: '#211f30',
      day: '#1f2233',
      dusk: '#1f1929',
      night: '#111524',
    },
  },
  winter: {
    foliage: ['#f4f8ff', '#d6e3f5', '#acc3df', '#7791b5', '#4b6285', '#2e3f5b', '#1c283d'],
    branchLeaves: ['#ebf2fc', '#b6cae3', '#6b84a8'],
    particleType: 'snow',
    particleColors: ['#ffffff', '#eaf2ff', '#d2e2fa', '#b7cef0'],
    snowCap: true,
    bridgeHighlight: '#e8effa',
    bridgeMid: '#b55b4e',
    bridgeDark: '#7a3532',
    skyShift: '#bfd4ed',
    skyShiftAmount: 0.14,
    floorBg: {
      morning: '#182236',
      day: '#162236',
      dusk: '#1b2033',
      night: '#0d1323',
    },
  },
}

// --- Seamless Contact-to-Sky Bridge Palettes (Light Mode vs Dark Mode) ---
const SEAM_BRIDGE = {
  light: {
    morning: {
      seamHex: '#f3e5da',
      midHex: '#f8efe8',
      contactBg: 'linear-gradient(to bottom, var(--bg) 0%, var(--bg) 38%, #f7ede5 74%, #f3e5da 100%)',
      lightSky: true,
    },
    day: {
      seamHex: '#dfeaf4',
      midHex: '#eef4f8',
      contactBg: 'linear-gradient(to bottom, var(--bg) 0%, var(--bg) 38%, #edf2f6 74%, #dfeaf4 100%)',
      lightSky: true,
    },
    dusk: {
      seamHex: '#f0ddd3',
      midHex: '#f6eae2',
      contactBg: 'linear-gradient(to bottom, var(--bg) 0%, var(--bg) 38%, #f6eae2 74%, #f0ddd3 100%)',
      lightSky: true,
    },
    night: {
      seamHex: '#0e1526',
      midHex: '#101626',
      contactBg: 'linear-gradient(to bottom, #111625 0%, #111625 54%, #0e1526 100%)',
      lightSky: false,
      contactForceDark: true,
    },
  },
  dark: {
    morning: {
      seamHex: '#242e45',
      midHex: '#192135',
      contactBg: 'linear-gradient(to bottom, var(--bg) 0%, var(--bg) 44%, #1a2236 78%, #242e45 100%)',
      lightSky: false,
    },
    day: {
      seamHex: '#20314b',
      midHex: '#172236',
      contactBg: 'linear-gradient(to bottom, var(--bg) 0%, var(--bg) 44%, #182439 78%, #20314b 100%)',
      lightSky: false,
    },
    dusk: {
      seamHex: '#2b2236',
      midHex: '#1c1a2c',
      contactBg: 'linear-gradient(to bottom, var(--bg) 0%, var(--bg) 44%, #1e1b2d 78%, #2b2236 100%)',
      lightSky: false,
    },
    night: {
      seamHex: '#0e1526',
      midHex: '#101626',
      contactBg: 'linear-gradient(to bottom, var(--bg) 0%, var(--bg) 52%, #0e1526 100%)',
      lightSky: false,
    },
  },
}

/**
 * Returns the exact seamless seam color & Contact section gradient for `(season, timePhase, darkMode)`
 * so the bottom edge of Contact matches row 0 of the Pagoda ASCII sky identically.
 */
export function getSeamlessSkyBridge(season = 'autumn', timePhase = 'dusk', darkMode = false) {
  const modeKey = darkMode ? 'dark' : 'light'
  const tKey = TIME_CONFIGS[timePhase] ? timePhase : 'dusk'
  const base = SEAM_BRIDGE[modeKey][tKey] ?? SEAM_BRIDGE.dark.night
  const sCfg = SEASON_CONFIGS[season] ?? SEASON_CONFIGS.autumn
  const seamRgb = hex(base.seamHex)
  const tintedSeam =
    tKey === 'night'
      ? seamRgb
      : mix(seamRgb, hex(sCfg.skyShift), darkMode ? sCfg.skyShiftAmount * 0.45 : sCfg.skyShiftAmount * 0.35)
  const toHexStr = (c) =>
    '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('')
  const seamHex = toHexStr(tintedSeam)

  // Inject season-harmonized final seam color into Contact's bottom gradient
  const contactBg = base.contactBg.replace(base.seamHex, seamHex)
  return {
    seamHex,
    seamRgb: tintedSeam,
    contactBg,
    lightSky: base.lightSky,
    contactForceDark: Boolean(base.contactForceDark),
  }
}

/**
 * Returns grounded footer floor colors harmonized with the active season & timePhase,
 * ensuring consistent WCAG AAA readability for footer navigation links.
 */
export function getFooterFloorColors(season = 'autumn', timePhase = 'dusk') {
  const sCfg = SEASON_CONFIGS[season] ?? SEASON_CONFIGS.autumn
  const tKey = TIME_CONFIGS[timePhase] ? timePhase : 'dusk'
  const floorHex = sCfg.floorBg[tKey] ?? '#182034'
  return {
    floorHex,
    floorRgb: hex(floorHex),
  }
}

// Precompute 8 anti-aliased circular halftone dot masks (CELL_PX x CELL_PX)
const DOT_MASKS = (() => {
  const masks = []
  const center = (CELL_PX - 1) / 2
  const maxR = CELL_PX * 0.52
  for (let lv = 0; lv < 8; lv++) {
    const t = lv / 7
    const radius = lerp(CELL_PX * 0.16, maxR, t)
    const m = new Float32Array(CELL_PX * CELL_PX)
    for (let dy = 0; dy < CELL_PX; dy++) {
      for (let dx = 0; dx < CELL_PX; dx++) {
        const dist = Math.hypot(dx - center, dy - center)
        m[dy * CELL_PX + dx] = clamp(radius - dist + 0.55, 0, 1)
      }
    }
    masks.push(m)
  }
  return masks
})()

function shadeForTime(col, tCfg, weight = 1) {
  let c = mix(col, hex(tCfg.tintColor), tCfg.tintAmount * weight)
  if (tCfg.darken > 0) {
    c = mix(c, [12, 18, 34], tCfg.darken * weight)
  }
  return c
}

/**
 * Creates a responsive procedural Pagoda ASCII scene for `(season, timePhase, gridW, darkMode)`.
 * `gridW` adapts to the container's aspect ratio so rows 0..103 are NEVER vertically cropped.
 * The top rows smoothly emerge from the exact Contact-to-Sky `seamHex` color.
 */
export function createSeasonalPagodaScene(
  season = 'autumn',
  timePhase = 'dusk',
  gridW = 280,
  darkMode = false
) {
  const W = clamp(Math.round(gridW), MIN_GRID_W, MAX_GRID_W)
  const H = GRID_H
  const sCfg = SEASON_CONFIGS[season] ?? SEASON_CONFIGS.autumn
  const tCfg = TIME_CONFIGS[timePhase] ?? TIME_CONFIGS.dusk
  const bridge = getSeamlessSkyBridge(season, timePhase, darkMode)
  const seamRgb = bridge.seamRgb
  const isLightSky = bridge.lightSky

  // Anchor the focal composition (bridge + sun + pagoda) near the center of W
  const centerX = Math.round(W * 0.5)
  const PX = centerX + 36 // 5-tier pagoda on the right-third
  const B0 = centerX - 72 // Arched bridge left-of-center
  const B1 = centerX + 2
  const sunPos = [centerX + tCfg.sunOffset[0], tCfg.sunOffset[1]]
  const sunR = tCfg.sunRadius

  const rgb = new Float32Array(W * H * 3)
  const out = new Float32Array(W * H * 3)
  const layer = new Uint8Array(W * H)

  const put = (x, y, c, L) => {
    const rx = Math.round(x)
    const ry = Math.round(y)
    if (rx < 0 || ry < 0 || rx >= W || ry >= H) return
    const i = ry * W + rx
    rgb[i * 3] = c[0]
    rgb[i * 3 + 1] = c[1]
    rgb[i * 3 + 2] = c[2]
    layer[i] = L
  }

  const add = (x, y, c, a, upTo = 255) => {
    const rx = Math.round(x)
    const ry = Math.round(y)
    if (rx < 0 || ry < 0 || rx >= W || ry >= H) return
    const i = ry * W + rx
    if (layer[i] > upTo) return
    out[i * 3] = lerp(out[i * 3], c[0], a)
    out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a)
    out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a)
  }

  const foliageCols = sCfg.foliage.map((h) => shadeForTime(hex(h), tCfg, 0.9))

  // 1. Sky gradient + seasonal tint + celestial glow + seamless top-seam blend
  const skyShiftCol = hex(sCfg.skyShift)
  const sunGlowCol = hex(tCfg.sunGlow)
  for (let y = 0; y < WL; y++) {
    // Smoothly emerge from Contact's exact seamRgb at y = 0 into the full scene sky
    const seamBlend = 1 - Math.pow(clamp(y / (isLightSky ? 34 : 26)), 0.85)
    for (let x = 0; x < W; x++) {
      let c = ramp(tCfg.skyStops, Math.max(0, (y - 4) / (WL - 16)))
      if (!tCfg.stars) {
        c = mix(c, skyShiftCol, sCfg.skyShiftAmount)
      }
      const d = Math.hypot(x - sunPos[0], (y - sunPos[1]) * 1.25)
      c = mix(c, sunGlowCol, clamp(1 - d / 46) * tCfg.sunGlowStrength)
      if (seamBlend > 0) {
        c = mix(c, seamRgb, seamBlend)
      }
      put(x, y, c, SKY)
    }
  }

  // 2. Far rolling hills across full width W
  const hillTopCol = mix(hex(tCfg.hillTop), skyShiftCol, sCfg.snowCap ? 0.2 : 0.06)
  const hillBotCol = hex(tCfg.hillBot)
  const far = (x) =>
    53 + 4.2 * Math.sin((x - centerX) / 34 + 1.8) + 3.2 * fbm((x - centerX) / 15, 3, 3, 4)
  for (let x = 0; x < W; x++) {
    const topY = Math.floor(far(x))
    for (let y = topY; y < WL; y++) {
      put(x, y, mix(hillTopCol, hillBotCol, clamp((y - topY) / 11)), HILL)
    }
  }

  // 3. Seasonal canopies
  const canopy = (cx, cy, rx, ry, seed, L, dark = 0) => {
    for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) {
      for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
        const dx = (x - cx) / rx
        const dy = (y - cy) / ry
        const n = fbm(x / 3.5, y / 3.5, 3, seed)
        const d = Math.hypot(dx, dy) + (n - 0.5) * 0.7
        if (d > 1) continue
        const light = clamp(0.55 - dx * 0.35 - dy * 0.4 + (n - 0.5) * 0.9 - dark)
        const idx = Math.round((1 - light) * (foliageCols.length - 1))
        put(x, y, foliageCols[idx], L)
      }
    }
  }

  // Trees behind the pagoda
  canopy(PX - 28, 57, 14, 8, 3, MID, 0.15)
  canopy(PX + 35, 55, 16, 9, 5, MID, 0.15)
  canopy(PX + 58, 61, 14, 8.5, 7, MID, 0.2)

  // Extended flanking woodlands on wider viewports so ultrawide feels lush & balanced
  if (B0 > 24) {
    canopy(B0 - 18, 68, 13, 7, 23, MID, 0.16)
    canopy(B0 - 44, 64, 16, 8.5, 29, MID, 0.22)
    if (B0 > 62) {
      canopy(18, 66, 16, 8, 31, MID, 0.24)
    }
  }
  if (PX + 80 < W) {
    canopy(PX + 84, 65, 16, 8, 37, MID, 0.18)
    canopy(W - 18, 63, 17, 9, 43, MID, 0.24)
  }

  // 4. Five-tier Pagoda with upswept eaves & full spire (starts cleanly at y = 10)
  const eaves = [63, 52, 42, 33, 25]
  const rws = [22, 19, 16, 13.5, 11]
  const bws = [10.5, 9, 7.6, 6.4, 5.2]
  const windows = []

  const bodyRail = shadeForTime(hex('#462228'), tCfg, 0.7)
  const bodyLit = shadeForTime(hex('#642c2a'), tCfg, 0.7)
  const bodyDark = shadeForTime(hex('#29161e'), tCfg, 0.65)
  const roofRim = sCfg.snowCap
    ? shadeForTime(hex('#edf4ff'), tCfg, 0.5)
    : shadeForTime(hex('#8f4030'), tCfg, 0.75)
  const roofBody = shadeForTime(hex('#1c1118'), tCfg, 0.5)

  for (let i = 0; i < 5; i++) {
    const yE = eaves[i]
    const rw = rws[i]
    const bw = bws[i]
    const bodyBot = i === 0 ? 75 : eaves[i - 1] - 4
    for (let y = yE; y <= bodyBot; y++) {
      for (let x = Math.round(PX - bw); x <= Math.round(PX + bw); x++) {
        const rail = (y - yE) % 4 === 3
        put(x, y, rail ? bodyRail : x < PX - bw + 2 ? bodyLit : bodyDark, MID)
      }
    }
    windows.push([PX - 2, yE + 3, Math.max(2, Math.round(bw * 0.48))])

    for (let x = Math.round(PX - rw); x <= Math.round(PX + rw); x++) {
      const u = Math.abs(x - PX) / rw
      const top = yE - 4.5 + 3.8 * Math.pow(u, 0.85) - 1.9 * Math.pow(u, 6)
      const bot = yE + 1 - 2.3 * Math.pow(u, 5)
      const topR = Math.round(top)
      const botR = Math.round(bot)
      for (let y = topR; y <= botR; y++) {
        const isSnowLine = sCfg.snowCap && y <= topR + 1
        const isSunRim = !sCfg.snowCap && y === topR && x < PX
        put(x, y, isSnowLine || isSunRim ? roofRim : roofBody, MID)
      }
    }
  }

  // Pagoda spire & rings (fully visible beneath top feather)
  for (let y = 10; y <= 21; y++) put(PX, y, roofBody, MID)
  for (const y of [12, 14, 16, 18, 20]) {
    put(PX - 1, y, roofBody, MID)
    put(PX + 1, y, roofBody, MID)
  }
  put(PX, 9, bodyRail, MID)

  // Bank hill beneath pagoda & trees in front of pagoda base
  const bankDark = sCfg.snowCap
    ? shadeForTime(hex('#758cad'), tCfg, 0.65)
    : shadeForTime(hex('#2a202c'), tCfg, 0.6)
  const bankLight = sCfg.snowCap
    ? shadeForTime(hex('#dbe7f8'), tCfg, 0.55)
    : shadeForTime(hex('#3e2d36'), tCfg, 0.6)
  const bank = (x) => 72 + 2.6 * Math.sin((x - centerX) / 19) + 2 * fbm(x / 7, 9, 3, 2)
  for (let x = B1 - 20; x < W; x++) {
    const bTop = Math.floor(bank(x))
    for (let y = bTop; y < WL; y++) {
      const snowTop = sCfg.snowCap && y <= bTop + 1
      put(x, y, snowTop || fbm(x / 3, y / 3, 2, 8) > 0.55 ? bankLight : bankDark, MID)
    }
  }
  // Gentle left shore anchoring the left end of the bridge
  for (let x = 0; x <= B0 + 6; x++) {
    const bTop = Math.floor(74 + 2.2 * Math.sin(x / 17) + 1.8 * fbm(x / 8, 5, 2, 14))
    for (let y = bTop; y < WL; y++) {
      const snowTop = sCfg.snowCap && y <= bTop + 1
      put(x, y, snowTop || fbm(x / 3, y / 3, 2, 16) > 0.55 ? bankLight : bankDark, MID)
    }
  }

  canopy(PX - 23, 72, 13, 6.5, 11, MID)
  canopy(PX + 26, 70, 15, 7.5, 13, MID)
  canopy(PX + 52, 74, 13, 7, 17, MID)
  canopy(PX - 44, 75, 10, 5.5, 19, MID, 0.1)

  // 5. Arched vermilion bridge with rail posts
  const deck = (x) => WL - 1 - 10 * Math.sin((Math.PI * (x - B0)) / (B1 - B0))
  const brHi = shadeForTime(hex(sCfg.bridgeHighlight), tCfg, 0.7)
  const brMid = shadeForTime(hex(sCfg.bridgeMid), tCfg, 0.72)
  const brDark = shadeForTime(hex(sCfg.bridgeDark), tCfg, 0.72)
  const brUnder = shadeForTime(hex('#522424'), tCfg, 0.7)

  for (let x = B0; x <= B1; x++) {
    const d = deck(x)
    put(x, d - 1, brHi, BRIDGE)
    put(x, d, brMid, BRIDGE)
    put(x, d + 1, brDark, BRIDGE)
    put(x, d + 2, brUnder, BRIDGE)
    put(x, d - 5.5, sCfg.snowCap ? brHi : brMid, BRIDGE)
    if ((x - B0) % 6 === 0) {
      for (let y = d - 5.5; y < d - 1; y++) put(x, y, brDark, BRIDGE)
    }
  }
  for (const bx of [B0, B1]) {
    for (let y = WL - 5; y < WL; y++) {
      put(bx, y, brDark, BRIDGE)
      put(bx + (bx === B0 ? 1 : -1), y, brUnder, BRIDGE)
    }
  }
  const lanterns = [B0 + 12, B0 + 37, B0 + 62].map((x) => [x, Math.round(deck(x)) - 6])

  // 6. Pond: automatic mirrored reflection across the full width
  const pondTintCol = hex(tCfg.pondTint)
  const pondDeepCol = hex(tCfg.pondDeep)
  for (let y = WL; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const sy = Math.max(0, Math.round(WL - 1 - (y - WL) * 1.12))
      const i = (sy * W + x) * 3
      const k = (y - WL) / (H - WL)
      const reflected = [rgb[i], rgb[i + 1], rgb[i + 2]]
      put(x, y, mix(mix(reflected, pondTintCol, 0.18), pondDeepCol, 0.14 + 0.44 * k), POND)
    }
  }

  // 7. Foreground banks framing both bottom corners
  const bankL = [
    [0, 80],
    [18, 84],
    [30, 92],
    [38, H],
    [0, H],
  ]
  const bankR = [
    [W, 83],
    [W - 18, 87],
    [W - 30, 95],
    [W - 38, H],
    [W, H],
  ]
  const foreDark = shadeForTime(hex('#221c2c'), tCfg, 0.55)
  const foreLight = sCfg.snowCap
    ? shadeForTime(hex('#c8d8ee'), tCfg, 0.55)
    : shadeForTime(hex('#382b34'), tCfg, 0.6)
  for (let y = 78; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (inPoly(x + 0.5, y + 0.5, bankL) || inPoly(x + 0.5, y + 0.5, bankR)) {
        put(x, y, fbm(x / 3, y / 3, 2, 41) > 0.56 ? foreLight : foreDark, FORE)
      }
    }
  }

  // Swaying top-left seasonal branch (placed cleanly below the top fade)
  const branch = []
  const twigCol = shadeForTime(hex('#2a161c'), tCfg, 0.6)
  const bLeaves = sCfg.branchLeaves.map((h) => shadeForTime(hex(h), tCfg, 0.85))
  const twig = (x0, y0, x1, y1) => {
    for (let k = 0; k <= 1; k += 0.03) {
      branch.push([lerp(x0, x1, k), lerp(y0, y1, k), twigCol])
    }
  }
  twig(-2, 11, 30, 18)
  twig(14, 15, 26, 26)
  twig(30, 18, 46, 15)
  twig(24, 18, 38, 28)

  const clumps = [
    [9, 16, 7.5, 4],
    [26, 24, 8, 4.8],
    [40, 16, 8, 4],
    [36, 28, 6, 3.6],
    [20, 10, 7.5, 3.2],
    [49, 13, 5, 3],
  ]
  clumps.forEach(([cx, cy, rx, ry], k) => {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const n = fbm(x / 2.2, y / 2.2, 2, 50 + k)
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry) + (n - 0.5) * 0.9
        if (d < 1 && n > 0.36) {
          const col = n > 0.62 ? bLeaves[0] : n > 0.5 ? bLeaves[1] : bLeaves[2]
          branch.push([x, y, col])
        }
      }
    }
  })

  // Twinkling stars (night only) scaled across W
  const starCount = Math.round(W * 0.24)
  const stars = tCfg.stars
    ? Array.from({ length: starCount }, (_, i) => ({
        x: Math.floor(hash2(i, 7, 91) * W),
        y: 6 + Math.floor(hash2(i, 13, 91) * 44),
        ph: hash2(i, 29, 91) * Math.PI * 2,
        sp: 1.1 + hash2(i, 41, 91) * 2.2,
      }))
    : []

  // Pond ripples scaled across W
  const rippleCount = Math.round(W * 0.09)
  const ripples = Array.from({ length: rippleCount }, (_, i) => ({
    u: ((i * 59) % 83) / 83,
    ph: ((i * 31) % 47) / 47,
  }))

  // Seasonal animated particles scaled proportionally to W
  const pCols = sCfg.particleColors.map((h) =>
    sCfg.particleType === 'fireflies' ? hex(h) : shadeForTime(hex(h), tCfg, 0.55)
  )
  const baseCount = sCfg.particleType === 'snow' ? 68 : sCfg.particleType === 'fireflies' ? 32 : 46
  const particleCount = Math.round(baseCount * (W / 210))
  const particles = Array.from({ length: particleCount }, (_, i) => ({
    x: ((i * 97) % (W + 24)) - 12,
    yBase: 32 + ((i * 43) % 58),
    ph: ((i * 37) % 101) / 101,
    v:
      sCfg.particleType === 'snow'
        ? 0.02 + ((i * 13) % 7) * 0.004
        : 0.028 + ((i * 13) % 7) * 0.005,
    a: sCfg.particleType === 'snow' ? 1.8 + (i % 3) : 3 + (i % 5),
    f: 0.65 + (i % 4) * 0.25,
    c: pCols[i % pCols.length],
  }))

  const sunCoreCol = hex(tCfg.sunCore)
  const sunRimCol = hex(tCfg.sunRim)
  const ripLightCol = hex(tCfg.rippleLight)
  const ripDarkCol = hex(tCfg.rippleDark)
  const lanternWarm = hex('#f0a838')
  const lanternBright = hex('#ffd87a')
  const lanternOff = shadeForTime(hex('#d8c6b2'), tCfg, 0.45)
  const lanternCap = shadeForTime(hex('#2a1418'), tCfg, 0.6)
  const starCol = hex('#eef4ff')
  const dotBg = hex(tCfg.dotCanvasBg)

  const renderFrame = (t, imageData) => {
    out.set(rgb)

    // 1. Night stars (sky + faint reflection in pond)
    if (tCfg.stars) {
      for (const st of stars) {
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * st.sp + st.ph))
        add(st.x, st.y, starCol, tw * 0.85, SKY)
        const ry = WL + Math.round((WL - st.y) * 0.36)
        if (ry < H) add(st.x, ry, starCol, tw * 0.22, POND)
      }
    }

    // 2. Sun or Crescent Moon
    for (let y = Math.floor(sunPos[1] - sunR); y <= Math.ceil(sunPos[1] + sunR); y++) {
      for (let x = Math.floor(sunPos[0] - sunR); x <= Math.ceil(sunPos[0] + sunR); x++) {
        const d = Math.hypot(x - sunPos[0], y - sunPos[1])
        if (d < sunR) {
          if (tCfg.moon) {
            const cd = Math.hypot(x - (sunPos[0] + 2.3), y - (sunPos[1] - 1.2))
            if (cd < sunR * 0.82) continue
          }
          add(x, y, d < sunR - 1.4 ? sunCoreCol : sunRimCol, 1, SKY)
        }
      }
    }

    // 3. Pond ripples
    for (const r of ripples) {
      const p = (r.ph + t * 0.036) % 1
      const y = Math.round(WL + 2 + (H - WL - 3) * p)
      const len = 4 + 13 * p
      const x0 = r.u * (W + 20) - 10
      for (let x = Math.round(x0 - len / 2); x < x0 + len / 2; x++) {
        add(x, y, ripLightCol, 0.45, POND)
        add(x, y + 1, ripDarkCol, 0.36, POND)
      }
    }

    // 4. Pagoda windows & bridge lanterns
    if (tCfg.lanternGlow > 0.05) {
      windows.forEach(([x, y, w], i) => {
        const f = 0.8 + 0.2 * Math.sin(t * 3.8 + i * 1.9) * Math.sin(t * 1.2 + i)
        const c = mix(lanternWarm, lanternBright, f)
        for (let xx = x - w + 2; xx <= x + w; xx++) {
          add(xx, y, c, 0.92 * tCfg.lanternGlow)
        }
      })
    }

    lanterns.forEach(([x, y], i) => {
      add(x, y - 1, lanternCap, 1)
      const lit = tCfg.lanternGlow > 0.2
      const f = 0.82 + 0.18 * Math.sin(t * 3.4 + i * 2.3)
      const col = lit ? mix(lanternWarm, lanternBright, f) : lanternOff
      for (let yy = y; yy < y + 3; yy++) {
        for (let xx = x - 1; xx <= x + 1; xx++) {
          add(xx, yy, col, 1)
        }
      }
      if (lit) {
        for (let yy = WL + (WL - y) - 2; yy < WL + (WL - y) + 2; yy++) {
          add(x, yy, lanternWarm, 0.48 * tCfg.lanternGlow, POND)
        }
      }
    })

    // 5. Swaying top-left branch
    const sw = Math.sin(t * 0.85) * 1.3 + Math.sin(t * 2.1) * 0.35
    for (const [x, y, c] of branch) {
      const k = clamp(x / 50)
      add(x + sw * k, y + sw * k * 0.38, c, 1)
    }

    // 6. Seasonal particles
    if (sCfg.particleType === 'fireflies') {
      const glowScale = tCfg.lanternGlow > 0.3 ? 0.95 : 0.32
      for (const p of particles) {
        const pulse = 0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(t * p.f * 2.1 + p.ph * 12), 2)
        const x = (p.x + t * 2.2 + Math.sin(t * p.f + p.ph * 10) * 5 + W) % W
        const y = p.yBase + Math.cos(t * p.f * 0.8 + p.ph * 8) * 4.5
        add(x, y, p.c, pulse * glowScale)
        if (tCfg.lanternGlow > 0.3 && pulse > 0.65) {
          add(x + 1, y, p.c, pulse * 0.25)
          add(x - 1, y, p.c, pulse * 0.25)
        }
      }
    } else if (sCfg.particleType === 'snow') {
      for (const p of particles) {
        const prog = (p.ph + t * p.v) % 1
        const y = 2 + prog * (H + 2)
        const x = (p.x + Math.sin(t * p.f + p.ph * 11) * p.a + prog * 10 + W) % W
        add(x, y, p.c, 0.9)
      }
    } else {
      const driftX = sCfg.particleType === 'petals' ? 22 : 16
      for (const p of particles) {
        const prog = (p.ph + t * p.v) % 1
        const y = 2 + prog * (H + 2)
        const x = p.x + Math.sin(t * p.f + p.ph * 9) * p.a + prog * driftX
        const flip = Math.sin(t * p.f * 2.2 + p.ph * 7)
        add(x, y, p.c, 0.95)
        if (flip > 0.25) add(x + 1, y, p.c, 0.85)
        else if (flip < -0.25) add(x, y + 1, p.c, 0.85)
      }
    }

    // 7. Fast anti-aliased halftone-dots rasterization with row-adaptive dot background
    //    (seamlessly matches Contact's light or dark seam color at y = 0, then deepens into the horizon)
    const data = imageData.data
    const imgW = W * CELL_PX

    for (let cy = 0; cy < H; cy++) {
      const baseY = cy * CELL_PX

      // Row-adaptive dot-gap background: starts at exact seamRgb at y=0, smoothly settles to dotBg
      const bgT = isLightSky
        ? clamp((cy - 22) / 36)
        : clamp(cy / 28)
      const smoothBgT = bgT * bgT * (3 - 2 * bgT)
      const bgR = lerp(seamRgb[0], dotBg[0], smoothBgT)
      const bgG = lerp(seamRgb[1], dotBg[1], smoothBgT)
      const bgB = lerp(seamRgb[2], dotBg[2], smoothBgT)

      for (let cx = 0; cx < W; cx++) {
        const ci = (cy * W + cx) * 3
        const r = clamp(out[ci], 0, 255)
        const g = clamp(out[ci + 1], 0, 255)
        const b = clamp(out[ci + 2], 0, 255)
        const baseX = cx * CELL_PX

        const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
        let dotVal = Math.pow(Math.max(0.03, lum), 0.62)

        if (isLightSky && smoothBgT < 1) {
          // Smoothly blend contrast-driven halftone on light upper sky into emissive halftone below
          const diff =
            (Math.abs(r - bgR) * 0.35 + Math.abs(g - bgG) * 0.45 + Math.abs(b - bgB) * 0.2) / 255
          const skyPresence = clamp((cy - 4) / 34) * 0.48
          const lightVal = Math.pow(Math.max(0.02, clamp(Math.max(diff * 2.1, skyPresence))), 0.72)
          dotVal = lerp(lightVal, dotVal, smoothBgT)
        }

        const lv = clamp(Math.floor(dotVal * 7.99), 0, 7)

        const mask = DOT_MASKS[lv]

        for (let dy = 0; dy < CELL_PX; dy++) {
          let pIdx = ((baseY + dy) * imgW + baseX) * 4
          const mRow = dy * CELL_PX
          for (let dx = 0; dx < CELL_PX; dx++) {
            const a = mask[mRow + dx]
            data[pIdx] = bgR + (r - bgR) * a
            data[pIdx + 1] = bgG + (g - bgG) * a
            data[pIdx + 2] = bgB + (b - bgB) * a
            data[pIdx + 3] = 255
            pIdx += 4
          }
        }
      }
    }
  }

  return { width: W, height: H, renderFrame }
}
