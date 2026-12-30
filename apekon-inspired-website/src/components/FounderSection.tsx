import { useCallback, useEffect, useRef, useState } from 'react'
import {
  FAKHRI_PARTNER_BRANDS,
  OFFICIAL_FAKHRI_IT_SERVICES,
  ORGANIZATION_LEADERSHIP,
  PUBLISHED_TESTIMONIALS,
} from '../data/ecosystem'

export const FOUNDER_IMAGE_SRC = ORGANIZATION_LEADERSHIP[0].photoSrc

const DEFAULT_BIO =
  'Established in 2016 in Koh-E-Fiza, Bhopal, Fakhri has grown from an Amazon GOLD & SPN marketplace partner (with 40+ reported Fakhri IT Services team members) into a central ecosystem encompassing FETA, DMAX, FlexSell Wholesale, Jamaat Cloud, Fakhri HRMS, and Workspace — guided by Founder Abdul Quadir and Co-Founder Hamza Saify.'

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
  imageSrc,
  firstName,
  lastName,
  bioLabel = '[LEADERSHIP & CREDIBILITY • EST. 2016]',
  bioText = DEFAULT_BIO,
  entered = false,
  reduceMotion = false,
  onNavigate,
  onOpenContact,
}: {
  imageSrc?: string
  firstName?: string
  lastName?: string
  bioLabel?: string
  bioText?: string
  entered?: boolean
  reduceMotion?: boolean
  onNavigate?: (href: string) => void
  onOpenContact?: (triggerEl?: HTMLElement | null) => void
}) {
  const [leaderIdx, setLeaderIdx] = useState(0)
  const activeLeader = ORGANIZATION_LEADERSHIP[leaderIdx] || ORGANIZATION_LEADERSHIP[0]
  const resolvedFirstName = firstName ?? activeLeader.firstName
  const resolvedLastName = lastName ?? activeLeader.lastName
  const resolvedImageSrc = imageSrc ?? activeLeader.photoSrc

  const portraitRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const bufferCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const trisRef = useRef<RectTri[]>([])
  const mouseRef = useRef({ x: -999, y: -999, inside: false })
  const boxRectRef = useRef({ left: 0, top: 0, width: 340, height: 453 })
  const enteredAtRef = useRef<number | null>(null)
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'missing'>('loading')
  const [useCors, setUseCors] = useState(true)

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
  }, [resolvedImageSrc, syncPhotoBuffer])

  useEffect(() => {
    if ((entered || reduceMotion) && enteredAtRef.current === null) {
      enteredAtRef.current = performance.now()
    }
  }, [entered, reduceMotion])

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
            ctx.fillStyle = '#ffffff'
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
              ctx.strokeStyle = `rgba(136, 8, 8, ${(0.38 * wipeLinesAlpha).toFixed(3)})`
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
            ctx.strokeStyle = `rgba(136, 8, 8, ${(0.24 * wipeLinesAlpha).toFixed(3)})`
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

          ctx.fillStyle = `rgba(136, 8, 8, ${(0.06 * tri.hoverGlow).toFixed(3)})`
          ctx.fill()
          ctx.strokeStyle = `rgba(136, 8, 8, ${(0.32 * tri.hoverGlow).toFixed(3)})`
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
              aria-label={`Portrait of ${resolvedFirstName} ${resolvedLastName}`}
            >
              <img
                key={`${resolvedImageSrc}-${useCors ? 'cors' : 'nocors'}`}
                ref={imgRef}
                src={resolvedImageSrc}
                crossOrigin={useCors ? 'anonymous' : undefined}
                alt={`${resolvedFirstName} ${resolvedLastName} — ${activeLeader.role}`}
                loading="lazy"
                decoding="async"
                className={`founder-photo ${imgStatus === 'missing' ? 'is-missing' : ''}`}
                onLoad={() => {
                  setImgStatus('loaded')
                  const rect = portraitRef.current?.getBoundingClientRect()
                  if (rect && rect.width > 0) syncPhotoBuffer(rect.width, rect.height)
                }}
                onError={() => {
                  if (useCors) {
                    setUseCors(false)
                    setImgStatus('loading')
                  } else {
                    setImgStatus('missing')
                  }
                }}
              />
              {imgStatus === 'missing' && (
                <div className="founder-photo-fallback" aria-hidden="true">
                  <span className="founder-photo-fallback__monogram">
                    {`${resolvedFirstName.charAt(0)}${resolvedLastName.charAt(0)}`.toUpperCase()}
                  </span>
                  <span className="founder-photo-fallback__role">{activeLeader.role}</span>
                </div>
              )}
              <div className="founder-photo-vignette" aria-hidden="true" />
              <canvas ref={canvasRef} className="founder-tri-canvas" />
            </div>
            <h2 className="founder-nameplate">
              <span className="founder-nameplate__first">{resolvedFirstName}</span>
              <span className="founder-nameplate__last">{resolvedLastName}</span>
              <span className="founder-nameplate__role">{activeLeader.role}</span>
            </h2>
          </div>
          </div>
        </div>

        <div className="founder-bio-row">
          <div className="founder-profile-sidebar">
            <span className="founder-bio-label">{bioLabel}</span>
            <div className="founder-profile-switcher" role="group" aria-label="Switch leadership profile">
              {ORGANIZATION_LEADERSHIP.map((member, idx) => {
                const isSelected = idx === leaderIdx
                return (
                  <button
                    key={member.id}
                    type="button"
                    className={`founder-profile-option ${isSelected ? 'is-selected' : ''}`}
                    data-cursor="magnetic"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setImgStatus('loading')
                      setUseCors(true)
                      setLeaderIdx(idx)
                    }}
                  >
                    <strong>
                      0{idx + 1} · {member.fullName}
                    </strong>
                    <span>{member.role}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="founder-bio-content">
            <p className="founder-bio-text">
              {bioWords.map((word, idx) => (
                <span className="founder-bio-word" key={`${word}-${idx}`}>
                  {word}{' '}
                </span>
              ))}
            </p>

            <div
              className="founder-testimonials"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '16px',
                paddingTop: '14px',
                borderTop: '1px solid rgba(20, 20, 20, 0.12)',
              }}
            >
              {PUBLISHED_TESTIMONIALS.map((quote) => (
                <div className="founder-testimonial" key={quote.id} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '14px', lineHeight: 1.45, color: '#141414', fontWeight: 500 }}>
                    &ldquo;{quote.quote}&rdquo;
                  </span>
                  <span
                    style={{
                      fontFamily: '"JetBrains Mono", "SFMono-Regular", Consolas, monospace',
                      fontSize: '9.5px',
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: '#880808',
                    }}
                  >
                    {quote.author} · {quote.company}
                  </span>
                </div>
              ))}
            </div>

            <div
              className="founder-partner-brands"
              style={{
                fontFamily: '"JetBrains Mono", "SFMono-Regular", Consolas, monospace',
                fontSize: '10px',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#52525b',
              }}
            >
              PARTNER BRANDS: {FAKHRI_PARTNER_BRANDS.map((p) => p.name).join(' · ')}
            </div>

            <div className="founder-links">
              <a
                href="#contact"
                data-cursor="magnetic"
                onClick={(e) => {
                  if (onOpenContact) {
                    e.preventDefault()
                    onOpenContact(e.currentTarget)
                  } else if (onNavigate) {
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
                Ecosystem Directory
              </a>
              <a
                href={OFFICIAL_FAKHRI_IT_SERVICES.amazonSpnUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="magnetic"
              >
                Verify Amazon SPN ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
