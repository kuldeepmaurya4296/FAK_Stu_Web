import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type MutableRefObject,
} from 'react'
import { brand } from '../config/brand'
import { ScrambleText } from './ScrambleText'

function hashTri(a: number, b: number): number {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

export interface FooterEmailWipeHandle {
  updateWipe: (progress: number) => void
}

/**
 * Flickering isometric triangle wireframe wipe sweeping left-to-right across the footer email.
 * Capped at dpr 1.5 with ResizeObserver sizing and hidden when idle.
 */
const EmailWipeCanvas = forwardRef<FooterEmailWipeHandle>(function EmailWipeCanvas(_props, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sizeRef = useRef({ w: 680, h: 120, dpr: 1 })
  const lastProgressRef = useRef(-1)

  const syncSize = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const w = Math.max(1, rect.width || 680)
    const h = Math.max(1, rect.height || 120)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    sizeRef.current = { w, h, dpr }
    const pw = Math.round(w * dpr)
    const ph = Math.round(h * dpr)
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw
      canvas.height = ph
    }
  }, [])

  const renderWipe = useCallback((progress: number) => {
    if (Math.abs(progress - lastProgressRef.current) < 0.0004) return
    lastProgressRef.current = progress
    const canvas = canvasRef.current
    if (!canvas) return

    if (progress <= 0.005 || progress >= 0.995) {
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
    if (canvas.style.visibility !== 'visible') {
      canvas.style.visibility = 'visible'
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    const side = Math.max(18, Math.round(h * 0.24))
    const triH = (side * Math.sqrt(3)) / 2
    const half = side * 0.5
    const cols = Math.ceil(w / half) + 2
    const rows = Math.ceil(h / triH) + 2
    const front = progress * 1.16 - 0.08
    const band = 0.2
    const flick = Math.floor(progress * 44)
    const fade = Math.min(1, progress * 7) * Math.min(1, (1 - progress) * 7)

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
        const nx = cx / w
        const diff = Math.abs(nx - front)
        if (diff > band) continue

        const seed = hashTri(c, r)
        if (hashTri(seed * 29.1, flick) > 0.35 + (1 - diff / band) * 0.65) continue

        const alpha = (1 - diff / band) * fade
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        ctx.lineTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.closePath()

        ctx.fillStyle = seed > 0.48
          ? `rgba(136, 8, 8, ${(alpha * 0.38).toFixed(3)})`
          : `rgba(20, 20, 20, ${(alpha * 0.48).toFixed(3)})`
        ctx.fill()
        ctx.strokeStyle = `rgba(136, 8, 8, ${(alpha * 0.78).toFixed(3)})`
        ctx.lineWidth = 0.9
        ctx.stroke()
      }
    }
  }, [])

  useImperativeHandle(ref, () => ({ updateWipe: renderWipe }), [renderWipe])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.style.visibility = 'hidden'
    syncSize()

    const ro = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          syncSize()
          const p = lastProgressRef.current
          lastProgressRef.current = -1
          renderWipe(Math.max(0, p))
        })
      : null
    ro?.observe(canvas)

    const onResize = () => {
      syncSize()
      const p = lastProgressRef.current
      lastProgressRef.current = -1
      renderWipe(Math.max(0, p))
    }
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [renderWipe, syncSize])

  return <canvas ref={canvasRef} className="footer-email-wipe-canvas" aria-hidden="true" />
})

export default function FooterSection({
  emailWipeRef,
  emailBoxRef,
  footerCenterRef,
  footerBottomRef,
  reduceMotion,
  onReplayTour,
}: {
  emailWipeRef: MutableRefObject<FooterEmailWipeHandle | null>
  emailBoxRef: MutableRefObject<HTMLDivElement | null>
  footerCenterRef?: MutableRefObject<HTMLDivElement | null>
  footerBottomRef?: MutableRefObject<HTMLDivElement | null>
  reduceMotion: boolean
  onReplayTour: () => void
}) {
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef<number | null>(null)
  const email = brand.email

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleEmailClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (navigator.clipboard?.writeText) {
      e.preventDefault()
      navigator.clipboard.writeText(email).then(
        () => {
          setCopied(true)
          if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current)
          copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200)
        },
        () => {
          window.location.href = `mailto:${email}`
        },
      )
    }
  }

  return (
    <footer id="contact" className="footer-stage">
      {reduceMotion && (
        <div className="footer-canvas-wrap" aria-hidden="true">
          <div className="footer-static-fallback">
            <div className="footer-static-emblem">{brand.logoText}</div>
            <div className="footer-static-sphere" />
          </div>
        </div>
      )}

      <div className="footer-center-stage" ref={footerCenterRef}>
        <div
          className="footer-email-box"
          ref={emailBoxRef}
          style={reduceMotion ? ({ ['--email-wipe' as string]: '1' } as CSSProperties) : undefined}
        >
          <div className="footer-email-clip">
            <a
              href={`mailto:${email}`}
              className="footer-email-link"
              data-cursor="magnetic"
              data-cursor-label={copied ? 'COPIED ✓' : 'COPY EMAIL'}
              onClick={handleEmailClick}
              aria-label={`Copy or email ${email}`}
            >
              {email}
            </a>
          </div>
          <EmailWipeCanvas ref={emailWipeRef} />
          {copied && (
            <span className="footer-copied-pill" role="status" aria-live="polite">
              COPIED TO CLIPBOARD
            </span>
          )}
        </div>
      </div>

      <div className="footer-bottom-bar" ref={footerBottomRef}>
        <div className="footer-bar-left">
          <span className="footer-social-label">FOLLOW</span>
          <a href={brand.social.fakhriIt} target="_blank" rel="noreferrer" data-cursor="magnetic">
            WEBSITE ↗
          </a>
          <a href={brand.social.whatsapp} target="_blank" rel="noreferrer" data-cursor="magnetic">
            WHATSAPP ↗
          </a>
          <a href={brand.social.amazonSpn} target="_blank" rel="noreferrer" data-cursor="magnetic">
            AMAZON SPN ↗
          </a>
          <a href={brand.social.instagram} target="_blank" rel="noreferrer" data-cursor="magnetic">
            INSTAGRAM ↗
          </a>
          <a href={brand.social.facebook} target="_blank" rel="noreferrer" data-cursor="magnetic">
            FACEBOOK ↗
          </a>
          <a href={brand.social.linkedin} target="_blank" rel="noreferrer" data-cursor="magnetic">
            LINKEDIN ↗
          </a>
          <a href={brand.social.youtube} target="_blank" rel="noreferrer" data-cursor="magnetic">
            YOUTUBE ↗
          </a>
          <a href={brand.social.x} target="_blank" rel="noreferrer" data-cursor="magnetic">
            X ↗
          </a>
        </div>

        <button
          type="button"
          className="footer-replay-btn"
          data-cursor="magnetic"
          onClick={onReplayTour}
          aria-label="Take the tour again"
        >
          <span className="footer-replay-icon">►</span>
          <ScrambleText text="TAKE THE TOUR AGAIN" />
        </button>

        <div className="footer-bar-right">
          <a href="/terms-of-use" data-cursor="magnetic">TERMS</a>
          <a href="/privacy-policy" data-cursor="magnetic">PRIVACY</a>
          <a href="/refund-policy" data-cursor="magnetic">REFUNDS</a>
          <span>© 2026 {brand.name.toUpperCase()}</span>
        </div>
      </div>
    </footer>
  )
}
