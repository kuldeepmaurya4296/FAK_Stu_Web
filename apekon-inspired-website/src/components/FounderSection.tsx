import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Default high-contrast monochrome portrait URL. Swap imageSrc prop anytime
 * to replace the photo without touching the triangle wipe or shatter code.
 */
export const FOUNDER_IMAGE_SRC =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85'

const DEFAULT_BIO =
  'For over a decade I have architected AI products, spatial interfaces, and resilient software systems across finance, media, neurotech, and research labs — combining engineering rigor with quiet visual craft.'

interface RectTri {
  cx: number
  cy: number
  v0x: number
  v0y: number
  v1x: number
  v1y: number
  v2x: number
  v2y: number
  revealDelay: number
  hoverGlow: number
}

function hashCell(a: number, b: number): number {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

function buildGrayscaleBuffer(img: HTMLImageElement, w: number, h: number): HTMLCanvasElement | null {
  if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0 || w <= 0 || h <= 0) {
    return null
  }
  const off = document.createElement('canvas')
  off.width = Math.round(w)
  off.height = Math.round(h)
  const octx = off.getContext('2d')
  if (!octx) return null

  const scale = Math.max(off.width / img.naturalWidth, off.height / img.naturalHeight)
  const dw = img.naturalWidth * scale
  const dh = img.naturalHeight * scale
  const dx = (off.width - dw) * 0.5
  const dy = (off.height - dh) * 0.22

  try {
    octx.save()
    octx.filter = 'grayscale(100%) contrast(1.2) brightness(0.95)'
    octx.drawImage(img, dx, dy, dw, dh)
    octx.restore()
    return off
  } catch {
    return null
  }
}

export default function FounderSection({
  imageSrc = FOUNDER_IMAGE_SRC,
  firstName = 'Andreas',
  lastName = 'Zorpidis',
  bioLabel = '[BEHIND APEKON]',
  bioText = DEFAULT_BIO,
  entered = false,
  reduceMotion = false,
  onNavigate,
}: {
  imageSrc?: string
  firstName?: string
  lastName?: string
  bioLabel?: string
  bioText?: string
  entered?: boolean
  reduceMotion?: boolean
  onNavigate?: (href: string) => void
}) {
  const portraitRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const bufferCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const trisRef = useRef<RectTri[]>([])
  const mouseRef = useRef({ x: -999, y: -999, inside: false })
  const boxRectRef = useRef({ left: 0, top: 0, width: 340, height: 453 })
  const enteredAtRef = useRef<number | null>(null)
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'missing'>('loading')

  const syncPhotoBuffer = useCallback((w: number, h: number) => {
    const img = imgRef.current
    if (!img) return
    const nextBuf = buildGrayscaleBuffer(img, w, h)
    if (nextBuf) bufferCanvasRef.current = nextBuf
  }, [])

  useEffect(() => {
    const img = imgRef.current
    if (!img) return
    if (img.complete && img.naturalWidth > 0) {
      const rect = portraitRef.current?.getBoundingClientRect()
      if (rect && rect.width > 0) syncPhotoBuffer(rect.width, rect.height)
    }
  }, [imageSrc, syncPhotoBuffer])

  useEffect(() => {
    if ((entered || reduceMotion) && enteredAtRef.current === null) {
      enteredAtRef.current = performance.now()
    }
  }, [entered, reduceMotion])

  // Isometric wipe (0.8s) -> stop rAF + hide canvas when idle -> wake rAF on portrait hover
  useEffect(() => {
    const box = portraitRef.current
    const canvas = canvasRef.current
    if (!box || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let w = 340
    let h = 453

    const refreshBoxRect = () => {
      const rect = box.getBoundingClientRect()
      boxRectRef.current = {
        left: rect.left,
        top: rect.top,
        width: rect.width || 340,
        height: rect.height || 453,
      }
      return boxRectRef.current
    }

    const buildGrid = () => {
      const rect = refreshBoxRect()
      w = Math.max(1, rect.width)
      h = Math.max(1, rect.height)
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)

      syncPhotoBuffer(w, h)

      const side = Math.max(24, Math.min(34, Math.round(w * 0.088)))
      const triH = (side * Math.sqrt(3)) / 2
      const half = side * 0.5
      const cols = Math.ceil(w / half) + 3
      const rows = Math.ceil(h / triH) + 3
      const cells: RectTri[] = []

      for (let r = -1; r < rows; r++) {
        const yTop = r * triH
        const yBot = (r + 1) * triH
        const shift = r % 2 === 0 ? 0 : half

        for (let c = -1; c < cols; c++) {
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
          if (cx < -half || cx > w + half || cy < -triH || cy > h + triH) continue

          const seed = hashCell(c, r)
          const diagOrder = ((cx / w) * 0.55 + (cy / h) * 0.45) * 0.52 + seed * 0.18

          cells.push({
            cx,
            cy,
            v0x: x0 - cx,
            v0y: y0 - cy,
            v1x: x1 - cx,
            v1y: y1 - cy,
            v2x: x2 - cx,
            v2y: y2 - cy,
            revealDelay: Math.min(0.62, Math.max(0, diagOrder)),
            hoverGlow: 0,
          })
        }
      }

      trisRef.current = cells
    }

    buildGrid()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(buildGrid) : null
    ro?.observe(box)
    window.addEventListener('resize', buildGrid, { passive: true })

    if (reduceMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      canvas.style.visibility = 'hidden'
      return () => {
        ro?.disconnect()
        window.removeEventListener('resize', buildGrid)
      }
    }

    const HOVER_RADIUS = 92
    const WIPE_MS = 800
    const GRID_FADE_MS = 260
    let rafId = 0

    const renderFrame = (nowMs: number): boolean => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const tris = trisRef.current
      const m = mouseRef.current
      const buf = bufferCanvasRef.current

      let elapsed = 0
      if (enteredAtRef.current !== null) {
        elapsed = Math.max(0, nowMs - enteredAtRef.current)
      } else if (entered) {
        enteredAtRef.current = nowMs
      }

      const wipeProgress =
        enteredAtRef.current === null ? 0 : Math.min(1, elapsed / WIPE_MS)
      const wipeLinesAlpha =
        wipeProgress < 1
          ? 1
          : Math.max(0, 1 - (elapsed - WIPE_MS) / GRID_FADE_MS)

      const wipeActive = wipeProgress < 1 || wipeLinesAlpha > 0.005

      if (wipeActive) {
        for (let i = 0; i < tris.length; i++) {
          const tri = tris[i]
          const localT = Math.max(
            0,
            Math.min(1, (wipeProgress - tri.revealDelay) / Math.max(0.16, 1 - tri.revealDelay)),
          )
          const eased = 1 - Math.pow(1 - localT, 3)

          if (eased < 0.995) {
            ctx.beginPath()
            ctx.moveTo(tri.cx + tri.v0x, tri.cy + tri.v0y)
            ctx.lineTo(tri.cx + tri.v1x, tri.cy + tri.v1y)
            ctx.lineTo(tri.cx + tri.v2x, tri.cy + tri.v2y)
            ctx.closePath()
            ctx.fillStyle = '#060606'
            ctx.fill()

            if (eased > 0.04) {
              const flipX = Math.max(0.06, eased)
              const flipY = 0.4 + 0.6 * eased
              ctx.save()
              ctx.translate(tri.cx, tri.cy)
              ctx.scale(flipX, flipY)
              ctx.beginPath()
              ctx.moveTo(tri.v0x, tri.v0y)
              ctx.lineTo(tri.v1x, tri.v1y)
              ctx.lineTo(tri.v2x, tri.v2y)
              ctx.closePath()
              if (buf) {
                ctx.save()
                ctx.clip()
                ctx.globalAlpha = eased
                ctx.drawImage(buf, -tri.cx, -tri.cy, w, h)
                ctx.restore()
              }
              ctx.strokeStyle = `rgba(255, 255, 255, ${(0.34 * wipeLinesAlpha).toFixed(3)})`
              ctx.lineWidth = 0.85
              ctx.stroke()
              ctx.restore()
            }
          } else if (wipeLinesAlpha > 0.005) {
            ctx.beginPath()
            ctx.moveTo(tri.cx + tri.v0x, tri.cy + tri.v0y)
            ctx.lineTo(tri.cx + tri.v1x, tri.cy + tri.v1y)
            ctx.lineTo(tri.cx + tri.v2x, tri.cy + tri.v2y)
            ctx.closePath()
            ctx.strokeStyle = `rgba(255, 255, 255, ${(0.22 * wipeLinesAlpha).toFixed(3)})`
            ctx.lineWidth = 0.75
            ctx.stroke()
          }
        }
      }

      let hasHoverGlow = false
      if (wipeProgress >= 0.9) {
        for (let i = 0; i < tris.length; i++) {
          const tri = tris[i]
          let targetGlow = 0
          if (m.inside) {
            const dist = Math.hypot(tri.cx - m.x, tri.cy - m.y)
            if (dist < HOVER_RADIUS) {
              const k = 1 - dist / HOVER_RADIUS
              targetGlow = k * k * (3 - 2 * k)
            }
          }
          tri.hoverGlow += (targetGlow - tri.hoverGlow) * (targetGlow > tri.hoverGlow ? 0.2 : 0.1)
          if (tri.hoverGlow < 0.008) {
            tri.hoverGlow = 0
            continue
          }
          hasHoverGlow = true

          ctx.beginPath()
          ctx.moveTo(tri.cx + tri.v0x, tri.cy + tri.v0y)
          ctx.lineTo(tri.cx + tri.v1x, tri.cy + tri.v1y)
          ctx.lineTo(tri.cx + tri.v2x, tri.cy + tri.v2y)
          ctx.closePath()

          ctx.fillStyle = `rgba(255, 255, 255, ${(0.045 * tri.hoverGlow).toFixed(3)})`
          ctx.fill()
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.22 * tri.hoverGlow).toFixed(3)})`
          ctx.lineWidth = 0.75
          ctx.stroke()
        }
      }

      return (entered && wipeActive) || m.inside || hasHoverGlow
    }

    const startLoop = () => {
      if (rafId !== 0) return
      if (canvas.style.visibility !== 'visible') canvas.style.visibility = 'visible'
      const loop = (now: number) => {
        const keepGoing = renderFrame(now)
        if (keepGoing) {
          rafId = requestAnimationFrame(loop)
        } else {
          rafId = 0
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          canvas.style.visibility = 'hidden'
        }
      }
      rafId = requestAnimationFrame(loop)
    }

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      refreshBoxRect()
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const rect = boxRectRef.current
      mouseRef.current.x = e.clientX - rect.left
      mouseRef.current.y = e.clientY - rect.top
      mouseRef.current.inside =
        mouseRef.current.x >= 0 &&
        mouseRef.current.x <= rect.width &&
        mouseRef.current.y >= 0 &&
        mouseRef.current.y <= rect.height
      if (mouseRef.current.inside) startLoop()
    }

    const onPointerLeave = () => {
      mouseRef.current.inside = false
    }

    box.addEventListener('pointerenter', onPointerEnter, { passive: true })
    box.addEventListener('pointermove', onPointerMove, { passive: true })
    box.addEventListener('pointerleave', onPointerLeave)

    if (!entered) {
      canvas.style.visibility = 'visible'
      renderFrame(performance.now())
    } else {
      startLoop()
    }

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId)
      ro?.disconnect()
      window.removeEventListener('resize', buildGrid)
      box.removeEventListener('pointerenter', onPointerEnter)
      box.removeEventListener('pointermove', onPointerMove)
      box.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [entered, reduceMotion, syncPhotoBuffer])

  const bioWords = bioText.trim().split(/\s+/)

  return (
    <section className="section founder-section team" id="team">
      <div className="founder-container">
        <div className="pin-host">
          <div className="founder-hero-stage">
          <div className="founder-portrait-anchor">
            <div
              ref={portraitRef}
              className="founder-portrait-frame"
              aria-label={`Portrait of ${firstName} ${lastName}`}
            >
              <img
                ref={imgRef}
                src={imageSrc}
                crossOrigin="anonymous"
                alt={`${firstName} ${lastName}`}
                className={`founder-photo ${imgStatus === 'missing' ? 'is-missing' : ''}`}
                onLoad={() => {
                  setImgStatus('loaded')
                  const rect = portraitRef.current?.getBoundingClientRect()
                  if (rect && rect.width > 0) syncPhotoBuffer(rect.width, rect.height)
                }}
                onError={() => setImgStatus('missing')}
              />
              {imgStatus === 'missing' && (
                <div className="founder-photo-fallback" aria-hidden="true" />
              )}
              <div className="founder-photo-vignette" aria-hidden="true" />
              <canvas ref={canvasRef} className="founder-tri-canvas" />
            </div>
          </div>

          <div className="founder-typography-layer" aria-label={`${firstName} ${lastName}`}>
            <div className="founder-name-wrap founder-name-wrap--first">
              <h2 className="founder-name-line founder-name-line--first">
                {firstName}
              </h2>
            </div>
            <div className="founder-name-wrap founder-name-wrap--last">
              <h2 className="founder-name-line founder-name-line--last">
                {lastName}
              </h2>
            </div>
          </div>
          </div>
        </div>

        <div className="founder-bio-row">
          <span className="founder-bio-label">{bioLabel}</span>

          <div className="founder-bio-content">
            <p className="founder-bio-text">
              {bioWords.map((word, idx) => (
                <span className="founder-bio-word" key={`${word}-${idx}`}>
                  {word}{' '}
                </span>
              ))}
            </p>

            <div className="founder-links">
              <a
                href="#contact"
                data-cursor="magnetic"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault()
                    onNavigate('#contact')
                  }
                }}
              >
                Start a conversation
              </a>
              <a
                href="#work"
                data-cursor="magnetic"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault()
                    onNavigate('#work')
                  }
                }}
              >
                Products
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
