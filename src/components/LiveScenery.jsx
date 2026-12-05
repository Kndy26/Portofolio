import { useEffect, useRef } from 'react'
import { SEASON_ASSETS } from './sceneryThemes'

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    vUv.y = 1.0 - vUv.y;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`

const FRAGMENT_SHADER = `
  precision mediump float;

  uniform sampler2D uPrevImage;
  uniform sampler2D uPrevDepth;
  uniform sampler2D uNextImage;
  uniform sampler2D uNextDepth;
  uniform float uSeasonMix;
  uniform vec2 uResolution;
  uniform vec2 uPrevImageSize;
  uniform vec2 uNextImageSize;
  uniform vec2 uMouse;
  uniform vec2 uMouseUv;
  uniform vec4 uPhaseWeights; // x: morning, y: day, z: dusk, w: night
  uniform float uReducedMotion;

  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 res, vec2 img) {
    float screenAspect = res.x / max(res.y, 1.0);
    float imageAspect = img.x / max(img.y, 1.0);
    vec2 scaled = uv;
    if (screenAspect > imageAspect) {
      float scale = imageAspect / screenAspect;
      scaled.y = (uv.y - 0.5) * scale + 0.5;
    } else {
      float scale = screenAspect / imageAspect;
      scaled.x = (uv.x - 0.5) * scale + 0.5;
    }
    // Slight safety margin so 2.5D parallax never exposes texture edges
    return (scaled - 0.5) * 0.95 + 0.5;
  }

  vec3 sampleSeason(sampler2D imgTex, sampler2D depthTex, vec2 imgSize, float motionScale, out vec2 outUv) {
    vec2 baseUv = coverUv(vUv, uResolution, imgSize);
    float depth = texture2D(depthTex, baseUv).r;
    vec2 parallax = uMouse * vec2(0.016, 0.009) * (depth - 0.35) * motionScale;
    outUv = clamp(baseUv - parallax, 0.001, 0.999);
    return texture2D(imgTex, outUv).rgb;
  }

  void main() {
    float motionScale = 1.0 - uReducedMotion;

    vec2 prevUv;
    vec2 nextUv;
    vec3 prevCol = sampleSeason(uPrevImage, uPrevDepth, uPrevImageSize, motionScale, prevUv);
    vec3 nextCol = sampleSeason(uNextImage, uNextDepth, uNextImageSize, motionScale, nextUv);

    float mixFactor = smoothstep(0.0, 1.0, uSeasonMix);
    vec3 col = mix(prevCol, nextCol, mixFactor);
    vec2 displacedUv = mix(prevUv, nextUv, mixFactor);

    // Detect ONLY warm yellow-cream lit windows inside the village cluster
    // Excludes lake reflection (left), foreground grass (bottom), sakura pink, and autumn orange/red
    float villageBox =
      smoothstep(0.46, 0.50, displacedUv.x) *
      (1.0 - smoothstep(0.85, 0.89, displacedUv.x)) *
      smoothstep(0.56, 0.60, displacedUv.y) *
      (1.0 - smoothstep(0.77, 0.81, displacedUv.y));

    float windowHue =
      smoothstep(0.74, 0.88, col.r) *
      smoothstep(0.64, 0.80, col.g) *
      smoothstep(0.10, 0.24, col.g - col.b) *
      (1.0 - smoothstep(0.18, 0.30, col.r - col.g));

    float warmMask = villageBox * windowHue;

    // Interactive warm cursor lamplight when hovering near the village windows
    float cursorDist = distance(vUv, uMouseUv);
    float cursorWarmth = smoothstep(0.20, 0.02, cursorDist) * warmMask * motionScale;

    // 1. Morning (natural Fuji Morning artwork)
    vec3 morningCol = col * vec3(1.02, 1.0, 0.98);

    // 2. Day (crisper bright alpine daylight)
    vec3 dayCol = clamp(col * vec3(1.03, 1.06, 1.10) + vec3(0.015, 0.02, 0.03), 0.0, 1.0);

    // 3. Dusk (golden-peach sunset glow)
    float skyWeight = 1.0 - smoothstep(0.2, 0.75, displacedUv.y);
    vec3 duskCol = col * vec3(1.13, 0.88, 0.80) + vec3(0.08, 0.02, 0.01) * skyWeight;
    duskCol += vec3(0.28, 0.16, 0.05) * warmMask * 0.4;

    // 4. Night (deep Fuji indigo twilight + cozy warm village windows only)
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 nightBase = mix(col, vec3(luma), 0.42) * vec3(0.19, 0.27, 0.48);
    nightBase += vec3(0.02, 0.035, 0.08) * (1.0 - skyWeight);
    vec3 nightCol = nightBase + vec3(0.88, 0.58, 0.24) * warmMask * 0.92;

    vec3 finalCol =
      morningCol * uPhaseWeights.x +
      dayCol * uPhaseWeights.y +
      duskCol * uPhaseWeights.z +
      nightCol * uPhaseWeights.w;

    // Subtle interactive lamplight warmth on hover
    finalCol += vec3(0.45, 0.28, 0.10) * cursorWarmth * 0.7;

    gl_FragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
  }
`

// Ordered stops of Depth Anything's Spectral colormap (far purple-blue -> near red-orange)
const SPECTRAL_STOPS = [
  [0.0, [94, 79, 162]],
  [0.18, [50, 136, 189]],
  [0.36, [102, 194, 165]],
  [0.54, [171, 221, 164]],
  [0.72, [254, 224, 139]],
  [0.88, [244, 109, 67]],
  [1.0, [158, 1, 66]],
]

function spectralRgbToDepth(r, g, b) {
  if (Math.max(r, g, b) - Math.min(r, g, b) < 12) {
    return r / 255
  }

  let bestDepth = 0
  let bestDist = Infinity

  for (let i = 0; i < SPECTRAL_STOPS.length - 1; i++) {
    const [d0, c0] = SPECTRAL_STOPS[i]
    const [d1, c1] = SPECTRAL_STOPS[i + 1]

    const vx = c1[0] - c0[0]
    const vy = c1[1] - c0[1]
    const vz = c1[2] - c0[2]
    const lenSq = vx * vx + vy * vy + vz * vz
    const t = Math.max(
      0,
      Math.min(1, ((r - c0[0]) * vx + (g - c0[1]) * vy + (b - c0[2]) * vz) / (lenSq || 1))
    )

    const px = c0[0] + vx * t
    const py = c0[1] + vy * t
    const pz = c0[2] + vz * t
    const dist = (r - px) ** 2 + (g - py) ** 2 + (b - pz) ** 2

    if (dist < bestDist) {
      bestDist = dist
      bestDepth = d0 + (d1 - d0) * t
    }
  }

  return bestDepth
}

function buildCleanDepthCanvas(img) {
  const w = Math.min(img.naturalWidth || 512, 512)
  const h = Math.round(w * ((img.naturalHeight || 288) / (img.naturalWidth || 512)))

  const rawCanvas = document.createElement('canvas')
  rawCanvas.width = w
  rawCanvas.height = h
  const rawCtx = rawCanvas.getContext('2d')
  rawCtx.drawImage(img, 0, 0, w, h)

  const imgData = rawCtx.getImageData(0, 0, w, h)
  const data = imgData.data
  for (let i = 0; i < data.length; i += 4) {
    const d = Math.round(spectralRgbToDepth(data[i], data[i + 1], data[i + 2]) * 255)
    data[i] = d
    data[i + 1] = d
    data[i + 2] = d
    data[i + 3] = 255
  }
  rawCtx.putImageData(imgData, 0, 0)

  const smoothCanvas = document.createElement('canvas')
  smoothCanvas.width = w
  smoothCanvas.height = h
  const smoothCtx = smoothCanvas.getContext('2d')
  smoothCtx.filter = 'blur(3.5px)'
  smoothCtx.drawImage(rawCanvas, 0, 0)
  return smoothCanvas
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createGlTexture(gl, source) {
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  return texture
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function getTargetWeights(phase) {
  return [
    phase === 'morning' ? 1 : 0,
    phase === 'day' ? 1 : 0,
    phase === 'dusk' ? 1 : 0,
    phase === 'night' ? 1 : 0,
  ]
}

export default function LiveScenery({ timePhase, season, containerRef }) {
  const glCanvasRef = useRef(null)
  const particleCanvasRef = useRef(null)
  const targetWeightsRef = useRef(getTargetWeights(timePhase))
  const seasonChangeHandlerRef = useRef(null)
  const activeSeasonRef = useRef(season)

  useEffect(() => {
    targetWeightsRef.current = getTargetWeights(timePhase)
  }, [timePhase])

  useEffect(() => {
    activeSeasonRef.current = season
    seasonChangeHandlerRef.current?.(season)
  }, [season])

  // WebGL 2.5D Depth-Map Parallax + GPU Cross-Fade Across All 4 Seasons
  useEffect(() => {
    const canvas = glCanvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl', { antialias: true, alpha: false })
    if (!gl) return

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    if (!vs || !fs) return

    const program = gl.createProgram()
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return

    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    )

    const aPosition = gl.getAttribLocation(program, 'aPosition')
    gl.enableVertexAttribArray(aPosition)
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0)

    const uPrevImage = gl.getUniformLocation(program, 'uPrevImage')
    const uPrevDepth = gl.getUniformLocation(program, 'uPrevDepth')
    const uNextImage = gl.getUniformLocation(program, 'uNextImage')
    const uNextDepth = gl.getUniformLocation(program, 'uNextDepth')
    const uSeasonMix = gl.getUniformLocation(program, 'uSeasonMix')
    const uResolution = gl.getUniformLocation(program, 'uResolution')
    const uPrevImageSize = gl.getUniformLocation(program, 'uPrevImageSize')
    const uNextImageSize = gl.getUniformLocation(program, 'uNextImageSize')
    const uMouse = gl.getUniformLocation(program, 'uMouse')
    const uMouseUv = gl.getUniformLocation(program, 'uMouseUv')
    const uPhaseWeights = gl.getUniformLocation(program, 'uPhaseWeights')
    const uReducedMotion = gl.getUniformLocation(program, 'uReducedMotion')

    gl.uniform1i(uPrevImage, 0)
    gl.uniform1i(uPrevDepth, 1)
    gl.uniform1i(uNextImage, 2)
    gl.uniform1i(uNextDepth, 3)

    let disposed = false
    const seasonCache = new Map()
    const inFlight = new Map()

    let prevEntry = null
    let nextEntry = null
    let seasonMix = 1.0
    let requestedSeason = activeSeasonRef.current

    const loadSeasonEntry = (seasonKey) => {
      if (seasonCache.has(seasonKey)) {
        return Promise.resolve(seasonCache.get(seasonKey))
      }
      if (inFlight.has(seasonKey)) {
        return inFlight.get(seasonKey)
      }

      const assets = SEASON_ASSETS[seasonKey] || SEASON_ASSETS.winter
      const promise = Promise.all([loadImage(assets.scene), loadImage(assets.depth)]).then(
        ([sceneImg, depthImg]) => {
          if (disposed) return null
          const cleanDepth = buildCleanDepthCanvas(depthImg)
          const entry = {
            key: seasonKey,
            sceneTex: createGlTexture(gl, sceneImg),
            depthTex: createGlTexture(gl, cleanDepth),
            size: [sceneImg.naturalWidth || 16, sceneImg.naturalHeight || 9],
          }
          seasonCache.set(seasonKey, entry)
          inFlight.delete(seasonKey)
          return entry
        }
      )

      inFlight.set(seasonKey, promise)
      return promise
    }

    const switchSeason = (seasonKey) => {
      requestedSeason = seasonKey
      loadSeasonEntry(seasonKey)
        .then((entry) => {
          if (disposed || !entry || requestedSeason !== seasonKey) return
          if (!nextEntry) {
            prevEntry = entry
            nextEntry = entry
            seasonMix = 1.0
          } else if (nextEntry.key !== entry.key) {
            prevEntry = nextEntry
            nextEntry = entry
            seasonMix = 0.0
          }
        })
        .catch(() => {
          // Keep current texture if an image fails to load
        })
    }

    seasonChangeHandlerRef.current = switchSeason
    switchSeason(activeSeasonRef.current)

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isFinePointer = window.matchMedia('(pointer: fine)').matches

    let width = 1
    let height = 1
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let mouseUvX = 0.5
    let mouseUvY = 0.5
    const currentWeights = [...targetWeightsRef.current]

    const handleMove = (e) => {
      if (!isFinePointer || prefersReduced) return
      const rect = canvas.getBoundingClientRect()
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1)
      const ny = (e.clientY - rect.top) / Math.max(rect.height, 1)
      mouseUvX = Math.max(0, Math.min(1, nx))
      mouseUvY = Math.max(0, Math.min(1, ny))
      targetX = (mouseUvX - 0.5) * 2
      targetY = (mouseUvY - 0.5) * 2
    }

    const handleLeave = () => {
      targetX = 0
      targetY = 0
    }

    let isVisible = true
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
      },
      { threshold: 0.02 }
    )
    if (containerRef?.current) {
      observer.observe(containerRef.current)
    }

    let rafId = 0

    const render = () => {
      if (isVisible && !document.hidden && prevEntry && nextEntry) {
        currentX += (targetX - currentX) * 0.07
        currentY += (targetY - currentY) * 0.07

        if (seasonMix < 1.0) {
          seasonMix = prefersReduced ? 1.0 : Math.min(1.0, seasonMix + 0.035)
        }

        const targetW = targetWeightsRef.current
        for (let i = 0; i < 4; i++) {
          currentWeights[i] += (targetW[i] - currentWeights[i]) * 0.08
        }

        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, prevEntry.sceneTex)
        gl.activeTexture(gl.TEXTURE1)
        gl.bindTexture(gl.TEXTURE_2D, prevEntry.depthTex)
        gl.activeTexture(gl.TEXTURE2)
        gl.bindTexture(gl.TEXTURE_2D, nextEntry.sceneTex)
        gl.activeTexture(gl.TEXTURE3)
        gl.bindTexture(gl.TEXTURE_2D, nextEntry.depthTex)

        gl.uniform1f(uSeasonMix, seasonMix)
        gl.uniform2f(uResolution, width, height)
        gl.uniform2f(uPrevImageSize, prevEntry.size[0], prevEntry.size[1])
        gl.uniform2f(uNextImageSize, nextEntry.size[0], nextEntry.size[1])
        gl.uniform2f(uMouse, currentX, currentY)
        gl.uniform2f(uMouseUv, mouseUvX, mouseUvY)
        gl.uniform4f(
          uPhaseWeights,
          currentWeights[0],
          currentWeights[1],
          currentWeights[2],
          currentWeights[3]
        )
        gl.uniform1f(uReducedMotion, prefersReduced ? 1.0 : 0.0)

        gl.drawArrays(gl.TRIANGLES, 0, 6)
      }
      rafId = requestAnimationFrame(render)
    }

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerleave', handleLeave, { passive: true })
    rafId = requestAnimationFrame(render)

    return () => {
      disposed = true
      seasonChangeHandlerRef.current = null
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerleave', handleLeave)
      observer.disconnect()
      for (const entry of seasonCache.values()) {
        gl.deleteTexture(entry.sceneTex)
        gl.deleteTexture(entry.depthTex)
      }
      seasonCache.clear()
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [containerRef])

  // Seasonal Foreground Particle Engine (Sakura / Summer Motes & Fireflies / Maple Leaves / Snow)
  useEffect(() => {
    const canvas = particleCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isNight = timePhase === 'night'
    let isVisible = true
    let rafId = 0
    let width = 0
    let height = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()

    const SAKURA_COLORS = ['#FAD1DF', '#F5A9C2', '#FFE6EE', '#EEA0BA']
    const AUTUMN_COLORS = ['#D6492A', '#E67A32', '#F0A83E', '#B8392B']

    const countBySeason = {
      spring: 38,
      summer: isNight ? 32 : 24,
      autumn: 34,
      winter: 68,
    }

    const count = countBySeason[season] || 40
    const particles = Array.from({ length: count }, (_, i) => {
      const seed = (i + 1) * 7919
      const rand = (offset) => {
        const x = Math.sin(seed + offset) * 10000
        return x - Math.floor(x)
      }

      if (season === 'spring') {
        return {
          x: rand(1) * width,
          y: rand(2) * height,
          size: 3.5 + rand(3) * 4.5,
          speedY: 0.45 + rand(4) * 0.75,
          speedX: 0.35 + rand(5) * 0.55,
          angle: rand(6) * Math.PI * 2,
          spin: (rand(7) - 0.5) * 0.04,
          sway: rand(8) * Math.PI * 2,
          swaySpeed: 0.015 + rand(9) * 0.015,
          color: SAKURA_COLORS[i % SAKURA_COLORS.length],
          alpha: 0.55 + rand(10) * 0.35,
        }
      }

      if (season === 'autumn') {
        return {
          x: rand(1) * width,
          y: rand(2) * height,
          size: 4.5 + rand(3) * 5.2,
          speedY: 0.55 + rand(4) * 0.85,
          speedX: 0.25 + rand(5) * 0.45,
          angle: rand(6) * Math.PI * 2,
          spin: (rand(7) - 0.5) * 0.035,
          sway: rand(8) * Math.PI * 2,
          swaySpeed: 0.014 + rand(9) * 0.016,
          color: AUTUMN_COLORS[i % AUTUMN_COLORS.length],
          alpha: 0.62 + rand(10) * 0.32,
        }
      }

      if (season === 'summer') {
        return {
          x: rand(1) * width,
          y: height * (isNight ? 0.38 + rand(2) * 0.56 : 0.12 + rand(2) * 0.75),
          r: isNight ? 1.8 + rand(3) * 2.2 : 1.1 + rand(3) * 1.6,
          vx: (rand(4) - 0.5) * 0.35,
          vy: (rand(5) - 0.5) * 0.28,
          pulse: rand(6) * Math.PI * 2,
          pulseSpeed: 0.025 + rand(7) * 0.03,
        }
      }

      // Winter snow
      return {
        x: rand(1) * width,
        y: rand(2) * height,
        r: 1.1 + rand(3) * 2.4,
        speedY: 0.45 + rand(4) * 1.0,
        drift: rand(5) * Math.PI * 2,
        driftSpeed: 0.008 + rand(6) * 0.014,
        alpha: 0.38 + rand(7) * 0.52,
      }
    })

    const drawFrame = (animate) => {
      ctx.clearRect(0, 0, width, height)

      for (const p of particles) {
        if (season === 'spring') {
          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate(p.angle)
          ctx.globalAlpha = isNight ? p.alpha * 0.7 : p.alpha
          ctx.fillStyle = p.color
          // Delicate sakura petal shape
          ctx.beginPath()
          ctx.moveTo(0, -p.size)
          ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.4, p.size * 0.7, p.size * 0.8, 0, p.size)
          ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.8, -p.size * 0.9, -p.size * 0.4, 0, -p.size)
          ctx.fill()
          ctx.restore()

          if (animate) {
            p.sway += p.swaySpeed
            p.angle += p.spin
            p.x += p.speedX + Math.sin(p.sway) * 0.65
            p.y += p.speedY
            if (p.y > height + 16 || p.x > width + 16) {
              p.y = -12
              p.x = Math.random() * width * 0.9
            }
          }
        } else if (season === 'autumn') {
          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate(p.angle)
          ctx.globalAlpha = isNight ? p.alpha * 0.65 : p.alpha
          ctx.fillStyle = p.color
          // Stylized autumn maple leaf diamond-lobe silhouette
          const s = p.size
          ctx.beginPath()
          ctx.moveTo(0, -s)
          ctx.lineTo(s * 0.35, -s * 0.25)
          ctx.lineTo(s * 0.95, -s * 0.15)
          ctx.lineTo(s * 0.42, s * 0.25)
          ctx.lineTo(s * 0.55, s * 0.85)
          ctx.lineTo(0, s * 0.48)
          ctx.lineTo(-s * 0.55, s * 0.85)
          ctx.lineTo(-s * 0.42, s * 0.25)
          ctx.lineTo(-s * 0.95, -s * 0.15)
          ctx.lineTo(-s * 0.35, -s * 0.25)
          ctx.closePath()
          ctx.fill()
          ctx.restore()

          if (animate) {
            p.sway += p.swaySpeed
            p.angle += p.spin
            p.x += p.speedX + Math.sin(p.sway) * 0.85
            p.y += p.speedY
            if (p.y > height + 16 || p.x > width + 16) {
              p.y = -14
              p.x = Math.random() * width * 0.95
            }
          }
        } else if (season === 'summer') {
          const glowAlpha = 0.2 + (Math.sin(p.pulse) * 0.5 + 0.5) * (isNight ? 0.72 : 0.32)
          if (isNight) {
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.5)
            grad.addColorStop(0, `rgba(255, 236, 158, ${glowAlpha})`)
            grad.addColorStop(1, 'rgba(255, 236, 158, 0)')
            ctx.fillStyle = grad
            ctx.beginPath()
            ctx.arc(p.x, p.y, p.r * 4.5, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.fillStyle = isNight ? '#FFF1B8' : '#FFF7EA'
          ctx.globalAlpha = glowAlpha
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fill()
          ctx.globalAlpha = 1

          if (animate) {
            p.pulse += p.pulseSpeed
            p.x += p.vx + Math.sin(p.pulse * 0.6) * 0.25
            p.y += p.vy + Math.cos(p.pulse * 0.5) * 0.18
            if (p.x < -12) p.x = width + 12
            if (p.x > width + 12) p.x = -12
            if (p.y < height * 0.1) p.y = height * 0.88
            if (p.y > height + 12) p.y = height * 0.35
          }
        } else {
          // Winter snow
          ctx.fillStyle = '#FFFFFF'
          ctx.globalAlpha = p.alpha
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fill()

          if (animate) {
            p.drift += p.driftSpeed
            p.x += Math.sin(p.drift) * 0.45
            p.y += p.speedY
            if (p.y > height + 10) {
              p.y = -10
              p.x = Math.random() * width
            }
          }
        }
      }

      ctx.globalAlpha = 1
    }

    if (prefersReduced) {
      drawFrame(false)
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
      },
      { threshold: 0.05 }
    )
    if (containerRef?.current) {
      observer.observe(containerRef.current)
    }

    const loop = () => {
      if (isVisible && !document.hidden) {
        drawFrame(true)
      }
      rafId = requestAnimationFrame(loop)
    }

    window.addEventListener('resize', resize, { passive: true })
    rafId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      observer.disconnect()
    }
  }, [season, timePhase, containerRef])

  const fallbackScene = (SEASON_ASSETS[season] || SEASON_ASSETS.winter).scene

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden select-none pointer-events-none">
      {/* Static image fallback while WebGL initializes or if WebGL is unavailable */}
      <img
        src={fallbackScene}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* WebGL 2.5D Depth-Map Displacement & Cross-Fade Canvas */}
      <canvas ref={glCanvasRef} className="absolute inset-0 w-full h-full" />

      {/* Soft Upper Sky Readability Scrim (keeps Hero headline >= 4.5:1 contrast across all phases) */}
      <div
        className="absolute inset-x-0 top-0 h-[62%] transition-colors duration-1000"
        style={{
          background:
            timePhase === 'night'
              ? 'linear-gradient(180deg, rgba(11, 16, 32, 0.72) 0%, rgba(11, 16, 32, 0.42) 55%, transparent 100%)'
              : 'linear-gradient(180deg, rgba(244, 234, 226, 0.78) 0%, rgba(244, 234, 226, 0.48) 54%, transparent 100%)',
        }}
      />

      {/* Seasonal Foreground Particles Layer */}
      <canvas ref={particleCanvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  )
}
