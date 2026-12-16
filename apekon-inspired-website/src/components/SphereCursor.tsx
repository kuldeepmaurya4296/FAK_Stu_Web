import type { MutableRefObject } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { SphereScreenState } from './hero/MorphingSphere'
import './SphereCursor.css'

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
const fmt = (n: number) => n.toFixed(2)

const RING_HALF = 30
const DEFAULT_R = 24
const CORNER_SHARP = 3

type ShapeRect = { kind: 'rect'; hw: number; hh: number; rx: number }
type ShapeTri = { kind: 'tri'; R: number; c: number; rot: number }
type RingShape = ShapeRect | ShapeTri

function buildRectPath({ hw, hh, rx }: ShapeRect): string {
  const r = clamp(rx, 0, Math.min(hw, hh))
  const ix = Math.max(0, hw - r)
  const iy = Math.max(0, hh - r)
  const arc = `A${fmt(r)} ${fmt(r)} 0 0 1`
  return (
    `M${fmt(-ix)} ${fmt(-hh)}` +
    `H${fmt(ix)}` +
    `${arc} ${fmt(hw)} ${fmt(-iy)}` +
    `V${fmt(iy)}` +
    `${arc} ${fmt(ix)} ${fmt(hh)}` +
    `H${fmt(-ix)}` +
    `${arc} ${fmt(-hw)} ${fmt(iy)}` +
    `V${fmt(-iy)}` +
    `${arc} ${fmt(-ix)} ${fmt(-hh)}Z`
  )
}

function buildTriPath({ R, c, rot }: ShapeTri): string {
  const corner = clamp(c, 1, R * 0.5)
  const u = Math.max(0, R - 2 * corner)
  const pt = (vIdx: number, nIdx: number) => {
    const a = rot + (vIdx * Math.PI * 2) / 3
    const b = rot + ((nIdx + 0.5) * Math.PI * 2) / 3
    return `${fmt(Math.cos(a) * u + Math.cos(b) * corner)} ${fmt(Math.sin(a) * u + Math.sin(b) * corner)}`
  }
  let d = `M${pt(0, 2)}`
  for (let i = 0; i < 3; i += 1) {
    d += `A${fmt(corner)} ${fmt(corner)} 0 0 1 ${pt(i, i)}L${pt((i + 1) % 3, i)}`
  }
  return `${d}Z`
}

function makeShape(kind: 'rect' | 'tri', radius: number, rot = 0): RingShape {
  return kind === 'rect'
    ? { kind: 'rect', hw: radius, hh: radius, rx: radius }
    : { kind: 'tri', R: radius * 2, c: radius, rot }
}

function shapeRadius(s: RingShape): number {
  return s.kind === 'rect' ? Math.min(s.hw, s.hh) : s.R * 0.5
}

type CursorMode = 'greet' | 'play' | 'pause' | 'label' | 'hidden'
type PointerGlyph = 'default' | 'play' | 'pause' | 'hover'

export default function SphereCursor({
  sphereScreenRef,
  heroReady,
  soundOn,
  lightSurface = false,
  reducedMotion = false,
}: {
  sphereScreenRef: MutableRefObject<SphereScreenState>
  heroReady: boolean
  soundOn: boolean
  lightSurface?: boolean
  reducedMotion?: boolean
}) {
  const ringWrapRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const pointerWrapRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)

  const [cursorUi, setCursorUi] = useState<{ mode: CursorMode; text: string; glyph: PointerGlyph }>({
    mode: 'greet',
    text: 'OH, HI.',
    glyph: 'default',
  })

  const [pointerEligible, setPointerEligible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    const fine = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 801px)').matches
    const osReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return fine && !osReduced
  })

  const cursorUiRef = useRef(cursorUi)
  const heroReadyRef = useRef(heroReady)
  const soundOnRef = useRef(soundOn)
  const lightSurfaceRef = useRef(lightSurface)

  useEffect(() => {
    heroReadyRef.current = heroReady
  }, [heroReady])

  useEffect(() => {
    soundOnRef.current = soundOn
  }, [soundOn])

  useEffect(() => {
    lightSurfaceRef.current = lightSurface
  }, [lightSurface])

  useEffect(() => {
    const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 801px)')
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncEligibility = () => setPointerEligible(pointerMq.matches && !motionMq.matches)
    syncEligibility()
    pointerMq.addEventListener('change', syncEligibility)
    motionMq.addEventListener('change', syncEligibility)
    return () => {
      pointerMq.removeEventListener('change', syncEligibility)
      motionMq.removeEventListener('change', syncEligibility)
    }
  }, [])

  const active = pointerEligible && !reducedMotion

  useEffect(() => {
    if (!active) {
      document.body.classList.remove('custom-cursor-ready')
      return
    }

    document.body.classList.add('custom-cursor-ready')

    const pointer = {
      x: window.innerWidth * 0.54,
      y: window.innerHeight * 0.44,
      moved: false,
      inside: true,
      pressed: false,
      hoveredEl: null as HTMLElement | null,
    }

    const ring = {
      x: pointer.x,
      y: pointer.y,
      r: DEFAULT_R,
      rVel: 0,
      opacity: heroReadyRef.current ? 1 : 0,
      stretch: 0,
      angle: 0,
    }

    const small = {
      x: pointer.x,
      y: pointer.y,
      opacity: heroReadyRef.current ? 1 : 0,
    }

    const pill = {
      x: pointer.x + 36,
      y: pointer.y - 12,
      opacity: heroReadyRef.current ? 1 : 0,
    }

    const tension = { x: 0, y: 0, vx: 0, vy: 0 }
    let ringShape: RingShape = makeShape('rect', DEFAULT_R)

    let greetUntil = heroReadyRef.current ? performance.now() + 2500 : 0
    let lastTime = performance.now()
    let lastScrollSync = 0
    let lastSpeedScaleAt = 0
    let speedRadiusBoost = 1
    let frameId = 0
    let pillWidthCache = pillRef.current?.offsetWidth || 180
    let hoveredRectCache: { left: number; top: number; width: number; height: number } | null = null
    let hoveredForRect: HTMLElement | null = null
    let magneticSayCache: HTMLElement[] = []
    let magneticSayCacheAt = -2000
    let viewWidthCache = window.innerWidth
    let prevPointerX = pointer.x
    let prevPointerY = pointer.y

    let lastPathD = ''
    let lastPathTransform = ''
    let lastRingTransform = ''
    let lastRingOpacity = ''
    let lastSmallTransform = ''
    let lastSmallOpacity = ''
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
    }

    const onScroll = () => {
      if (hoveredForRect) refreshHoveredRect(hoveredForRect)
      if (!pointer.inside || !pointer.moved) return
      const now = performance.now()
      if (now - lastScrollSync < 80) return
      lastScrollSync = now
      const under = document.elementFromPoint(pointer.x, pointer.y)
      syncElementUnderPointer(under)
    }

    const onResize = () => {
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
              pillWidthCache = pillRef.current.offsetWidth || 180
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
        small.x = event.clientX
        small.y = event.clientY
        prevPointerX = event.clientX
        prevPointerY = event.clientY
      }
      const moveDist = Math.hypot(event.clientX - prevPointerX, event.clientY - prevPointerY)
      prevPointerX = event.clientX
      prevPointerY = event.clientY
      const ratio = moveDist / 50
      if (ratio > 1) {
        speedRadiusBoost = clamp(ratio, 1, 1.85)
        lastSpeedScaleAt = performance.now()
      }

      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.inside = true
      syncElementUnderPointer(event.target)
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      pointer.pressed = true
    }

    const onPointerUp = () => {
      pointer.pressed = false
    }

    const onPointerLeave = () => {
      pointer.inside = false
      pointer.pressed = false
      pointer.hoveredEl = null
      hoveredForRect = null
      hoveredRectCache = null
    }

    const updateUi = (mode: CursorMode, text: string, glyph: PointerGlyph) => {
      if (
        cursorUiRef.current.mode === mode &&
        cursorUiRef.current.text === text &&
        cursorUiRef.current.glyph === glyph
      ) {
        return
      }
      cursorUiRef.current = { mode, text, glyph }
      setCursorUi({ mode, text, glyph })
    }

    const findMagneticSay = (now: number) => {
      if (now - magneticSayCacheAt > 1000) {
        magneticSayCache = Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic-say]'))
        magneticSayCacheAt = now
      }
      let best: { el: HTMLElement; prox: number; cx: number; cy: number; phrases: string[] } | null = null
      for (const el of magneticSayCache) {
        if (!el.isConnected) continue
        const r = el.getBoundingClientRect()
        if (r.width === 0 || r.height === 0) continue
        const radius = Number(el.dataset.magneticRadius) || 160
        if (
          r.bottom < -radius ||
          r.top > window.innerHeight + radius ||
          r.right < -radius ||
          r.left > viewWidthCache + radius
        ) {
          continue
        }
        const dxBox = Math.max(0, r.left - pointer.x, pointer.x - r.right)
        const dyBox = Math.max(0, r.top - pointer.y, pointer.y - r.bottom)
        const dist = Math.hypot(dxBox, dyBox)
        if (dist > radius) continue
        const prox = clamp(1 - dist / radius, 0, 1)
        const phrases = (el.dataset.magneticSay || '')
          .split('|')
          .map((item) => item.trim())
          .filter(Boolean)
        if (phrases.length && (!best || prox > best.prox)) {
          best = {
            el,
            prox,
            cx: r.left + r.width * 0.5,
            cy: r.top + r.height * 0.5,
            phrases,
          }
        }
      }
      return best
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      const isHeroReady = heroReadyRef.current

      if (!isHeroReady) {
        greetUntil = 0
      } else if (greetUntil === 0) {
        greetUntil = now + 2500
      }

      const isGreeting = isHeroReady && now < greetUntil && !pointer.hoveredEl
      const s = sphereScreenRef.current
      const hovered = pointer.hoveredEl && pointer.hoveredEl.isConnected ? pointer.hoveredEl : null
      const distToSphere = Math.hypot(pointer.x - s.cx, pointer.y - s.cy)
      const magneticRadius = Math.max(130, s.radiusPx * 1.75)
      const inSphereProximity = !lightSurfaceRef.current && s.visible && distToSphere <= magneticRadius

      if (hovered && (!hoveredForRect || hovered !== hoveredForRect || !hoveredRectCache)) {
        refreshHoveredRect(hovered)
      }

      const rect = hovered && pointer.inside ? hoveredRectCache : null
      const hoverBox = rect && rect.width > 0 && rect.height > 0 && rect.width <= 380 && rect.height <= 160 ? rect : null

      let targetX = pointer.x
      let targetY = pointer.y
      let pullX = 0
      let pullY = 0
      let nearSphere = false
      let nextMode: CursorMode = 'hidden'
      let nextText = ''
      let nextGlyph: PointerGlyph = 'default'

      if (hovered && pointer.inside) {
        nextGlyph = 'hover'
        if (hoverBox) {
          const elCx = hoverBox.left + hoverBox.width * 0.5
          const elCy = hoverBox.top + hoverBox.height * 0.5
          targetX = elCx + clamp((pointer.x - elCx) * 0.14, -8, 8)
          targetY = elCy + clamp((pointer.y - elCy) * 0.14, -8, 8)
        }
        const customLabel = hovered.dataset.cursorLabel
        if (customLabel) {
          nextMode = 'label'
          nextText = customLabel
        }
      } else if (isGreeting) {
        nextMode = 'greet'
        nextText = 'OH, HI.'
        nextGlyph = 'default'
      } else if (inSphereProximity && pointer.inside) {
        nearSphere = true
        const prox = clamp(
          1 - (distToSphere - s.radiusPx * 0.8) / Math.max(1, magneticRadius - s.radiusPx * 0.8),
          0,
          1,
        )
        const pull = s.hovering ? 0.08 : 0.22 * prox * prox * (3 - 2 * prox)
        pullX = (s.cx - pointer.x) * pull
        pullY = (s.cy - pointer.y) * pull

        const isPlaying = soundOnRef.current
        nextMode = isPlaying ? 'pause' : 'play'
        nextText = isPlaying ? 'CLICK OR PRESS M TO PAUSE' : 'CLICK OR PRESS M TO PLAY'
        nextGlyph = isPlaying ? 'pause' : 'play'
      } else if (pointer.inside && pointer.moved) {
        const sayMatch = findMagneticSay(now)
        if (sayMatch) {
          const pull = 0.16 * sayMatch.prox * sayMatch.prox
          pullX = (sayMatch.cx - pointer.x) * pull
          pullY = (sayMatch.cy - pointer.y) * pull
          const phraseIdx = sayMatch.prox >= 0.55 && sayMatch.phrases.length > 1 ? 1 : 0
          nextMode = 'label'
          nextText = sayMatch.phrases[phraseIdx]
        }
      }

      updateUi(nextMode, nextText, nextGlyph)

      // Magnetic spring tension matching Apekon's tick
      if (hoverBox) {
        tension.x = 0
        tension.y = 0
        tension.vx = 0
        tension.vy = 0
      } else {
        tension.vx += (140 * (pullX - tension.x) - 11 * tension.vx) * dt
        tension.vy += (140 * (pullY - tension.y) - 11 * tension.vy) * dt
        tension.x += tension.vx * dt
        tension.y += tension.vy * dt
        targetX += tension.x
        targetY += tension.y
      }

      const ringFollow = 1 - Math.exp(-(hoverBox ? 14.4 : 9.2) * dt)
      const dx = (targetX - ring.x) * ringFollow
      const dy = (targetY - ring.y) * ringFollow
      ring.x += dx
      ring.y += dy

      // Speed boost decays after ~180ms back to 1
      if (now - lastSpeedScaleAt > 180) {
        speedRadiusBoost += (1 - speedRadiusBoost) * (1 - Math.exp(-8 * dt))
      }
      const mult = pointer.pressed ? 1.25 : hovered ? 1.75 : 1
      const targetBaseR = DEFAULT_R * speedRadiusBoost * mult
      const rSpring = (targetBaseR - ring.r) * 110 - 14 * ring.rVel
      ring.rVel += rSpring * dt
      ring.r = Math.max(10, ring.r + ring.rVel * dt)

      // Compute Apekon-exact target shape: circle -> pressed upward triangle -> play triangle -> pause rounded square -> element capsule
      let shapeGoal: RingShape
      if (hoverBox) {
        const isRound = hovered?.dataset.cursorShape === 'circle'
        if (isRound) {
          const rad = Math.max(hoverBox.width, hoverBox.height) * 0.5 + 10
          shapeGoal = { kind: 'rect', hw: rad, hh: rad, rx: rad }
        } else {
          const hw = hoverBox.width * 0.5 + Math.max(14, hoverBox.height * 0.2)
          const hh = hoverBox.height * 0.5 + 9
          shapeGoal = { kind: 'rect', hw, hh, rx: Math.min(hw, hh) }
        }
      } else if (pointer.pressed) {
        shapeGoal = { kind: 'tri', R: ring.r * 1.18, c: CORNER_SHARP, rot: -Math.PI / 2 }
      } else if (nextGlyph === 'play') {
        shapeGoal = { kind: 'tri', R: ring.r * 1.14, c: CORNER_SHARP, rot: 0 }
      } else if (nextGlyph === 'pause') {
        shapeGoal = { kind: 'rect', hw: ring.r * 0.82, hh: ring.r * 0.82, rx: ring.r * 0.25 }
      } else {
        shapeGoal = makeShape('rect', ring.r)
      }

      const morphTarget =
        shapeGoal.kind === ringShape.kind
          ? shapeGoal
          : makeShape(ringShape.kind, shapeRadius(ringShape) * 0.5 + shapeRadius(shapeGoal) * 0.5, ringShape.kind === 'tri' ? ringShape.rot : 0)

      const shapeBlend = 1 - Math.exp(-(shapeGoal.kind === ringShape.kind ? 12 : 34) * dt)
      let shapeDiff = 0
      if (ringShape.kind === 'rect' && morphTarget.kind === 'rect') {
        ringShape.hw += (morphTarget.hw - ringShape.hw) * shapeBlend
        ringShape.hh += (morphTarget.hh - ringShape.hh) * shapeBlend
        ringShape.rx += (morphTarget.rx - ringShape.rx) * shapeBlend
        shapeDiff = Math.max(
          Math.abs(morphTarget.hw - ringShape.hw),
          Math.abs(morphTarget.hh - ringShape.hh),
          Math.abs(morphTarget.rx - ringShape.rx),
        )
      } else if (ringShape.kind === 'tri' && morphTarget.kind === 'tri') {
        ringShape.R += (morphTarget.R - ringShape.R) * shapeBlend
        ringShape.c += (morphTarget.c - ringShape.c) * shapeBlend
        const period = (Math.PI * 2) / 3
        let rotDelta = (morphTarget.rot - ringShape.rot) % period
        if (rotDelta > period * 0.5) rotDelta -= period
        if (rotDelta < -period * 0.5) rotDelta += period
        ringShape.rot += rotDelta * shapeBlend
        shapeDiff = Math.max(Math.abs(morphTarget.R - ringShape.R), Math.abs(morphTarget.c - ringShape.c))
      }

      if (shapeGoal.kind !== ringShape.kind && shapeDiff < 2.5) {
        ringShape = makeShape(shapeGoal.kind, shapeRadius(ringShape), shapeGoal.kind === 'tri' ? shapeGoal.rot : 0)
      }

      const speed = Math.hypot(dx, dy) / Math.max(0.001, dt)
      const velStretch = hoverBox ? 0 : Math.min(1, speed / 2600) * 0.32
      const pullMag = Math.hypot(tension.x, tension.y)
      const pullStretch = hoverBox ? 0 : Math.min(1, pullMag / 40) * 0.22
      const targetStretch = Math.max(velStretch, pullStretch)
      ring.stretch += (targetStretch - ring.stretch) * (1 - Math.exp(-14 * dt))

      if (pullStretch > velStretch && pullMag > 1) {
        let angDelta = (Math.atan2(tension.y, tension.x) - ring.angle) % Math.PI
        if (angDelta > Math.PI * 0.5) angDelta -= Math.PI
        if (angDelta < -Math.PI * 0.5) angDelta += Math.PI
        ring.angle += angDelta * (1 - Math.exp(-10 * dt))
      } else if (speed > 40 && !hoverBox) {
        ring.angle = Math.atan2(dy, dx)
      }

      const visibleAlpha = isHeroReady && (pointer.inside || isGreeting) ? 1 : 0
      const alphaLerp = 1 - Math.exp(-12 * dt)
      ring.opacity += (visibleAlpha - ring.opacity) * alphaLerp
      small.opacity += (visibleAlpha - small.opacity) * alphaLerp

      small.x = pointer.x
      small.y = pointer.y

      if (pathRef.current) {
        const nextD = ringShape.kind === 'rect' ? buildRectPath(ringShape) : buildTriPath(ringShape)
        if (nextD !== lastPathD) {
          lastPathD = nextD
          pathRef.current.setAttribute('d', nextD)
        }
        const angleDeg = (ring.angle * 180) / Math.PI
        const scaleX = 1 + ring.stretch
        const scaleY = 1 - ring.stretch * 0.55
        const nextPathTf =
          ring.stretch > 0.002 && !hoverBox
            ? `translate(${RING_HALF} ${RING_HALF}) rotate(${angleDeg.toFixed(1)}) scale(${scaleX.toFixed(3)} ${scaleY.toFixed(3)}) rotate(${(-angleDeg).toFixed(1)})`
            : `translate(${RING_HALF} ${RING_HALF})`
        if (nextPathTf !== lastPathTransform) {
          lastPathTransform = nextPathTf
          pathRef.current.setAttribute('transform', nextPathTf)
        }
      }

      if (ringWrapRef.current) {
        const nextOp = ring.opacity.toFixed(3)
        if (nextOp !== lastRingOpacity) {
          lastRingOpacity = nextOp
          ringWrapRef.current.style.opacity = nextOp
        }
        const nextRingTf = `translate3d(${(ring.x - RING_HALF).toFixed(2)}px, ${(ring.y - RING_HALF).toFixed(2)}px, 0)`
        if (nextRingTf !== lastRingTransform) {
          lastRingTransform = nextRingTf
          ringWrapRef.current.style.transform = nextRingTf
        }
        ringWrapRef.current.classList.toggle('is-hover-sphere', nearSphere && s.hovering)
        ringWrapRef.current.classList.toggle('is-hover-element', Boolean(hovered))
      }

      if (pointerWrapRef.current) {
        const nextSmallOp = small.opacity.toFixed(3)
        if (nextSmallOp !== lastSmallOpacity) {
          lastSmallOpacity = nextSmallOp
          pointerWrapRef.current.style.opacity = nextSmallOp
        }
        const nextSmallTf = `translate3d(${(small.x - 10).toFixed(2)}px, ${(small.y - 10).toFixed(2)}px, 0)`
        if (nextSmallTf !== lastSmallTransform) {
          lastSmallTransform = nextSmallTf
          pointerWrapRef.current.style.transform = nextSmallTf
        }
      }

      const showPill = visibleAlpha > 0.1 && nextMode !== 'hidden'
      const curRingHw = ringShape.kind === 'rect' ? ringShape.hw : ringShape.R * 0.5
      const curRingHh = ringShape.kind === 'rect' ? ringShape.hh : ringShape.R * 0.5
      const rightEdgeFlip = ring.x + curRingHw + pillWidthCache + 32 > viewWidthCache
      const pillTargetX = rightEdgeFlip ? ring.x - curRingHw - pillWidthCache - 16 : ring.x + curRingHw + 16
      const pillTargetY = ring.y < 84 ? ring.y + curRingHh + 14 : ring.y - 16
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
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    frameId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frameId)
      pillRo?.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      document.body.classList.remove('custom-cursor-ready')
    }
  }, [active, sphereScreenRef])

  if (!active) return null

  return (
    <div className={`sphere-cursor-root ${lightSurface ? 'is-light-surface' : ''}`} aria-hidden="true">
      {/* Apekon outer morphing ring (60x60 viewBox centered at 30,30) */}
      <div ref={ringWrapRef} className="sphere-cursor__ring">
        <svg className="sphere-cursor__svg" width="60" height="60" viewBox="0 0 60 60">
          <path
            ref={pathRef}
            className="sphere-cursor__path"
            d="M0 -24H0A24 24 0 0 1 24 0V0A24 24 0 0 1 0 24H0A24 24 0 0 1 -24 0V0A24 24 0 0 1 0 -24Z"
            transform="translate(30 30)"
          />
        </svg>
      </div>

      {/* Apekon inner pointer arrow + play/pause SVGs (20x20 box) */}
      <div
        ref={pointerWrapRef}
        className={`cursor__ball--small is-glyph-${cursorUi.glyph} ${soundOn ? 'is-playing' : ''}`}
      >
        <svg className="cursor__glyph cursor__glyph--default" width="20" height="20" viewBox="0 0 20 20">
          <g transform="translate(3, 3) rotate(-15, 0, 7) scale(0.7, 0.7)">
            <polygon points="10 2, 19 18, 1 18" />
          </g>
        </svg>
        <svg className="cursor__glyph cursor__glyph--play" width="20" height="20" viewBox="0 0 20 20">
          <path d="M7 5 L15 10 L7 15 Z" fill="none" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        <svg className="cursor__glyph cursor__glyph--pause" width="20" height="20" viewBox="0 0 20 20">
          <rect x="6" y="6" width="2.2" height="8" rx="0.5" />
          <rect x="11.8" y="6" width="2.2" height="8" rx="0.5" />
        </svg>
      </div>

      <div ref={pillRef} className={`sphere-cursor__pill ${soundOn ? 'is-playing' : ''}`}>
        {cursorUi.mode === 'play' && <span className="sphere-cursor__glyph">▷</span>}
        {cursorUi.mode === 'pause' && <span className="sphere-cursor__glyph">❚❚</span>}
        <span>{cursorUi.text}</span>
      </div>
    </div>
  )
}
