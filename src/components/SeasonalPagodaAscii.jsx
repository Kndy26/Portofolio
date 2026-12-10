import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import {
  GRID_H,
  MIN_GRID_W,
  MAX_GRID_W,
  CELL_PX,
  TARGET_FPS,
  createSeasonalPagodaScene,
} from './pagodaAsciiEngine'

const CANVAS_H = GRID_H * CELL_PX
const FRAME_INTERVAL_MS = 1000 / TARGET_FPS

function computeGridWidth(containerW, containerH) {
  if (!containerW || !containerH) return 280
  const ideal = Math.round(GRID_H * (containerW / containerH))
  // Snap to multiples of 8 so tiny pixel resizes don't rebuild the scene
  const snapped = Math.round(ideal / 8) * 8
  return Math.max(MIN_GRID_W, Math.min(MAX_GRID_W, snapped))
}

export default function SeasonalPagodaAscii({
  season = 'autumn',
  timePhase = 'dusk',
  darkMode = false,
  className = '',
}) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const prefersReducedMotion = useReducedMotion()
  const [gridW, setGridW] = useState(280)

  // Match horizontal ASCII grid density to container aspect ratio so zero vertical rows crop
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return undefined

    const syncSize = () => {
      const rect = el.getBoundingClientRect()
      const nextW = computeGridWidth(rect.width, rect.height)
      setGridW((prev) => (prev === nextW ? prev : nextW))
    }

    syncSize()
    const ro = new ResizeObserver(syncSize)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const canvasW = gridW * CELL_PX

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return undefined

    const scene = createSeasonalPagodaScene(season, timePhase, gridW, darkMode)
    const imageData = ctx.createImageData(canvasW, CANVAS_H)

    // Render initial posed frame immediately so there is zero blank flash
    scene.renderFrame(2.4, imageData)
    ctx.putImageData(imageData, 0, 0)

    if (prefersReducedMotion) return undefined

    let rafId = 0
    let isVisible = false
    let elapsedSec = 2.4
    let lastTimestamp = 0
    let accumMs = 0

    const loop = (now) => {
      rafId = 0
      if (!isVisible || document.hidden) return

      if (lastTimestamp === 0) lastTimestamp = now
      const dt = Math.min(now - lastTimestamp, 120)
      lastTimestamp = now
      accumMs += dt

      if (accumMs >= FRAME_INTERVAL_MS) {
        elapsedSec += accumMs / 1000
        accumMs = 0
        scene.renderFrame(elapsedSec, imageData)
        ctx.putImageData(imageData, 0, 0)
      }

      rafId = window.requestAnimationFrame(loop)
    }

    const start = () => {
      if (!rafId && isVisible && !document.hidden) {
        lastTimestamp = 0
        accumMs = 0
        rafId = window.requestAnimationFrame(loop)
      }
    }

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
        if (isVisible) start()
        else stop()
      },
      { rootMargin: '120px 0px' }
    )
    observer.observe(canvas)

    const handleVisibility = () => {
      if (document.hidden) stop()
      else start()
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      stop()
      observer.disconnect()
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [season, timePhase, gridW, canvasW, darkMode, prefersReducedMotion])

  return (
    <div ref={wrapRef} className={`w-full h-full overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        width={canvasW}
        height={CANVAS_H}
        aria-hidden="true"
        className="block w-full h-full object-cover object-center select-none pointer-events-none"
      />
    </div>
  )
}
