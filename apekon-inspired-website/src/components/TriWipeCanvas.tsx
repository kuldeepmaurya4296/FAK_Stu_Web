import { useEffect, useRef } from 'react'

/**
 * Lightweight Canvas 2D triangular wireframe wipe rendered when a card or CTA settles into focus.
 * Capped at dpr 1.5, observes container resizes, and uses a subtle translucent lattice when unrevealed
 * so underlying media never turns into a solid blank placeholder.
 */
export function TriWipeCanvas({ revealed }: { revealed: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const prevRevealedRef = useRef(revealed)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let metrics = { w: 480, h: 360, dpr: Math.min(window.devicePixelRatio || 1, 1.5) }
    const syncSize = () => {
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(1, rect.width || 480)
      const h = Math.max(1, rect.height || 360)
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      metrics = { w, h, dpr }
      const pw = Math.round(w * dpr)
      const ph = Math.round(h * dpr)
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw
        canvas.height = ph
      }
    }
    syncSize()

    const drawGrid = (progress: number, alphaScale: number, idleOverlay = false) => {
      const { w, h, dpr } = metrics
      const side = 42
      const triH = (side * Math.sqrt(3)) / 2
      const half = side * 0.5
      const cols = Math.ceil(w / half) + 3
      const rows = Math.ceil(h / triH) + 2

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      if (alphaScale <= 0.005) return

      const wave = progress * 1.35 - 0.12
      const band = 0.28

      for (let r = -1; r < rows; r++) {
        const yTop = r * triH
        const yBot = (r + 1) * triH
        const rowShift = r % 2 === 0 ? 0 : half
        for (let c = -1; c < cols; c++) {
          const xBase = c * half + rowShift
          const pointUp = (r + c) % 2 === 0
          const x0 = pointUp ? xBase : xBase - half
          const y0 = yTop
          const x1 = pointUp ? xBase - half : xBase + half
          const y1 = pointUp ? yBot : yTop
          const x2 = pointUp ? xBase + half : xBase
          const y2 = yBot

          const cx = (x0 + x1 + x2) / 3
          const cy = (y0 + y1 + y2) / 3
          const diagPos = (cx / w) * 0.72 + (cy / h) * 0.28
          const diff = diagPos - wave
          const intensity = Math.max(0, 1 - Math.abs(diff) / band)

          if (idleOverlay) {
            ctx.beginPath()
            ctx.moveTo(x0, y0)
            ctx.lineTo(x1, y1)
            ctx.lineTo(x2, y2)
            ctx.closePath()
            ctx.strokeStyle = 'rgba(136, 8, 8, 0.12)'
            ctx.lineWidth = 0.75
            ctx.stroke()
            continue
          }

          if (intensity > 0.02 || diagPos > wave) {
            ctx.beginPath()
            ctx.moveTo(x0, y0)
            ctx.lineTo(x1, y1)
            ctx.lineTo(x2, y2)
            ctx.closePath()

            if (diagPos > wave) {
              ctx.fillStyle = `rgba(248, 248, 248, ${(0.22 * alphaScale).toFixed(3)})`
              ctx.fill()
            }
            if (intensity > 0.02) {
              ctx.strokeStyle = `rgba(136, 8, 8, ${(intensity * 0.56 * alphaScale).toFixed(3)})`
              ctx.lineWidth = 1
              ctx.stroke()
            }
          }
        }
      }
    }

    const onResize = () => {
      syncSize()
      if (!revealed) {
        drawGrid(0, 1, true)
      }
    }
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null
    ro?.observe(canvas)
    window.addEventListener('resize', onResize, { passive: true })

    if (!revealed) {
      canvas.style.visibility = 'visible'
      drawGrid(0, 1, true)
      prevRevealedRef.current = false
      return () => {
        ro?.disconnect()
        window.removeEventListener('resize', onResize)
      }
    }

    const justEntered = !prevRevealedRef.current
    prevRevealedRef.current = true
    if (!justEntered) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      canvas.style.visibility = 'hidden'
      return () => {
        ro?.disconnect()
        window.removeEventListener('resize', onResize)
      }
    }

    canvas.style.visibility = 'visible'
    let rafId = 0
    const start = performance.now()
    const duration = 820
    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - raw, 3)
      const fade = raw < 0.8 ? 1 : Math.max(0, 1 - (raw - 0.8) / 0.2)
      drawGrid(eased, fade, false)
      if (raw < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        canvas.style.visibility = 'hidden'
      }
    }
    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      ro?.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [revealed])

  return <canvas ref={canvasRef} className="tri-wireframe-overlay" aria-hidden="true" />
}
