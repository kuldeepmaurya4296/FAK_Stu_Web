import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ExternalLink } from 'lucide-react'
import { SHOWCASE_PRODUCTS, type ProductCardData } from '../data/showcase'
import { TriWipeCanvas } from './TriWipeCanvas'

/**
 * Rotating 3D faceted obsidian-and-crimson wireframe geometry preview for Fakhri IT Services.
 */
function FakhriItCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let size = { w: 440, h: 340, dpr: Math.min(window.devicePixelRatio || 1, 1.5) }
    const syncSize = () => {
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(1, rect.width || 440)
      const h = Math.max(1, rect.height || 340)
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      size = { w, h, dpr }
      const pw = Math.round(w * dpr)
      const ph = Math.round(h * dpr)
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw
        canvas.height = ph
      }
    }
    syncSize()

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null
    ro?.observe(canvas)

    const profiles: Array<[number, number, number]> = [
      [-1.08, 1.15, 0.52],
      [-0.82, 0.92, 0.48],
      [-0.56, 0.34, 0.34],
      [-0.28, 0.32, 0.35],
      [-0.02, 0.44, 0.56],
      [0.24, 0.51, 0.62],
      [0.52, 0.54, 0.58],
      [0.82, 0.44, 0.46],
      [1.04, 0.14, 0.16],
    ]
    const segs = 16

    const render = (t: number) => {
      const { w, h, dpr } = size
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const glow = ctx.createRadialGradient(w * 0.5, h * 0.44, 12, w * 0.5, h * 0.48, Math.min(w, h) * 0.56)
      glow.addColorStop(0, 'rgba(136, 8, 8, 0.08)')
      glow.addColorStop(0.55, 'rgba(20, 20, 20, 0.04)')
      glow.addColorStop(1, 'rgba(250, 250, 250, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)

      const rotY = t * 0.55
      const tiltX = 0.16
      const cosY = Math.cos(rotY)
      const sinY = Math.sin(rotY)
      const cosX = Math.cos(tiltX)
      const sinX = Math.sin(tiltX)
      const scale = Math.min(w, h) * 0.32

      const project = (vx: number, vy: number, vz: number) => {
        const rx = vx * cosY + vz * sinY
        const rz0 = -vx * sinY + vz * cosY
        const ry = vy * cosX - rz0 * sinX
        const rz = vy * sinX + rz0 * cosX
        const persp = 3.6 / (3.6 - rz)
        return {
          x: w * 0.5 + rx * scale * persp,
          y: h * 0.52 - ry * scale * persp,
          z: rz,
          vx: rx,
          vy: ry,
        }
      }

      type Face = {
        p0: { x: number; y: number }
        p1: { x: number; y: number }
        p2: { x: number; y: number }
        z: number
        shade: number
      }
      const faces: Face[] = []

      for (let r = 0; r < profiles.length - 1; r++) {
        const [y0, rx0, rz0] = profiles[r]
        const [y1, rx1, rz1] = profiles[r + 1]
        for (let s = 0; s < segs; s++) {
          const a0 = (s / segs) * Math.PI * 2
          const a1 = ((s + 1) / segs) * Math.PI * 2
          const ridge0 = r >= 4 && r <= 6 && s === 0 ? 1.18 : 1
          const ridge1 = r + 1 >= 4 && r + 1 <= 6 && s === 0 ? 1.18 : 1

          const v00 = project(Math.sin(a0) * rx0, y0, Math.cos(a0) * rz0 * ridge0)
          const v10 = project(Math.sin(a1) * rx0, y0, Math.cos(a1) * rz0)
          const v01 = project(Math.sin(a0) * rx1, y1, Math.cos(a0) * rz1 * ridge1)
          const v11 = project(Math.sin(a1) * rx1, y1, Math.cos(a1) * rz1)

          const avgLight0 = Math.max(0, 0.35 + (v00.vx + v10.vx) * 0.18 + (v01.vy - v00.vy) * 0.18)
          const avgLight1 = Math.max(0, 0.35 + (v10.vx + v11.vx) * 0.18 + (v11.vy - v01.vy) * 0.18)

          faces.push({ p0: v00, p1: v10, p2: v01, z: (v00.z + v10.z + v01.z) / 3, shade: avgLight0 })
          faces.push({ p0: v10, p1: v11, p2: v01, z: (v10.z + v11.z + v01.z) / 3, shade: avgLight1 })
        }
      }

      faces.sort((a, b) => a.z - b.z)

      for (let i = 0; i < faces.length; i++) {
        const f = faces[i]
        const l = Math.min(255, Math.round(244 - f.shade * 42))
        ctx.beginPath()
        ctx.moveTo(f.p0.x, f.p0.y)
        ctx.lineTo(f.p1.x, f.p1.y)
        ctx.lineTo(f.p2.x, f.p2.y)
        ctx.closePath()
        ctx.fillStyle = `rgb(${l}, ${l - 2}, ${l - 2})`
        ctx.fill()
        ctx.strokeStyle = f.z > 0.1 ? 'rgba(136, 8, 8, 0.72)' : 'rgba(20, 20, 20, 0.22)'
        ctx.lineWidth = 0.8
        ctx.stroke()
      }
    }

    if (!active) {
      canvas.style.visibility = 'hidden'
      return () => ro?.disconnect()
    }

    canvas.style.visibility = 'visible'
    render(0)

    let rafId = 0
    const start = performance.now()
    const loop = (now: number) => {
      if (!document.hidden) render((now - start) * 0.001)
      rafId = requestAnimationFrame(loop)
    }
    rafId = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(rafId)
      ro?.disconnect()
    }
  }, [active])

  return (
    <div className="studio-bust-box">
      <canvas ref={canvasRef} className="product-preview-canvas" />
      <div className="preview-hud-row">
        <span>FAKHRI IT SERVICES // AMAZON GOLD</span>
        <span>AMAZON • FLIPKART • SOFTWARE DEV</span>
      </div>
    </div>
  )
}

/**
 * Live telemetry stream preview for FlexSell Wholesale (B2B, B2C, Dropshipping, POS).
 */
function FlexsellStreamCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let size = { w: 440, h: 340, dpr: Math.min(window.devicePixelRatio || 1, 1.5) }
    const syncSize = () => {
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(1, rect.width || 440)
      const h = Math.max(1, rect.height || 340)
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      size = { w, h, dpr }
      const pw = Math.round(w * dpr)
      const ph = Math.round(h * dpr)
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw
        canvas.height = ph
      }
    }
    syncSize()

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null
    ro?.observe(canvas)

    const channels = [
      { label: 'B2B • WHOLESALE TRADE', freq: 5.5, amp: 14, base: 0.24, alpha: 0.92, crimson: true },
      { label: 'B2C • DIRECT ORDERS', freq: 8.4, amp: 11, base: 0.46, alpha: 0.78, crimson: false },
      { label: 'DROPSHIPPING • SYNC', freq: 3.4, amp: 15, base: 0.68, alpha: 0.62, crimson: false },
      { label: 'POS • RETAIL BILLING', freq: 2.1, amp: 8, base: 0.87, alpha: 0.46, crimson: true },
    ]

    const draw = (t: number) => {
      const { w, h, dpr } = size
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      ctx.strokeStyle = 'rgba(20, 20, 20, 0.06)'
      ctx.lineWidth = 1
      for (let gx = 40; gx < w; gx += 48) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, h)
        ctx.stroke()
      }

      channels.forEach((ch, idx) => {
        const cy = h * ch.base
        ctx.fillStyle = ch.crimson ? 'rgba(136, 8, 8, 0.82)' : 'rgba(20, 20, 20, 0.7)'
        ctx.font = '600 9px "JetBrains Mono", monospace'
        ctx.fillText(ch.label, 18, cy - 16)

        ctx.beginPath()
        const maxX = w - 28
        for (let x = 18; x <= maxX; x += 3) {
          const nx = (x - 18) / Math.max(1, maxX - 18)
          const wave =
            Math.sin(nx * 14 * ch.freq * 0.14 - t * (3.2 + idx * 0.6)) * ch.amp +
            Math.sin(nx * 31 - t * 6.5 + idx) * (ch.amp * 0.35) +
            Math.cos(nx * 7 + t * 2.1) * (ch.amp * 0.25)
          const y = cy + wave * (0.65 + 0.35 * Math.sin(nx * Math.PI))
          if (x === 18) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = ch.crimson
          ? `rgba(136, 8, 8, ${ch.alpha})`
          : `rgba(20, 20, 20, ${ch.alpha})`
        ctx.lineWidth = idx === 0 ? 1.8 : 1.2
        ctx.stroke()

        const lastNx = 1
        const lastWave =
          Math.sin(lastNx * 14 * ch.freq * 0.14 - t * (3.2 + idx * 0.6)) * ch.amp +
          Math.sin(lastNx * 31 - t * 6.5 + idx) * (ch.amp * 0.35) +
          Math.cos(lastNx * 7 + t * 2.1) * (ch.amp * 0.25)
        ctx.beginPath()
        ctx.arc(maxX, cy + lastWave * 0.65, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = ch.crimson ? '#880808' : '#141414'
        ctx.fill()
      })
    }

    if (!active) {
      canvas.style.visibility = 'hidden'
      return () => ro?.disconnect()
    }

    canvas.style.visibility = 'visible'
    draw(0)

    let rafId = 0
    const start = performance.now()
    const loop = (now: number) => {
      if (!document.hidden) draw((now - start) * 0.001)
      rafId = requestAnimationFrame(loop)
    }
    rafId = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(rafId)
      ro?.disconnect()
    }
  }, [active])

  return (
    <div className="tamplo-eeg-box">
      <canvas ref={canvasRef} className="product-preview-canvas" />
      <div className="preview-hud-row">
        <span>FLEXSELLWHOLESALE.COM // SITE LIVE</span>
        <span>B2B • B2C • DROPSHIP • POS</span>
      </div>
    </div>
  )
}

function StructuredSpecPanel({
  topLeft,
  topRight,
  quote,
  rows,
  codeText,
}: {
  topLeft: string
  topRight: string
  quote: string
  rows: Array<{ label: string; pct: string }>
  codeText: string
}) {
  return (
    <div className="writerspec-box">
      <div className="writerspec-header">
        <span>{topLeft}</span>
        <span>{topRight}</span>
      </div>

      <blockquote className="writerspec-quote">&ldquo;{quote}&rdquo;</blockquote>

      <div className="writerspec-rules">
        {rows.map((row) => (
          <div className="writerspec-rule" key={row.label}>
            <span>{row.label}</span>
            <div className="writerspec-bar">
              <i style={{ width: row.pct }} />
            </div>
          </div>
        ))}
      </div>

      <pre className="writerspec-code">{codeText}</pre>
    </div>
  )
}

function ProductPreviewMedia({
  product,
  settled,
  inView,
}: {
  product: ProductCardData
  settled: boolean
  inView: boolean
}) {
  return (
    <div className={`product-media-box ${settled ? 'is-settled' : ''}`}>
      <div className="product-media-inner">
        {product.preview === 'fakhri-it' && <FakhriItCanvas active={inView} />}
        {product.preview === 'feta' && (
          <StructuredSpecPanel
            topLeft="FETA // EDUCATION VERTICAL"
            topRight="PART OF FAKHRI"
            quote="Fakhri Ecommerce Training Academy helps students, working professionals, and business owners build practical digital commerce skills."
            rows={[
              { label: 'STUDENTS TRACK', pct: '100%' },
              { label: 'PROFESSIONALS', pct: '88%' },
              { label: 'BUSINESSES ONLINE', pct: '92%' },
            ]}
            codeText={`feta.tracks([\n  "E-Commerce Training",\n  "Working Professionals",\n  "Digital Business Transition"\n])`}
          />
        )}
        {product.preview === 'dmax' && (
          <StructuredSpecPanel
            topLeft="DMAX // DIGITAL MARKETING"
            topRight="PART OF FAKHRI"
            quote="Structured social media presence, targeted Meta Ads campaigns, and integrated digital marketing built for consumer brands."
            rows={[
              { label: 'SOCIAL MEDIA', pct: '94%' },
              { label: 'META ADS CAMPAIGNS', pct: '96%' },
              { label: 'DIGITAL REACH', pct: '88%' },
            ]}
            codeText={`dmax.channels([\n  "Social Media Management",\n  "Meta Ads Optimization",\n  "Digital Marketing Reach"\n])`}
          />
        )}
        {product.preview === 'flexsell' && <FlexsellStreamCanvas active={inView} />}
        {product.preview === 'jamaat-cloud' && (
          <StructuredSpecPanel
            topLeft="JAMAAT CLOUD // ERP FAMILY"
            topRight="PENDING CONFIRMATION"
            quote="Combining administrative Jamaat ERP operations with the Momin mobile application and community social interaction capabilities."
            rows={[
              { label: 'JAMAAT ERP', pct: '92%' },
              { label: 'MOMIN MOBILE APP', pct: '88%' },
              { label: 'SOCIAL INTERACTION', pct: '84%' },
            ]}
            codeText={`jamaatCloud.family({\n  erp: "Jamaat ERP",\n  mobile: "Momin Mobile App",\n  status: "Pending Confirmation"\n})`}
          />
        )}
        {product.preview === 'fakhri-hrms' && (
          <StructuredSpecPanel
            topLeft="FAKHRI HRMS // WORKFORCE"
            topRight="PENDING CONFIRMATION"
            quote="Human resource management software focused on payroll cycles, employee attendance logs, and face attendance verification."
            rows={[
              { label: 'PAYROLL MGMT', pct: '95%' },
              { label: 'ATTENDANCE LOGS', pct: '90%' },
              { label: 'FACE ATTENDANCE', pct: '94%' },
            ]}
            codeText={`fakhriHrms.modules([\n  "Payroll Management",\n  "Attendance Management",\n  "Face Attendance"\n])`}
          />
        )}
        {product.preview === 'workspace' && (
          <StructuredSpecPanel
            topLeft="WORKSPACE // INITIATIVE"
            topRight="PENDING CONFIRMATION"
            quote="Listed software product and initiative within Fakhri’s portfolio; approved specifications and domain details remain cleanly pending confirmation."
            rows={[
              { label: 'ECOSYSTEM ROLE', pct: '100%' },
              { label: 'FEATURE SCOPE', pct: '45%' },
              { label: 'PORTAL STATUS', pct: '35%' },
            ]}
            codeText={`workspace.status({\n  classification: "Software Initiative",\n  features: "Pending Confirmation",\n  website: "Independent URL Pending"\n})`}
          />
        )}
      </div>
      <TriWipeCanvas revealed={settled} />
    </div>
  )
}

export default function ProductsShowcase({
  settledCards,
  inView,
  reduceMotion,
}: {
  settledCards: boolean[]
  inView: boolean
  reduceMotion: boolean
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  return (
    <div className="stacking-deck">
      {SHOWCASE_PRODUCTS.map((product, idx) => {
        const isSettled = reduceMotion || Boolean(settledCards[idx])
        return (
          <div
            className="product-stack-slot"
            data-product-index={idx}
            key={product.id}
            style={{ ['--stack-index' as string]: idx }}
          >
            <article
              className={`product-stack-card ${isSettled ? 'is-settled' : ''} ${hoveredId === product.id ? 'is-hovered' : ''}`}
              data-stack-card={idx}
              onMouseEnter={() => setHoveredId(product.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <div className="product-stack-dim" aria-hidden="true" />

              <div className="product-stack-grid">
                <div className="product-stack-copy">
                  <div className="product-stack-meta">
                    <span className="product-stack-num">{product.number}</span>
                    <span className="product-stack-badge">{product.status}</span>
                  </div>

                  <div>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                  </div>

                  <div className={`product-explore-wrap ${isSettled ? 'is-settled' : ''}`} style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                    <a
                      className="product-explore-link"
                      href={product.href}
                      data-cursor="magnetic"
                    >
                      <span>{product.ctaLabel}</span>
                      <ArrowRight size={16} />
                    </a>
                    {product.officialUrl && (
                      <a
                        className="product-explore-link"
                        href={product.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="magnetic"
                        style={{ borderColor: 'rgba(136, 8, 8, 0.45)', color: '#880808' }}
                      >
                        <span>Visit {product.domainLabel}</span>
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>

                <ProductPreviewMedia
                  product={product}
                  settled={isSettled}
                  inView={inView}
                />
              </div>
            </article>
          </div>
        )
      })}
    </div>
  )
}
