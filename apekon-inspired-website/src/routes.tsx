import { lazy, Suspense } from 'react'
import { useEffect, useRef } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import './animations/route-transition.css'

const App = lazy(() => import('./App'))
const ProductPage = lazy(() => import('./pages/ProductPage'))
const LegalPage = lazy(() => import('./pages/LegalPage'))

if (typeof window !== 'undefined' && window.location.pathname === '/') {
  void import('./App')
  void import('./components/SharedWebGLCanvas')
}

export function AppRoutes() {
  const location = useLocation()
  const navigate = useNavigate()
  const transitionRef = useRef<HTMLDivElement>(null)
  const transitionTimeline = useRef<gsap.core.Timeline | null>(null)
  const transitionPending = useRef(false)

  useEffect(() => {
    let targetObserver: MutationObserver | undefined
    let targetTimeout: number | undefined

    if (location.hash) {
      const targetId = location.hash.slice(1)
      const scrollToTarget = () => {
        const target = document.getElementById(targetId)
        if (!target) return false
        target.scrollIntoView({ behavior: 'auto' })
        targetObserver?.disconnect()
        if (targetTimeout !== undefined) window.clearTimeout(targetTimeout)
        return true
      }

      if (!scrollToTarget()) {
        targetObserver = new MutationObserver(scrollToTarget)
        targetObserver.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true })
        targetTimeout = window.setTimeout(() => targetObserver?.disconnect(), 3000)
      }
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }

    if (!transitionPending.current) {
      return () => {
        targetObserver?.disconnect()
        if (targetTimeout !== undefined) window.clearTimeout(targetTimeout)
      }
    }

    const overlay = transitionRef.current
    const triangles = overlay?.querySelectorAll<HTMLElement>('.route-transition__triangle')
    if (!overlay || !triangles?.length) {
      transitionPending.current = false
      return () => {
        targetObserver?.disconnect()
        if (targetTimeout !== undefined) window.clearTimeout(targetTimeout)
      }
    }

    transitionTimeline.current?.kill()
    transitionTimeline.current = gsap.timeline({
      onComplete: () => {
        gsap.set(overlay, { autoAlpha: 0, pointerEvents: 'none' })
        transitionPending.current = false
      },
    })
      .to({}, { duration: 0.12 })
      .fromTo(triangles, { scale: 1, opacity: 1 }, {
        scale: 0,
        opacity: 0,
        duration: 0.3,
        ease: 'power2.inOut',
        stagger: { each: 0.006, from: 'edges' },
      })

    return () => {
      targetObserver?.disconnect()
      if (targetTimeout !== undefined) window.clearTimeout(targetTimeout)
    }
  }, [location.pathname, location.search, location.hash])

  useEffect(() => {
    const handleInternalNavigation = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (!(event.target instanceof Element)) return

      const link = event.target.closest<HTMLAnchorElement>('a[href]')
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return

      const destination = new URL(link.href, window.location.href)
      const current = new URL(window.location.href)
      if (destination.origin !== current.origin) return
      if (destination.pathname === current.pathname && destination.search === current.search) return

      event.preventDefault()
      if (transitionPending.current) return

      const overlay = transitionRef.current
      const triangles = overlay?.querySelectorAll<HTMLElement>('.route-transition__triangle')
      const destinationPath = `${destination.pathname}${destination.search}${destination.hash}`

      if (!overlay || !triangles?.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        navigate(destinationPath)
        return
      }

      transitionPending.current = true
      transitionTimeline.current?.kill()
      transitionTimeline.current = gsap.timeline({
        onComplete: () => navigate(destinationPath),
      })
        .set(overlay, { autoAlpha: 1, pointerEvents: 'auto' })
        .set(triangles, { scale: 0, opacity: 0 })
        .to(triangles, {
          scale: 1,
          opacity: 1,
          duration: 0.3,
          ease: 'power2.inOut',
          stagger: { each: 0.006, from: 'random' },
        })
    }

    document.addEventListener('click', handleInternalNavigation, true)
    return () => document.removeEventListener('click', handleInternalNavigation, true)
  }, [navigate])

  useEffect(() => {
    return () => {
      transitionTimeline.current?.kill()
    }
  }, [])

  return (
    <>
      <Suspense fallback={<div className="route-loader" aria-label="Loading page" />}>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/ecosystem/:slug" element={<ProductPage />} />
          <Route path="/fakhri-it-services" element={<ProductPage kind="fakhri-it-services" />} />
          <Route path="/feta" element={<ProductPage kind="feta" />} />
          <Route path="/dmax" element={<ProductPage kind="dmax" />} />
          <Route path="/flexsell" element={<ProductPage kind="flexsell-wholesale" />} />
          <Route path="/flexsell-wholesale" element={<ProductPage kind="flexsell-wholesale" />} />
          <Route path="/jamaat-cloud" element={<ProductPage kind="jamaat-cloud" />} />
          <Route path="/fakhri-hrms" element={<ProductPage kind="fakhri-hrms" />} />
          <Route path="/workspace" element={<ProductPage kind="workspace" />} />
          <Route path="/workspace-2" element={<ProductPage kind="workspace" />} />
          <Route path="/privacy-policy" element={<LegalPage kind="privacy" />} />
          <Route path="/terms-of-use" element={<LegalPage kind="terms" />} />
          <Route path="/refund-policy" element={<LegalPage kind="refund" />} />
          <Route path="*" element={<App />} />
        </Routes>
      </Suspense>
      <div className="route-transition" ref={transitionRef} aria-hidden="true">
        {Array.from({ length: 24 }, (_, cell) => {
          const columns = 6
          const rows = 4
          const column = cell % columns
          const row = Math.floor(cell / columns)
          return [0, 1].map((triangle) => (
            <span
              className="route-transition__triangle"
              key={`${cell}-${triangle}`}
              style={{
                left: `${column * (100 / columns)}%`,
                top: `${row * (100 / rows)}%`,
                width: `${100 / columns + 0.2}%`,
                height: `${100 / rows + 0.2}%`,
                clipPath: triangle === 0
                  ? 'polygon(0 0, 100% 0, 0 100%)'
                  : 'polygon(100% 0, 100% 100%, 0 100%)',
              }}
            />
          ))
        })}
      </div>
    </>
  )
}
