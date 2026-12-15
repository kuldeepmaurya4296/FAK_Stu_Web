import type { MutableRefObject } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { SphereScreenState } from './hero/MorphingSphere'
import './SphereCursor.css'

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const fmt = (n: number) => n.toFixed(2)

function buildTriCirclePath(R: number, cornerRadius: number, rot = 0) {
  const c = clamp(cornerRadius, 1.5, R * 0.5)
  const offset = Math.max(0, R - 2 * c)
  const pts: Array<{ inX: number; inY: number; outX: number; outY: number }> = []
  for (let i = 0; i < 3; i += 1) {
    const a = rot + (i * Math.PI * 2) / 3
    const cx = offset * Math.cos(a)
    const cy = offset * Math.sin(a)
    pts.push({
      inX: cx + c * Math.cos(a - Math.PI / 3),
      inY: cy + c * Math.sin(a - Math.PI / 3),
      outX: cx + c * Math.cos(a + Math.PI / 3),
      outY: cy + c * Math.sin(a + Math.PI / 3),
    })
  }
  let d = `M ${fmt(pts[0].inX)} ${fmt(pts[0].inY)}`
  for (let i = 0; i < 3; i += 1) {
    const next = pts[(i + 1) % 3]
    d += ` A ${fmt(c)} ${fmt(c)} 0 0 1 ${fmt(pts[i].outX)} ${fmt(pts[i].outY)}`
    d += ` L ${fmt(next.inX)} ${fmt(next.inY)}`
  }
  return `${d} Z`
}

function buildOvalPath(hw: number, hh: number, rx: number) {
  const r = clamp(rx, 0, Math.min(hw, hh))
  const ix = Math.max(0, hw - r)
  const iy = Math.max(0, hh - r)
  return (
    `M ${fmt(-ix)} ${fmt(-hh)}` +
    ` H ${fmt(ix)}` +
    ` A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(hw)} ${fmt(-iy)}` +
    ` V ${fmt(iy)}` +
    ` A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(ix)} ${fmt(hh)}` +
    ` H ${fmt(-ix)}` +
    ` A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(-hw)} ${fmt(iy)}` +
    ` V ${fmt(-iy)}` +
    ` A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(-ix)} ${fmt(-hh)} Z`
  )
}

type CursorMode = 'greet' | 'play' | 'pause' | 'label' | 'hidden'

export default function SphereCursor({
  sphereScreenRef,
  heroReady,
  soundOn,
  lightSurface = false,
}: {
  sphereScreenRef: MutableRefObject<SphereScreenState>
  heroReady: boolean
  soundOn: boolean
  lightSurface?: boolean
}) {
  const ringRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)

  const [cursorUi, setCursorUi] = useState<{ mode: CursorMode; text: string }>({
    mode: 'greet',
    text: 'OH, HI.',
  })
  const cursorUiRef = useRef(cursorUi)
  const soundOnRef = useRef(soundOn)
  const lightSurfaceRef = useRef(lightSurface)

  useEffect(() => {
    soundOnRef.current = soundOn
  }, [soundOn])

  useEffect(() => {
    lightSurfaceRef.current = lightSurface
  }, [lightSurface])

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || reduceMotion) return

    document.body.classList.add('custom-cursor-ready')

    const pointer = {
      x: window.innerWidth * 0.56,
      y: window.innerHeight * 0.44,
      moved: false,
      inside: true,
      hoveredEl: null as HTMLElement | null,
      overHero: true,
    }

    const ring = {
      x: pointer.x,
      y: pointer.y,
      opacity: heroReady ? 1 : 0,
      triMix: 0,
      ovalMix: 0,
      hw: 17,
      hh: 17,
      rx: 17,
      stretch: 0,
      angle: 0,
    }
    const dot = { x: pointer.x, y: pointer.y, opacity: heroReady ? 1 : 0 }
    const pill = { x: pointer.x + 28, y: pointer.y - 14, opacity: heroReady ? 1 : 0 }

    let greetUntil = heroReady ? performance.now() + 2600 : 0
    if (heroReady) greetUntil = performance.now() + 2600

    let lastTime = performance.now()
    let frameId = 0
    let pillWidthCache = pillRef.current?.offsetWidth || 210
    let hoveredRectCache: { left: number; top: number; width: number; height: number } | null = null
    let hoveredForRect: HTMLElement | null = null
    let viewWidthCache = window.innerWidth
    let lastPathD = ''
    let lastRingTransform = ''
    let lastRingOpacity = ''
    let lastDotTransform = ''
    let lastDotOpacity = ''
    let lastPillTransform = ''
    let lastPillOpacity = ''

    const refreshHoveredRect = (el: HTMLElement | null) => {
      hoveredForRect = el
      if (el && el.isConnected) {
        const r = el.getBoundingClientRect()
        hoveredRectCache = { left: r.left, top: r.top, width: r.width, height: r.height }
      } else {
        hoveredRectCache = null
      }
    }

    const syncElementUnderPointer = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        pointer.hoveredEl = null
        pointer.overHero = false
        hoveredForRect = null
        hoveredRectCache = null
        return
      }
      const el = target.closest<HTMLElement>('[data-cursor="magnetic"], a, button')
      const nextEl = el && el.isConnected ? el : null
      pointer.hoveredEl = nextEl
      if (nextEl !== hoveredForRect) {
        refreshHoveredRect(nextEl)
      }
      pointer.overHero = target.closest('.hero-stage, .hero') !== null
    }

    const onScrollOrResize = () => {
      viewWidthCache = window.innerWidth
      if (hoveredForRect) refreshHoveredRect(hoveredForRect)
    }

    const pillRo =
      typeof ResizeObserver !== 'undefined' && pillRef.current
        ? new ResizeObserver((entries) => {
            const w = entries[0]?.borderBoxSize?.[0]?.inlineSize
            if (w && w > 0) {
              pillWidthCache = w
            } else if (pillRef.current) {
              pillWidthCache = pillRef.current.offsetWidth || 210
            }
          })
        : null
    if (pillRef.current) pillRo?.observe(pillRef.current)

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        pointer.inside = false
        return
      }
      if (!pointer.moved) {
        pointer.moved = true
        ring.x = event.clientX
        ring.y = event.clientY
        dot.x = event.clientX
        dot.y = event.clientY
      }
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.inside = true
      syncElementUnderPointer(event.target)
    }

    const onPointerLeave = () => {
      pointer.inside = false
      pointer.hoveredEl = null
    }

    const updateUi = (mode: CursorMode, text: string) => {
      if (cursorUiRef.current.mode === mode && cursorUiRef.current.text === text) return
      cursorUiRef.current = { mode, text }
      setCursorUi({ mode, text })
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      if (!heroReady) {
        greetUntil = 0
      } else if (greetUntil === 0) {
        greetUntil = now + 2600
      }

      const isGreeting = heroReady && now < greetUntil && !pointer.hoveredEl
      const s = sphereScreenRef.current
      const hovered = pointer.hoveredEl && pointer.hoveredEl.isConnected ? pointer.hoveredEl : null

      let targetX = pointer.x
      let targetY = pointer.y
      let targetTriMix = 0
      let targetOvalMix = 0
      let targetHw = 17
      let targetHh = 17
      let targetRx = 17
      let nearSphere = false
      let nextMode: CursorMode = 'hidden'
      let nextText = ''

      if (hovered && pointer.inside) {
        // Magnetic snap onto nav link, brand logo, TAKE THE TOUR, or audio button
        if (hovered !== hoveredForRect || !hoveredRectCache) {
          refreshHoveredRect(hovered)
        }
        const rect = hoveredRectCache
        if (rect && rect.width > 0 && rect.height > 0) {
          const elCx = rect.left + rect.width / 2
          const elCy = rect.top + rect.height / 2
          targetX = elCx + clamp((pointer.x - elCx) * 0.16, -10, 10)
          targetY = elCy + clamp((pointer.y - elCy) * 0.16, -8, 8)
          targetTriMix = 0
          targetOvalMix = 1

          const isRound = hovered.dataset.cursorShape === 'circle'
          if (isRound) {
            const rad = Math.max(rect.width, rect.height) * 0.5 + 10
            targetHw = rad
            targetHh = rad
            targetRx = rad
          } else {
            targetHw = rect.width * 0.5 + 15
            targetHh = rect.height * 0.5 + 9
            targetRx = targetHh
          }

          const customLabel = hovered.dataset.cursorLabel
          if (customLabel) {
            nextMode = 'label'
            nextText = customLabel
          } else {
            nextMode = 'hidden'
            nextText = ''
          }
        }
      } else if (isGreeting) {
        // Initial load greeting: smooth-lerp thin white ring cursor + "OH, HI."
        targetTriMix = 0
        targetOvalMix = 0
        nextMode = 'greet'
        nextText = 'OH, HI.'
      } else if (!lightSurfaceRef.current && ((pointer.overHero && window.scrollY < 200) || s.visible)) {
        // Empty hero space or over/near 3D sphere: morph ring into crisp triangle (▷) + label
        targetTriMix = 1
        targetOvalMix = 0

        const dist = Math.hypot(pointer.x - s.cx, pointer.y - s.cy)
        const magneticRadius = Math.max(130, s.radiusPx * 1.75)
        if (s.visible && dist <= magneticRadius) {
          nearSphere = true
          const prox = clamp(1 - (dist - s.radiusPx * 0.8) / Math.max(1, magneticRadius - s.radiusPx * 0.8), 0, 1)
          const pull = s.hovering ? 0.08 : 0.22 * prox * prox * (3 - 2 * prox)
          targetX = pointer.x + (s.cx - pointer.x) * pull
          targetY = pointer.y + (s.cy - pointer.y) * pull
        }

        const isPlaying = soundOnRef.current
        nextMode = isPlaying ? 'pause' : 'play'
        nextText = isPlaying ? 'CLICK OR PRESS M TO PAUSE' : 'CLICK OR PRESS M TO PLAY'
      } else {
        // Outside hero sections: relaxed thin white ring cursor
        targetTriMix = 0
        targetOvalMix = 0
        nextMode = 'hidden'
        nextText = ''
      }

      updateUi(nextMode, nextText)

      const ringLerp = 1 - Math.exp(-(hovered ? 16 : 11.5) * dt)
      const dx = (targetX - ring.x) * ringLerp
      const dy = (targetY - ring.y) * ringLerp
      ring.x += dx
      ring.y += dy

      const dotLerp = 1 - Math.exp(-26 * dt)
      dot.x += (pointer.x - dot.x) * dotLerp
      dot.y += (pointer.y - dot.y) * dotLerp

      const visibleAlpha = heroReady && (pointer.inside || isGreeting) ? 1 : 0
      const alphaLerp = 1 - Math.exp(-12 * dt)
      ring.opacity += (visibleAlpha - ring.opacity) * alphaLerp
      dot.opacity += ((hovered ? 0.25 : visibleAlpha) - dot.opacity) * alphaLerp

      // Sequence oval <-> circle <-> triangle smoothly so there is never a snap between path types
      const gatedTriTarget = ring.ovalMix > 0.14 ? 0 : targetTriMix
      const gatedOvalTarget = ring.triMix > 0.16 ? 0 : targetOvalMix
      ring.triMix += (gatedTriTarget - ring.triMix) * (1 - Math.exp(-16 * dt))
      ring.ovalMix += (gatedOvalTarget - ring.ovalMix) * (1 - Math.exp(-16 * dt))

      const shapeLerp = 1 - Math.exp(-14 * dt)
      const activeHwTarget = gatedOvalTarget > 0.5 ? targetHw : 17
      const activeHhTarget = gatedOvalTarget > 0.5 ? targetHh : 17
      const activeRxTarget = gatedOvalTarget > 0.5 ? targetRx : 17
      ring.hw += (activeHwTarget - ring.hw) * shapeLerp
      ring.hh += (activeHhTarget - ring.hh) * shapeLerp
      ring.rx += (activeRxTarget - ring.rx) * shapeLerp

      const velocity = Math.hypot(dx, dy) / Math.max(0.001, dt)
      const targetStretch = hovered || isGreeting ? 0 : clamp(velocity / 2400, 0, 0.22)
      ring.stretch += (targetStretch - ring.stretch) * (1 - Math.exp(-14 * dt))
      if (velocity > 35 && !hovered) {
        ring.angle = Math.atan2(dy, dx)
      }

      if (pathRef.current) {
        const useOval = ring.ovalMix > 0.06
        const nextD = useOval
          ? buildOvalPath(ring.hw, ring.hh, ring.rx)
          : buildTriCirclePath(lerp(34, 21, ring.triMix), lerp(17, 2.2, ring.triMix), 0)
        if (nextD !== lastPathD) {
          lastPathD = nextD
          pathRef.current.setAttribute('d', nextD)
        }
      }

      if (ringRef.current) {
        const nextOp = ring.opacity.toFixed(3)
        if (nextOp !== lastRingOpacity) {
          lastRingOpacity = nextOp
          ringRef.current.style.opacity = nextOp
        }
        const angleDeg = (ring.angle * 180) / Math.PI
        const scaleX = 1 + ring.stretch
        const scaleY = 1 - ring.stretch * 0.5
        const nextTf =
          ring.stretch > 0.004 && !hovered
            ? `translate3d(${ring.x.toFixed(2)}px, ${ring.y.toFixed(2)}px, 0) rotate(${angleDeg.toFixed(1)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}) rotate(${(-angleDeg).toFixed(1)}deg)`
            : `translate3d(${ring.x.toFixed(2)}px, ${ring.y.toFixed(2)}px, 0)`
        if (nextTf !== lastRingTransform) {
          lastRingTransform = nextTf
          ringRef.current.style.transform = nextTf
        }
        ringRef.current.classList.toggle('is-hover-sphere', nearSphere && s.hovering)
        ringRef.current.classList.toggle('is-hover-element', Boolean(hovered))
      }

      if (dotRef.current) {
        const nextDotOp = dot.opacity.toFixed(3)
        if (nextDotOp !== lastDotOpacity) {
          lastDotOpacity = nextDotOp
          dotRef.current.style.opacity = nextDotOp
        }
        const nextDotTf = `translate3d(${dot.x.toFixed(2)}px, ${dot.y.toFixed(2)}px, 0)`
        if (nextDotTf !== lastDotTransform) {
          lastDotTransform = nextDotTf
          dotRef.current.style.transform = nextDotTf
        }
        dotRef.current.classList.toggle('is-hover-sphere', nearSphere && s.hovering)
      }

      const showPill = visibleAlpha > 0.1 && nextMode !== 'hidden'
      const rightEdgeFlip = ring.x + ring.hw + pillWidthCache + 32 > viewWidthCache
      const pillTargetX = rightEdgeFlip ? ring.x - ring.hw - pillWidthCache - 18 : ring.x + ring.hw + 16
      const pillTargetY = ring.y < 84 ? ring.y + ring.hh + 14 : ring.y - 16
      const pillLerp = 1 - Math.exp(-10 * dt)
      pill.x += (pillTargetX - pill.x) * pillLerp
      pill.y += (pillTargetY - pill.y) * pillLerp
      pill.opacity += ((showPill ? 1 : 0) - pill.opacity) * (1 - Math.exp(-12 * dt))

      if (pillRef.current) {
        const nextPillOp = pill.opacity.toFixed(3)
        if (nextPillOp !== lastPillOpacity) {
          lastPillOpacity = nextPillOp
          pillRef.current.style.opacity = nextPillOp
        }
        const nextPillTf = `translate3d(${pill.x.toFixed(2)}px, ${pill.y.toFixed(2)}px, 0)`
        if (nextPillTf !== lastPillTransform) {
          lastPillTransform = nextPillTf
          pillRef.current.style.transform = nextPillTf
        }
      }

      frameId = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    frameId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frameId)
      pillRo?.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      document.body.classList.remove('custom-cursor-ready')
    }
  }, [heroReady, sphereScreenRef])

  return (
    <div className={`sphere-cursor-root ${lightSurface ? 'is-light-surface' : ''}`} aria-hidden="true">
      <div ref={ringRef} className="sphere-cursor__ring">
        <svg className="sphere-cursor__svg" viewBox="-140 -70 280 140">
          <path ref={pathRef} className="sphere-cursor__path" d="M 17 0 A 17 17 0 1 1 -17 0 A 17 17 0 1 1 17 0 Z" />
        </svg>
      </div>
      <div ref={dotRef} className={`sphere-cursor__dot ${soundOn ? 'is-playing' : ''}`} />
      <div ref={pillRef} className={`sphere-cursor__pill ${soundOn ? 'is-playing' : ''}`}>
        {cursorUi.mode === 'play' && <span className="sphere-cursor__glyph">▷</span>}
        {cursorUi.mode === 'pause' && <span className="sphere-cursor__glyph">❚❚</span>}
        <span>{cursorUi.text}</span>
      </div>
    </div>
  )
}
