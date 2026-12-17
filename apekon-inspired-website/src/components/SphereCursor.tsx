import type { MutableRefObject } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { SphereScreenState } from './hero/HalftoneSilhouette'
import './SphereCursor.css'

export default function SphereCursor({
  sphereScreenRef: _sphereScreenRef,
  heroReady,
  soundOn: _soundOn,
  lightSurface: _lightSurface = false,
  reducedMotion = false,
}: {
  sphereScreenRef: MutableRefObject<SphereScreenState>
  heroReady: boolean
  soundOn: boolean
  lightSurface?: boolean
  reducedMotion?: boolean
}) {
  const dotRef = useRef<HTMLDivElement>(null)
  const heroReadyRef = useRef(heroReady)

  const [pointerEligible, setPointerEligible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const osReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return fine && !osReduced
  })

  useEffect(() => {
    heroReadyRef.current = heroReady
  }, [heroReady])

  useEffect(() => {
    const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine)')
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
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.5,
      moved: false,
      inside: false,
      pressed: false,
      hoveredInteractive: false,
    }

    const dot = {
      x: pointer.x,
      y: pointer.y,
      vx: 0,
      vy: 0,
      scale: 1,
      opacity: 0,
    }

    const interactiveSelector = 'a, button, input, textarea, select, [data-cursor]'
    let lastTime = performance.now()
    let frameId = 0
    let lastTransform = ''
    let lastOpacity = ''

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        pointer.inside = false
        return
      }
      if (!pointer.moved) {
        pointer.moved = true
        dot.x = event.clientX
        dot.y = event.clientY
        dot.vx = 0
        dot.vy = 0
      }
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.inside = true
      const el = event.target instanceof Element ? event.target.closest(interactiveSelector) : null
      pointer.hoveredInteractive = Boolean(el)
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
      pointer.hoveredInteractive = false
    }

    // Damped spring + lerp lag for silky 60fps cursor tracking
    const stiffness = 240
    const damping = 26

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      const ax = (pointer.x - dot.x) * stiffness - dot.vx * damping
      const ay = (pointer.y - dot.y) * stiffness - dot.vy * damping
      dot.vx += ax * dt
      dot.vy += ay * dt
      dot.x += dot.vx * dt
      dot.y += dot.vy * dt

      const targetScale = pointer.pressed ? 0.78 : pointer.hoveredInteractive ? 1.55 : 1
      dot.scale += (targetScale - dot.scale) * (1 - Math.exp(-14 * dt))

      const targetOpacity = heroReadyRef.current && pointer.moved && pointer.inside ? 1 : 0
      dot.opacity += (targetOpacity - dot.opacity) * (1 - Math.exp(-12 * dt))

      if (dotRef.current) {
        const nextOpacity = dot.opacity.toFixed(3)
        if (nextOpacity !== lastOpacity) {
          lastOpacity = nextOpacity
          dotRef.current.style.opacity = nextOpacity
        }
        const nextTf = `translate3d(${(dot.x - 5).toFixed(2)}px, ${(dot.y - 5).toFixed(2)}px, 0) scale(${dot.scale.toFixed(3)})`
        if (nextTf !== lastTransform) {
          lastTransform = nextTf
          dotRef.current.style.transform = nextTf
        }
        dotRef.current.classList.toggle('is-interactive', pointer.hoveredInteractive)
      }

      frameId = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    frameId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      document.body.classList.remove('custom-cursor-ready')
    }
  }, [active])

  if (!active) return null

  return (
    <div className="sphere-cursor-root" aria-hidden="true">
      <div ref={dotRef} className="sphere-cursor__dot" />
    </div>
  )
}
