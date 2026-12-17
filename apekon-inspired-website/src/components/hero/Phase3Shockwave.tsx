import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'

export interface Phase3ShockwaveHandle {
  updateWave: (phase3: number) => void
}

interface TriCell {
  x0: number
  y0: number
  x1: number
  y1: number
  x2: number
  y2: number
  normDist: number
  seed: number
}

function hashCell(a: number, b: number): number {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

const SILK_PALETTES = {
  light: {
    base: '#FFFFFF',
    stopMid: 'rgba(244, 244, 245, 0.72)',
    stopCrest: 'rgba(255, 255, 255, 0.96)',
    stopFade: 'rgba(255, 255, 255, 0)',
    vignetteCenter: 'rgba(255, 255, 255, 0.4)',
    vignetteEdge: 'rgba(242, 242, 244, 0.5)',
  },
  dark: {
    base: '#060606',
    stopMid: 'rgba(42, 6, 8, 0.72)',
    stopCrest: 'rgba(90, 10, 12, 0.42)',
    stopFade: 'rgba(6, 6, 6, 0)',
    vignetteCenter: 'rgba(24, 4, 5, 0.24)',
    vignetteEdge: 'rgba(4, 4, 5, 0.65)',
  },
} as const

/**
 * 2D animated silk-wave backdrop (used exclusively for the light POV layer),
 * capped at dpr 1.5 and stopped + hidden cleanly when inactive.
 */
export function SilkWaveCanvas({
  active,
  tone = 'light',
  className = 'pov-light-canvas',
}: {
  active: boolean
  tone?: 'light' | 'dark'
  className?: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    if (!active) {
      canvas.style.visibility = 'hidden'
      return
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) return
    canvas.style.visibility = 'visible'

    const palette = SILK_PALETTES[tone]
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let w = window.innerWidth
    let h = window.innerHeight

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = Math.max(1, window.innerWidth)
      h = Math.max(1, window.innerHeight)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    resize()

    const drawFrame = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = palette.base
      ctx.fillRect(0, 0, w, h)

      const folds = 5
      for (let i = 0; i < folds; i++) {
        const phase = t * (0.28 + i * 0.06) + i * 1.35
        const cy = h * (0.14 + i * 0.19) + Math.sin(phase) * (h * 0.055)
        const amp = h * (0.045 + (i % 3) * 0.018)

        const grad = ctx.createLinearGradient(0, cy - amp * 2.2, 0, cy + amp * 2.2)
        grad.addColorStop(0, palette.stopFade)
        grad.addColorStop(0.35, palette.stopMid)
        grad.addColorStop(0.54, palette.stopCrest)
        grad.addColorStop(1, palette.stopFade)

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.moveTo(0, h)
        const step = Math.max(28, Math.round(w / 24))
        for (let x = 0; x <= w + step; x += step) {
          const nx = x / w
          const y =
            cy +
            Math.sin(nx * 4.2 + phase) * amp +
            Math.cos(nx * 2.3 - phase * 0.7) * (amp * 0.52)
          ctx.lineTo(x, y)
        }
        ctx.lineTo(w, h)
        ctx.closePath()
        ctx.fill()
      }

      const radial = ctx.createRadialGradient(
        w * 0.5,
        h * 0.45,
        w * 0.1,
        w * 0.5,
        h * 0.5,
        Math.hypot(w, h) * 0.62,
      )
      radial.addColorStop(0, palette.vignetteCenter)
      radial.addColorStop(1, palette.vignetteEdge)
      ctx.fillStyle = radial
      ctx.fillRect(0, 0, w, h)
    }

    drawFrame(0)

    let rafId = 0
    const start = performance.now()
    const loop = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(loop)
        return
      }
      drawFrame((now - start) * 0.001)
      rafId = requestAnimationFrame(loop)
    }
    rafId = requestAnimationFrame(loop)
    window.addEventListener('resize', resize, { passive: true })

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      canvas.style.visibility = 'hidden'
    }
  }, [active, tone])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
    />
  )
}

export function LightSilkCanvas({ active }: { active: boolean }) {
  return <SilkWaveCanvas active={active} tone="light" className="pov-light-canvas" />
}

/**
 * Outward-expanding isometric triangle grid shockwave for ScrollTrigger Phase 3 (65-100%).
 * Capped at dpr 1.5 and stays hidden (zero rAF) outside the active wipe window.
 */
export const Phase3ShockwaveCanvas = forwardRef<Phase3ShockwaveHandle>(
  function Phase3ShockwaveCanvas(_props, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const gridRef = useRef<TriCell[]>([])
    const sizeRef = useRef({ w: 0, h: 0, dpr: 1 })
    const lastPhaseRef = useRef(-1)

    const buildGrid = useCallback(() => {
      const canvas = canvasRef.current
      if (!canvas) return
      const w = Math.max(1, window.innerWidth)
      const h = Math.max(1, window.innerHeight)
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      sizeRef.current = { w, h, dpr }

      const side = Math.max(30, Math.min(44, Math.round(Math.min(w, h) * 0.042)))
      const triH = (side * Math.sqrt(3)) / 2
      const half = side * 0.5
      const cx0 = w * 0.5
      const cy0 = h * 0.5
      const maxRadius = Math.max(1, Math.hypot(cx0, cy0))

      const cols = Math.ceil(w / half) + 4
      const rows = Math.ceil(h / triH) + 3
      const cells: TriCell[] = []

      for (let r = -1; r < rows; r++) {
        const yTop = r * triH
        const yBot = (r + 1) * triH
        const rowShift = r % 2 === 0 ? 0 : half

        for (let c = -2; c < cols; c++) {
          const xBase = c * half + rowShift
          const pointUp = (r + c) % 2 === 0

          let x0: number
          let y0: number
          let x1: number
          let y1: number
          let x2: number
          let y2: number

          if (pointUp) {
            x0 = xBase
            y0 = yTop
            x1 = xBase - half
            y1 = yBot
            x2 = xBase + half
            y2 = yBot
          } else {
            x0 = xBase - half
            y0 = yTop
            x1 = xBase + half
            y1 = yTop
            x2 = xBase
            y2 = yBot
          }

          const cx = (x0 + x1 + x2) / 3
          const cy = (y0 + y1 + y2) / 3
          const normDist = Math.hypot(cx - cx0, cy - cy0) / maxRadius

          cells.push({
            x0,
            y0,
            x1,
            y1,
            x2,
            y2,
            normDist,
            seed: hashCell(c, r),
          })
        }
      }

      gridRef.current = cells
    }, [])

    const renderWave = useCallback((phase3: number) => {
      if (Math.abs(phase3 - lastPhaseRef.current) < 0.0004) return
      lastPhaseRef.current = phase3
      const canvas = canvasRef.current
      if (!canvas) return

      if (phase3 <= 0.002 || phase3 >= 0.998) {
        if (canvas.style.visibility !== 'hidden') {
          const ctx = canvas.getContext('2d')
          ctx?.clearRect(0, 0, canvas.width, canvas.height)
          canvas.style.visibility = 'hidden'
        }
        return
      }

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const { w, h, dpr } = sizeRef.current
      if (w === 0 || h === 0) return

      if (canvas.style.visibility !== 'visible') {
        canvas.style.visibility = 'visible'
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const cells = gridRef.current
      const waveCenter = phase3 * 1.24 - 0.08
      const bandWidth = 0.22
      const flickerBucket = Math.floor(phase3 * 52)
      const globalFade =
        Math.min(1, phase3 * 7) * Math.min(1, (1 - phase3) * 6.5)

      if (globalFade <= 0.004) return

      const rgbEdges: Array<{ cell: TriCell; alpha: number }> = []

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i]
        const distDiff = cell.normDist - waveCenter
        const absDiff = Math.abs(distDiff)
        if (absDiff > bandWidth) continue

        const falloff = 1 - absDiff / bandWidth
        const smoothFalloff = falloff * falloff * (3 - 2 * falloff)
        const flick = hashCell(cell.seed * 19.3, flickerBucket)

        if (flick > 0.28 + smoothFalloff * 0.72) continue

        const isWhite = hashCell(cell.seed * 41.7, flickerBucket + 3.1) > 0.44
        const cellAlpha = (0.28 + smoothFalloff * 0.66) * globalFade

        ctx.beginPath()
        ctx.moveTo(cell.x0, cell.y0)
        ctx.lineTo(cell.x1, cell.y1)
        ctx.lineTo(cell.x2, cell.y2)
        ctx.closePath()

        ctx.fillStyle = isWhite
          ? `rgba(255, 255, 255, ${(cellAlpha * 0.88).toFixed(3)})`
          : `rgba(235, 232, 255, ${(cellAlpha * 0.52).toFixed(3)})`
        ctx.fill()

        if (smoothFalloff > 0.26) {
          rgbEdges.push({ cell, alpha: smoothFalloff * globalFade })
        }
      }

      const prevComp = ctx.globalCompositeOperation
      ctx.globalCompositeOperation = 'source-over'
      ctx.lineWidth = 1.25

      const channels: Array<{ dx: number; dy: number; color: string }> = [
        { dx: 1.8, dy: -0.8, color: 'rgba(255, 142, 110, ' },
        { dx: 0, dy: 0, color: 'rgba(255, 255, 255, ' },
        { dx: -1.8, dy: 0.8, color: 'rgba(139, 124, 255, ' },
      ]

      for (let ch = 0; ch < channels.length; ch++) {
        const { dx, dy, color } = channels[ch]
        for (let i = 0; i < rgbEdges.length; i++) {
          const { cell, alpha } = rgbEdges[i]
          ctx.strokeStyle = `${color}${(alpha * 0.82).toFixed(3)})`
          ctx.beginPath()
          ctx.moveTo(cell.x0 + dx, cell.y0 + dy)
          ctx.lineTo(cell.x1 + dx, cell.y1 + dy)
          ctx.lineTo(cell.x2 + dx, cell.y2 + dy)
          ctx.closePath()
          ctx.stroke()
        }
      }

      ctx.globalCompositeOperation = prevComp
    }, [])

    useImperativeHandle(
      ref,
      () => ({
        updateWave: renderWave,
      }),
      [renderWave],
    )

    useEffect(() => {
      if (canvasRef.current) canvasRef.current.style.visibility = 'hidden'
      buildGrid()
      renderWave(Math.max(0, lastPhaseRef.current))

      const onResize = () => {
        buildGrid()
        const p = lastPhaseRef.current
        lastPhaseRef.current = -1
        renderWave(Math.max(0, p))
      }
      window.addEventListener('resize', onResize, { passive: true })
      return () => window.removeEventListener('resize', onResize)
    }, [buildGrid, renderWave])

    return (
      <canvas
        ref={canvasRef}
        className="phase3-shockwave-canvas"
        aria-hidden="true"
      />
    )
  },
)
