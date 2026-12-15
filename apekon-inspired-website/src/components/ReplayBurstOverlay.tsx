import { useEffect, useRef } from 'react'

function hashCell(a: number, b: number): number {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

/**
 * Full-screen isometric triangle wireframe burst played when re-triggering
 * the tour from the footer ("TAKE THE TOUR AGAIN").
 * Capped at dpr 1.5 and stays hidden with zero rAF when idle.
 */
export function ReplayBurstOverlay({ burstId }: { burstId: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    if (burstId <= 0) {
      canvas.style.visibility = 'hidden'
      return
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const w = Math.max(1, window.innerWidth)
    const h = Math.max(1, window.innerHeight)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    canvas.style.visibility = 'visible'

    const side = Math.max(36, Math.min(54, Math.round(Math.min(w, h) * 0.055)))
    const triH = (side * Math.sqrt(3)) / 2
    const half = side * 0.5
    const cols = Math.ceil(w / half) + 4
    const rows = Math.ceil(h / triH) + 3
    const originX = w * 0.5
    const originY = h * 0.88
    const maxDist = Math.max(1, Math.hypot(w * 0.55, h * 0.92))

    interface BurstCell {
      x0: number
      y0: number
      x1: number
      y1: number
      x2: number
      y2: number
      normDist: number
      seed: number
    }

    const cells: BurstCell[] = []
    for (let r = -1; r < rows; r++) {
      const yTop = r * triH
      const yBot = (r + 1) * triH
      const shift = r % 2 === 0 ? 0 : half
      for (let c = -2; c < cols; c++) {
        const xBase = c * half + shift
        const pointUp = (r + c) % 2 === 0
        const x0 = pointUp ? xBase : xBase - half
        const y0 = yTop
        const x1 = pointUp ? xBase - half : xBase + half
        const y1 = pointUp ? yBot : yTop
        const x2 = pointUp ? xBase + half : xBase
        const y2 = yBot
        const cx = (x0 + x1 + x2) / 3
        const cy = (y0 + y1 + y2) / 3
        cells.push({
          x0,
          y0,
          x1,
          y1,
          x2,
          y2,
          normDist: Math.hypot(cx - originX, cy - originY) / maxDist,
          seed: hashCell(c, r),
        })
      }
    }

    let rafId = 0
    const start = performance.now()
    const DURATION_MS = 860

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION_MS)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const wave = t * 1.32 - 0.1
      const band = 0.26
      const globalFade = Math.min(1, t * 5) * Math.min(1, (1 - t) * 3.5)

      if (globalFade > 0.004) {
        const flickBucket = Math.floor(t * 28)
        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i]
          const absDiff = Math.abs(cell.normDist - wave)
          if (absDiff > band) continue

          const intensity = 1 - absDiff / band
          if (hashCell(cell.seed * 17.3, flickBucket) > 0.42 + intensity * 0.58) continue

          ctx.beginPath()
          ctx.moveTo(cell.x0, cell.y0)
          ctx.lineTo(cell.x1, cell.y1)
          ctx.lineTo(cell.x2, cell.y2)
          ctx.closePath()

          if (cell.seed > 0.65) {
            ctx.fillStyle = `rgba(255, 255, 255, ${(intensity * 0.18 * globalFade).toFixed(3)})`
            ctx.fill()
          }
          ctx.strokeStyle = `rgba(255, 255, 255, ${(intensity * 0.68 * globalFade).toFixed(3)})`
          ctx.lineWidth = 1.05
          ctx.stroke()
        }
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        ctx.clearRect(0, 0, w, h)
        canvas.style.visibility = 'hidden'
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      canvas.style.visibility = 'hidden'
    }
  }, [burstId])

  return (
    <canvas
      ref={canvasRef}
      className="replay-burst-overlay"
      aria-hidden="true"
    />
  )
}
