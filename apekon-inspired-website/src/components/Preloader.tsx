import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import gsap from 'gsap'
import { brand } from '../config/brand'
import './Preloader.css'

type IsoTriangle = {
  x0: number
  y0: number
  x1: number
  y1: number
  x2: number
  y2: number
  cx: number
  cy: number
  dist: number
  jitter: number
  seed: number
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

export default function Preloader() {
  const [complete, setComplete] = useState(false)
  const layerRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const markRef = useRef<HTMLDivElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (window.location.pathname !== '/') return
    const reduceMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.classList.contains('a11y-reduced-motion')
    if (reduceMotion) {
      window.dispatchEvent(new CustomEvent('fakhri:hero-reveal'))
      window.dispatchEvent(new CustomEvent('fakhri:preloader-complete'))
      const timer = window.setTimeout(() => setComplete(true), 80)
      return () => window.clearTimeout(timer)
    }

    const canvas = canvasRef.current
    const overlay = overlayRef.current
    const layer = layerRef.current
    const context2d = canvas?.getContext('2d')
    if (!canvas || !overlay || !layer || !context2d) {
      throw new Error('Unable to initialize the preloader Canvas 2D shockwave.')
    }

    const cellSize = 36
    const rowHeight = (cellSize * Math.sqrt(3)) / 2
    const bandWidth = cellSize * 2.25
    const wave = { radius: 0 }
    let triangles: IsoTriangle[] = []
    let width = 0
    let height = 0
    let pixelRatio = 1
    let waveActive = false
    let revealStarted = false
    let progressFrame = 0
    let revealTween: gsap.core.Tween | null = null

    const hash2d = (a: number, b: number) => {
      const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123
      return h - Math.floor(h)
    }

    const buildGrid = () => {
      width = window.innerWidth
      height = window.innerHeight
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context2d.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      context2d.lineCap = 'round'
      context2d.lineJoin = 'round'

      const centerX = width / 2
      const centerY = height / 2
      const columns = Math.ceil(width / (cellSize * 0.5)) + 4
      const rows = Math.ceil(height / rowHeight) + 3
      const vertex = (col: number, row: number): [number, number] => [col * cellSize * 0.5, row * rowHeight]

      const next: IsoTriangle[] = []
      for (let row = -1; row < rows; row += 1) {
        for (let col = -2; col < columns; col += 1) {
          const isUp = (row + col) % 2 === 0
          const [x0, y0] = isUp ? vertex(col, row + 1) : vertex(col, row)
          const [x1, y1] = isUp ? vertex(col + 1, row) : vertex(col + 2, row)
          const [x2, y2] = isUp ? vertex(col + 2, row + 1) : vertex(col + 1, row + 1)
          const cx = (x0 + x1 + x2) / 3
          const cy = (y0 + y1 + y2) / 3
          const dist = Math.hypot(cx - centerX, cy - centerY)
          const seed = hash2d(col + 19, row + 37)
          next.push({
            x0,
            y0,
            x1,
            y1,
            x2,
            y2,
            cx,
            cy,
            dist,
            jitter: (seed - 0.5) * cellSize * 0.95,
            seed,
          })
        }
      }
      triangles = next
    }

    const drawPreloaderHalo = (time: number) => {
      context2d.clearRect(0, 0, width, height)
      const haloRadius = Math.min(width, height) * 0.34
      context2d.lineWidth = 0.75
      for (const tri of triangles) {
        if (tri.dist > haloRadius) continue
        const falloff = 1 - tri.dist / haloRadius
        const shimmer = 0.55 + 0.45 * Math.sin(time * 2.4 + tri.seed * 6.283)
        const alpha = falloff * falloff * shimmer * 0.11
        if (alpha <= 0.008) continue
        context2d.strokeStyle = `rgba(20, 20, 20, ${(alpha * 1.4).toFixed(3)})`
        context2d.beginPath()
        context2d.moveTo(tri.x0, tri.y0)
        context2d.lineTo(tri.x1, tri.y1)
        context2d.lineTo(tri.x2, tri.y2)
        context2d.closePath()
        context2d.stroke()
      }
    }

    const drawWave = (time = 0) => {
      if (!waveActive) {
        drawPreloaderHalo(time)
        return
      }

      context2d.clearRect(0, 0, width, height)
      const centerX = width / 2
      const centerY = height / 2
      const maxRadius = Math.hypot(centerX, centerY) + bandWidth + cellSize
      const outerSolidRadius = wave.radius + bandWidth * 0.65
      const dissolve = smoothstep(maxRadius, maxRadius - bandWidth * 1.15, wave.radius)

      // Solid #ffffff outer region untouched by the expanding shockwave
      if (outerSolidRadius < maxRadius) {
        context2d.fillStyle = '#ffffff'
        context2d.beginPath()
        context2d.rect(0, 0, width, height)
        if (outerSolidRadius > 1) {
          context2d.arc(centerX, centerY, outerSolidRadius, 0, Math.PI * 2, true)
        }
        context2d.fill('evenodd')
      }

      const activeMaxDist = outerSolidRadius + cellSize * 1.15
      const activeMinDist = wave.radius - bandWidth * 1.35

      for (const tri of triangles) {
        if (tri.dist > activeMaxDist || tri.dist < activeMinDist) continue

        const open = clamp01((wave.radius - (tri.dist + tri.jitter)) / bandWidth)

        // Unopened / shrinking #ffffff isometric triangle cell
        if (open < 0.98) {
          const shrink = 1 - smoothstep(0.12, 0.98, open)
          const padScale = open <= 0.04 ? 1.035 : shrink
          const fillAlpha = 1 - smoothstep(0.58, 1.0, open)
          if (padScale > 0.02 && fillAlpha > 0.01) {
            context2d.fillStyle = `rgba(255, 255, 255, ${fillAlpha.toFixed(3)})`
            context2d.beginPath()
            context2d.moveTo(tri.cx + (tri.x0 - tri.cx) * padScale, tri.cy + (tri.y0 - tri.cy) * padScale)
            context2d.lineTo(tri.cx + (tri.x1 - tri.cx) * padScale, tri.cy + (tri.y1 - tri.cy) * padScale)
            context2d.lineTo(tri.cx + (tri.x2 - tri.cx) * padScale, tri.cy + (tri.y2 - tri.cy) * padScale)
            context2d.closePath()
            context2d.fill()
          }
        }

        // Shockwave isometric perimeter wireframe with RGB chromatic edges
        const waveEnvelope = Math.sin(open * Math.PI)
        if (waveEnvelope <= 0.01) continue

        const flicker = 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(time * 22 + tri.seed * 12.9898))
        const alpha = waveEnvelope * flicker * dissolve
        if (alpha <= 0.015) continue

        const edgeScale = 1 - open * 0.24
        const sx0 = tri.cx + (tri.x0 - tri.cx) * edgeScale
        const sy0 = tri.cy + (tri.y0 - tri.cy) * edgeScale
        const sx1 = tri.cx + (tri.x1 - tri.cx) * edgeScale
        const sy1 = tri.cy + (tri.y1 - tri.cy) * edgeScale
        const sx2 = tri.cx + (tri.x2 - tri.cx) * edgeScale
        const sy2 = tri.cy + (tri.y2 - tri.cy) * edgeScale

        context2d.lineWidth = 0.85

        // Crisp obsidian black secondary chromatic offset
        context2d.strokeStyle = `rgba(20, 20, 20, ${(alpha * 0.52).toFixed(3)})`
        context2d.beginPath()
        context2d.moveTo(sx0 + 0.9, sy0)
        context2d.lineTo(sx1 + 0.9, sy1)
        context2d.lineTo(sx2 + 0.9, sy2)
        context2d.closePath()
        context2d.stroke()

        // Crisp crimson red wireframe
        context2d.strokeStyle = `rgba(201, 29, 29, ${(alpha * 0.85).toFixed(3)})`
        context2d.beginPath()
        context2d.moveTo(sx0, sy0)
        context2d.lineTo(sx1, sy1)
        context2d.lineTo(sx2, sy2)
        context2d.closePath()
        context2d.stroke()
      }
    }

    buildGrid()
    window.addEventListener('resize', buildGrid, { passive: true })
    gsap.ticker.add(drawWave)

    const finishReveal = () => {
      waveActive = false
      gsap.ticker.remove(drawWave)
      context2d.clearRect(0, 0, width, height)
      layer.classList.add('is-complete')
      window.dispatchEvent(new CustomEvent('fakhri:preloader-complete'))
      setComplete(true)
    }

    const startHeroReveal = () => {
      if (revealStarted) return
      revealStarted = true
      waveActive = true
      overlay.classList.add('is-wiping')
      window.dispatchEvent(new CustomEvent('fakhri:hero-reveal'))
      const maxRadius = Math.hypot(width / 2, height / 2) + bandWidth + cellSize
      revealTween = gsap.to(wave, {
        radius: maxRadius,
        duration: 1.08,
        ease: 'power3.out',
        onComplete: finishReveal,
      })
    }

    let minDurationMet = false
    let webglReady = Boolean((window as Window & { __fakhriWebglReady?: boolean }).__fakhriWebglReady)
    const maybeTriggerReveal = () => {
      if (!revealStarted && minDurationMet && webglReady) {
        if (countRef.current) countRef.current.textContent = '100'
        markRef.current?.style.setProperty('--fill', '100%')
        startHeroReveal()
      }
    }

    const onWebglReady = () => {
      webglReady = true
      maybeTriggerReveal()
    }
    window.addEventListener('fakhri:webgl-ready', onWebglReady, { once: true })

    const startedAt = performance.now()
    const updateProgress = (now: number) => {
      const elapsed = now - startedAt
      const rawPct = Math.floor((elapsed / 1650) * 100)
      const cap = webglReady ? 100 : 94
      const next = Math.min(cap, rawPct)
      if (countRef.current) {
        countRef.current.textContent = String(next).padStart(3, '0')
      }
      markRef.current?.style.setProperty('--fill', `${next}%`)
      if (next < 100 && !revealStarted) progressFrame = requestAnimationFrame(updateProgress)
    }
    progressFrame = requestAnimationFrame(updateProgress)

    const exitTimer = window.setTimeout(() => {
      if (!revealStarted) {
        if (countRef.current) countRef.current.textContent = '100'
        markRef.current?.style.setProperty('--fill', '100%')
        startHeroReveal()
      }
    }, 4200)

    const animationContext = gsap.context(() => {
      const timeline = gsap.timeline()
      timeline.set('.preloader', { visibility: 'visible' })
      timeline.fromTo('.preloader__mark', { opacity: 0, scale: 0.78, rotate: -8 }, {
        opacity: 1, scale: 1, rotate: 0, duration: 0.52, ease: 'power3.out', force3D: true,
      }, 0.08)
      timeline.fromTo('.preloader__name', { y: 18, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', force3D: true,
      }, 0.38)
      timeline.to('.preloader__count', { y: -14, opacity: 0, duration: 0.22, ease: 'power2.in', force3D: true }, 1.62)
      timeline.to('.preloader__mark', { scale: 1.16, opacity: 0, duration: 0.32, ease: 'power2.in', force3D: true }, 1.65)
      timeline.call(() => {
        minDurationMet = true
        maybeTriggerReveal()
      }, [], 1.78)
    })

    return () => {
      cancelAnimationFrame(progressFrame)
      window.clearTimeout(exitTimer)
      window.removeEventListener('fakhri:webgl-ready', onWebglReady)
      window.removeEventListener('resize', buildGrid)
      gsap.ticker.remove(drawWave)
      revealTween?.kill()
      animationContext.revert()
    }
  }, [])

  if (complete || window.location.pathname !== '/') return null

  return (
    <div className="preloader-layer" ref={layerRef}>
      <div className="preloader" ref={overlayRef} role="status" aria-label={`Loading ${brand.name}`}>
        <canvas className="preloader__wave" ref={canvasRef} aria-hidden="true" />
        <div className="preloader__counter">
          <span className="preloader__count" ref={countRef}>000</span>
          <span>Loading</span>
        </div>
        <div className="preloader__identity">
          <div className="preloader__mark" ref={markRef} aria-hidden="true" style={{ '--fill': '0%' } as CSSProperties}>
            <svg viewBox="0 0 80 80">
              <path className="preloader__mark-outline" d="M23 16h34v11H36v9h18v11H36v17H23V16Z" />
              <path className="preloader__mark-fill" d="M23 16h34v11H36v9h18v11H36v17H23V16Z" />
            </svg>
          </div>
          <div className="preloader__name">{brand.name}</div>
        </div>
      </div>
    </div>
  )
}
