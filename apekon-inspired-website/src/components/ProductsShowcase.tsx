import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { SHOWCASE_PRODUCTS, type ProductCardData } from '../data/showcase'
import { TriWipeCanvas } from './TriWipeCanvas'

/**
 * Rotating 3D faceted obsidian-and-wireframe bust preview for Apekon Studio.
 */
function StudioBustCanvas({ active }: { active: boolean }) {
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
      // [yHeight, radiusX, radiusZ] forming stylized shoulders -> neck -> jaw -> face -> cranium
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

      // Ambient studio backdrop lighting
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.44, 12, w * 0.5, h * 0.48, Math.min(w, h) * 0.56)
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.11)')
      glow.addColorStop(0.5, 'rgba(34, 36, 44, 0.24)')
      glow.addColorStop(1, 'rgba(9, 10, 12, 0)')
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

          // Add subtle anatomical brow/nose contour on mid-face rows
          const ridge0 = r >= 4 && r <= 6 && s === 0 ? 1.18 : 1
          const ridge1 = r + 1 >= 4 && r + 1 <= 6 && s === 0 ? 1.18 : 1

          const v00 = project(Math.sin(a0) * rx0, y0, Math.cos(a0) * rz0 * ridge0)
          const v10 = project(Math.sin(a1) * rx0, y0, Math.cos(a1) * rz0)
          const v01 = project(Math.sin(a0) * rx1, y1, Math.cos(a0) * rz1 * ridge1)
          const v11 = project(Math.sin(a1) * rx1, y1, Math.cos(a1) * rz1)

          const avgLight0 = Math.max(0, 0.35 + (v00.vx + v10.vx) * 0.18 + (v01.vy - v00.vy) * 0.18)
          const avgLight1 = Math.max(0, 0.35 + (v10.vx + v11.vx) * 0.18 + (v11.vy - v01.vy) * 0.18)

          faces.push({
            p0: v00,
            p1: v10,
            p2: v01,
            z: (v00.z + v10.z + v01.z) / 3,
            shade: avgLight0,
          })
          faces.push({
            p0: v10,
            p1: v11,
            p2: v01,
            z: (v10.z + v11.z + v01.z) / 3,
            shade: avgLight1,
          })
        }
      }

      faces.sort((a, b) => a.z - b.z)

      for (let i = 0; i < faces.length; i++) {
        const f = faces[i]
        const l = Math.min(255, Math.round(14 + f.shade * 48))
        ctx.beginPath()
        ctx.moveTo(f.p0.x, f.p0.y)
        ctx.lineTo(f.p1.x, f.p1.y)
        ctx.lineTo(f.p2.x, f.p2.y)
        ctx.closePath()
        ctx.fillStyle = `rgb(${l}, ${l + 1}, ${l + 4})`
        ctx.fill()
        ctx.strokeStyle = f.z > 0.1 ? 'rgba(255, 255, 255, 0.24)' : 'rgba(255, 255, 255, 0.08)'
        ctx.lineWidth = 0.75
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
        <span>STUDIO PRESET • 01</span>
        <span>OBSIDIAN / WIREFRAME</span>
      </div>
    </div>
  )
}

/**
 * Real-time multi-channel EEG + IoT biosignal chart preview for Tamplo.io.
 */
function TamploEegCanvas({ active }: { active: boolean }) {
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
      { label: 'AF3 • ALPHA', freq: 5.5, amp: 14, base: 0.24, alpha: 0.9 },
      { label: 'FC5 • BETA', freq: 9.2, amp: 11, base: 0.46, alpha: 0.72 },
      { label: 'O1 • THETA', freq: 3.4, amp: 15, base: 0.68, alpha: 0.56 },
      { label: 'IOT • NODE-04', freq: 2.1, amp: 8, base: 0.87, alpha: 0.42 },
    ]

    const draw = (t: number) => {
      const { w, h, dpr } = size
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      // Subtle scope gridlines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
      ctx.lineWidth = 1
      for (let gx = 40; gx < w; gx += 48) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, h)
        ctx.stroke()
      }

      channels.forEach((ch, idx) => {
        const cy = h * ch.base
        ctx.fillStyle = `rgba(255, 255, 255, ${ch.alpha * 0.5})`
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
        ctx.strokeStyle = `rgba(255, 255, 255, ${ch.alpha})`
        ctx.lineWidth = idx === 0 ? 1.6 : 1.15
        ctx.stroke()

        // Leading telemetry sample dot
        const lastNx = 1
        const lastWave =
          Math.sin(lastNx * 14 * ch.freq * 0.14 - t * (3.2 + idx * 0.6)) * ch.amp +
          Math.sin(lastNx * 31 - t * 6.5 + idx) * (ch.amp * 0.35) +
          Math.cos(lastNx * 7 + t * 2.1) * (ch.amp * 0.25)
        ctx.beginPath()
        ctx.arc(maxX, cy + lastWave * 0.65, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = '#ffffff'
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
        <span>BCI + IOT STREAM</span>
        <span>LIVE • 256 HZ</span>
      </div>
    </div>
  )
}

/**
 * Stylized style-extraction rules preview panel for WriterSpec.
 */
function WriterSpecPreview() {
  return (
    <div className="writerspec-box">
      <div className="writerspec-header">
        <span>WRITERSPEC // VOICE ENGINE</span>
        <span>RULE EXTRACTOR</span>
      </div>

      <blockquote className="writerspec-quote">
        &ldquo;Clear prose starts by stripping hedge words until every clause carries exact weight.&rdquo;
      </blockquote>

      <div className="writerspec-rules">
        <div className="writerspec-rule">
          <span>SENTENCE VARIANCE</span>
          <div className="writerspec-bar">
            <i style={{ width: '86%' }} />
          </div>
        </div>
        <div className="writerspec-rule">
          <span>ACTIVE VERB RATIO</span>
          <div className="writerspec-bar">
            <i style={{ width: '94%' }} />
          </div>
        </div>
        <div className="writerspec-rule">
          <span>HEDGE SUPPRESSION</span>
          <div className="writerspec-bar">
            <i style={{ width: '100%' }} />
          </div>
        </div>
      </div>

      <pre className="writerspec-code">
        {`voice_spec.compile({
  cadence: "unhurried_short_long",
  register: "editorial_technical",
  enforce_past_corpus: true
})`}
      </pre>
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
        {product.preview === 'studio' && <StudioBustCanvas active={inView} />}
        {product.preview === 'tamplo' && <TamploEegCanvas active={inView} />}
        {product.preview === 'writerspec' && <WriterSpecPreview />}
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

                  <div className={`product-explore-wrap ${isSettled ? 'is-settled' : ''}`}>
                    <a
                      className="product-explore-link"
                      href={product.href}
                      data-cursor="magnetic"
                    >
                      <span>{product.ctaLabel}</span>
                      <ArrowRight size={16} />
                    </a>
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
