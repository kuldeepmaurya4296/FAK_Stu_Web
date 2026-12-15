import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { brand } from './config/brand'
import { navigation } from './config/navigation'
import { services } from './data/services'
import ProductsShowcase from './components/ProductsShowcase'
import IndustriesSection from './components/IndustriesSection'
import FounderSection from './components/FounderSection'
import FooterSection, { type FooterEmailWipeHandle } from './components/FooterSection'
import { ReplayBurstOverlay } from './components/ReplayBurstOverlay'
import { ScrambleText } from './components/ScrambleText'
import SphereCursor from './components/SphereCursor'
import type { SphereScreenState } from './components/hero/MorphingSphere'
import {
  LightSilkCanvas,
  Phase3ShockwaveCanvas,
  type Phase3ShockwaveHandle,
} from './components/hero/Phase3Shockwave'
import './App.css'

const SharedWebGLCanvas = lazy(() => import('./components/SharedWebGLCanvas'))

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

function ApekonLogo() {
  const [text, setText] = useState('apekón')
  const [hovered, setHovered] = useState(false)
  const timerRef = useRef<number | null>(null)
  const reducedMotion = useReducedMotion()

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const scrambleTo = useCallback(
    (target: string) => {
      clearTimer()
      if (reducedMotion) {
        setText(target)
        return
      }
      const glyphs = 'απεικόνΛΞΔΣΩ#%01'
      let iteration = 0
      timerRef.current = window.setInterval(() => {
        iteration += 0.55
        setText(
          target
            .split('')
            .map((char, index) => {
              if (index < iteration) return char
              return glyphs[(index * 7 + Math.floor(iteration * 5)) % glyphs.length]
            })
            .join(''),
        )
        if (iteration >= target.length) {
          setText(target)
          clearTimer()
        }
      }, 28)
    },
    [clearTimer, reducedMotion],
  )

  useEffect(() => clearTimer, [clearTimer])

  const handleEnter = () => {
    setHovered(true)
    scrambleTo('απεικόν')
  }

  const handleLeave = () => {
    setHovered(false)
    scrambleTo('apekón')
  }

  return (
    <a
      className={`wordmark scramble-wordmark ${hovered ? 'is-hovered' : ''}`}
      href="#top"
      aria-label="apekón home"
      data-cursor="magnetic"
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
    >
      <span className="wordmark__main">{reducedMotion ? (hovered ? 'απεικόν' : 'apekón') : text}</span>
      <span className="wordmark__say" aria-hidden={!hovered}>
        SAY IT: A·PE·KÓN
      </span>
    </a>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [tourActive, setTourActive] = useState(false)
  const [tourStage, setTourStage] = useState('')
  const [heroRevealed, setHeroRevealed] = useState(false)
  const [implosionActive, setImplosionActive] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [hudLight, setHudLight] = useState(false)
  const [heroInView, setHeroInView] = useState(true)
  const [povActive, setPovActive] = useState(false)
  const [povSilkActive, setPovSilkActive] = useState(false)
  const [darkBackdropVisible, setDarkBackdropVisible] = useState(true)
  const [workActive, setWorkActive] = useState(false)
  const [settledCards, setSettledCards] = useState<boolean[]>([false, false, false])
  const [activeServiceIdx, setActiveServiceIdx] = useState(0)
  const [activeIndustryIdx, setActiveIndustryIdx] = useState(0)
  const [industryCtaRevealed, setIndustryCtaRevealed] = useState(false)
  const [founderEntered, setFounderEntered] = useState(false)
  const [footerActive, setFooterActive] = useState(false)
  const [loopActive, setLoopActive] = useState(false)
  const [hudFooterMode, setHudFooterMode] = useState(false)
  const [heroReplayToken, setHeroReplayToken] = useState(0)
  const [replayBurstId, setReplayBurstId] = useState(0)
  const [hudSectionLabel, setHudSectionLabel] = useState('01 • POINT OF VIEW')
  const soundOnRef = useRef(false)
  const lenisRef = useRef<Lenis | null>(null)
  const scrollStateRef = useRef({ phase1: 0, phase2: 0, phase3: 0, sphereScale: 1 })
  const stageRef = useRef<HTMLElement>(null)
  const heroCopyRef = useRef<HTMLDivElement>(null)
  const heroStatementRef = useRef<HTMLDivElement>(null)
  const takeTourWrapRef = useRef<HTMLDivElement>(null)
  const povLayerRef = useRef<HTMLDivElement>(null)
  const povCopyRef = useRef<HTMLDivElement>(null)
  const shockwaveRef = useRef<Phase3ShockwaveHandle>(null)
  const pinEndRef = useRef(0)
  const industriesPinEndRef = useRef(0)
  const founderPinEndRef = useRef(0)
  const footerPinEndRef = useRef(0)
  const footerScrollRef = useRef(0)
  const loopScrollRef = useRef(0)
  const emailWipeRef = useRef<FooterEmailWipeHandle | null>(null)
  const emailBoxRef = useRef<HTMLDivElement | null>(null)
  const footerCenterRef = useRef<HTMLDivElement | null>(null)
  const footerBottomRef = useRef<HTMLDivElement | null>(null)
  const loopBufferRef = useRef<HTMLElement | null>(null)
  const loopStageRef = useRef<HTMLDivElement | null>(null)
  const loopHeroCopyRef = useRef<HTMLDivElement | null>(null)
  const loopTourWrapRef = useRef<HTMLDivElement | null>(null)
  const loopActiveRef = useRef(false)
  const loopWrapLockRef = useRef(false)
  const wrapUnlockTimerRef = useRef<number | null>(null)
  const footerActiveRef = useRef(false)
  const hudFooterRef = useRef(false)
  const replayTimerRef = useRef<number | null>(null)
  const hudLightRef = useRef(false)
  const heroInViewRef = useRef(true)
  const povActiveRef = useRef(false)
  const povSilkActiveRef = useRef(false)
  const povFullOpaqueRef = useRef(false)
  const servicesApproachRef = useRef(false)
  const servicesAtTopRef = useRef(false)
  const darkBackdropRef = useRef(true)
  const workActiveRef = useRef(false)
  const teamEnteredRef = useRef(false)
  const activeServiceRef = useRef(0)
  const activeIndustryRef = useRef(0)
  const industryCtaRef = useRef(false)
  const founderEnteredRef = useRef(false)
  const hudLabelRef = useRef('01 • POINT OF VIEW')
  const audioRef = useRef<{
    context: AudioContext
    master: GainNode
    analyser: AnalyserNode
    oscillators: OscillatorNode[]
    rafId: number
  } | null>(null)
  const audioEnergyRef = useRef(0)
  const sphereScreenRef = useRef<SphereScreenState>({
    cx: 0,
    cy: 0,
    radiusPx: 220,
    visible: false,
    hovering: false,
  })
  const handleScreenStateChange = useCallback((next: SphereScreenState) => {
    sphereScreenRef.current = next
  }, [])
  const implosionDelayRef = useRef<gsap.core.Tween | null>(null)
  const tourTimelineRef = useRef<gsap.core.Timeline | null>(null)
  const tourTimerRef = useRef<number | null>(null)
  const tourProgressRef = useRef<HTMLSpanElement>(null)
  const reducedMotion = useReducedMotion()

  const stopTour = useCallback(() => {
    tourTimelineRef.current?.kill()
    tourTimelineRef.current = null
    if (tourTimerRef.current !== null) {
      window.clearTimeout(tourTimerRef.current)
      tourTimerRef.current = null
    }
    setTourActive(false)
    setTourStage('')
  }, [])

  const startTour = useCallback(() => {
    if (tourActive) {
      stopTour()
      return
    }

    const queryTop = (selector: string, maxScroll: number) => {
      const el = document.querySelector<HTMLElement>(selector)
      if (!el) return 0
      return Math.min(maxScroll, Math.max(0, el.getBoundingClientRect().top + window.scrollY))
    }

    if (reducedMotion) {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      const yPovFallback = pinEndRef.current > 0 ? Math.min(maxScroll, pinEndRef.current) : queryTop('#point-of-view', maxScroll)
      const stops: Array<{ label: string; y: number }> = [
        { label: '00 / THE OPENING', y: 0 },
        { label: '01 / POINT OF VIEW', y: yPovFallback },
        { label: '02 / WHAT WE OFFER', y: queryTop('#services', maxScroll) },
        { label: '03 / SELECTED WORK', y: queryTop('#work', maxScroll) },
        { label: '04 / INDUSTRIES', y: queryTop('#industries', maxScroll) },
        { label: '05 / THE FOUNDER', y: queryTop('#team', maxScroll) },
        { label: '06 / CONTACT', y: maxScroll },
      ]
      setTourActive(true)
      let index = 0
      const step = () => {
        const current = stops[index]
        if (!current) {
          stopTour()
          return
        }
        setTourStage(current.label)
        window.scrollTo({ top: current.y, behavior: 'auto' })
        if (tourProgressRef.current) {
          tourProgressRef.current.style.transform = `scaleX(${((index + 1) / stops.length).toFixed(4)})`
        }
        index += 1
        tourTimerRef.current = window.setTimeout(step, 1800)
      }
      step()
      return
    }

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    const servicesEl = document.querySelector<HTMLElement>('#services')
    const workEl = document.querySelector<HTMLElement>('#work')
    const yPov = pinEndRef.current > 0 ? Math.min(maxScroll, pinEndRef.current) : Math.min(maxScroll, 2400)
    const yPhase1 = yPov * 0.34
    const yPhase2 = yPov * 0.65
    const yServicesTop = queryTop('#services', maxScroll)
    const yServicesEnd = Math.min(
      maxScroll,
      yServicesTop + Math.max(480, (servicesEl?.getBoundingClientRect().height || 1600) - window.innerHeight * 0.68),
    )
    const yWorkTop = queryTop('#work', maxScroll)
    const yWorkEnd = Math.min(
      maxScroll,
      yWorkTop + Math.max(480, (workEl?.getBoundingClientRect().height || 1400) - window.innerHeight * 0.72),
    )
    const yIndustriesTop = queryTop('#industries', maxScroll)
    const yIndustriesEnd =
      industriesPinEndRef.current > yIndustriesTop
        ? Math.min(maxScroll, industriesPinEndRef.current)
        : Math.min(maxScroll, yIndustriesTop + 2600)
    const yTeam = queryTop('#team', maxScroll)
    const yTeamEnd =
      founderPinEndRef.current > yTeam
        ? Math.min(maxScroll, founderPinEndRef.current)
        : Math.min(maxScroll, yTeam + 1150)
    const yContactStart = queryTop('#contact', maxScroll)
    const yContactEnd =
      footerPinEndRef.current > yContactStart
        ? Math.min(maxScroll, footerPinEndRef.current)
        : maxScroll

    const scrollProxy = { y: window.scrollY }
    const applyScroll = () => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(scrollProxy.y, { immediate: true })
      } else {
        window.scrollTo({ top: scrollProxy.y, behavior: 'instant' })
        ScrollTrigger.update()
      }
      if (tourProgressRef.current && tourTimelineRef.current) {
        tourProgressRef.current.style.transform = `scaleX(${tourTimelineRef.current.progress().toFixed(4)})`
      }
    }

    setTourActive(true)
    setTourStage('00 / THE OPENING')

    const tl = gsap.timeline({
      onUpdate: applyScroll,
      onComplete: () => {
        setTourStage('TOUR COMPLETE')
        tourTimerRef.current = window.setTimeout(stopTour, 1100)
      },
    })

    if (window.scrollY > 24) {
      tl.to(scrollProxy, { y: 0, duration: 0.7, ease: 'power2.inOut' })
    }

    // Hold on the Hero while HeroCanvas performs the 3D sphere close-up zoom & orbit, then scrub Phases 1 -> 2 -> 3
    tl.to({}, { duration: 2.35 })
      .call(() => setTourStage('01 / LIQUID STATEMENT'))
      .to(scrollProxy, { y: yPhase1, duration: 1.55, ease: 'power1.inOut' })
      .to({}, { duration: 0.75 })
      .call(() => setTourStage('01 / OBSIDIAN CORE'))
      .to(scrollProxy, { y: yPhase2, duration: 1.35, ease: 'power1.inOut' })
      .call(() => setTourStage('01 / POINT OF VIEW'))
      .to(scrollProxy, { y: yPov, duration: 1.55, ease: 'power1.out' })
      .to({}, { duration: 1.55 })
      .call(() => setTourStage('02 / WHAT WE OFFER'))
      .to(scrollProxy, { y: yServicesTop, duration: 1.75, ease: 'power2.inOut' })
      .to(scrollProxy, { y: yServicesEnd, duration: 4.8, ease: 'none' })
      .to({}, { duration: 0.85 })
      .call(() => setTourStage('03 / PRODUCTS & RESEARCH'))
      .to(scrollProxy, { y: yWorkTop, duration: 1.5, ease: 'power2.inOut' })
      .to(scrollProxy, { y: yWorkEnd, duration: 4.1, ease: 'none' })
      .to({}, { duration: 1.0 })
      .call(() => setTourStage('04 / INDUSTRIES'))
      .to(scrollProxy, { y: yIndustriesTop, duration: 1.5, ease: 'power2.inOut' })
      .to(scrollProxy, { y: yIndustriesEnd, duration: 5.2, ease: 'none' })
      .to({}, { duration: 1.05 })
      .call(() => setTourStage('05 / THE FOUNDER'))
      .to(scrollProxy, { y: yTeam, duration: 1.65, ease: 'power2.inOut' })
      .to(scrollProxy, { y: yTeamEnd, duration: 2.6, ease: 'none' })
      .to(scrollProxy, { y: Math.min(maxScroll, yTeamEnd + 360), duration: 1.8, ease: 'sine.inOut' })
      .to({}, { duration: 1.0 })
      .call(() => setTourStage('06 / CONTACT'))
      .to(scrollProxy, { y: yContactStart, duration: 1.45, ease: 'power2.inOut' })
      .to(scrollProxy, { y: yContactEnd, duration: 3.3, ease: 'none' })

    tourTimelineRef.current = tl
  }, [reducedMotion, stopTour, tourActive])

  const stopAudioEngine = useCallback(() => {
    const engine = audioRef.current
    if (!engine) return
    cancelAnimationFrame(engine.rafId)
    audioEnergyRef.current = 0
    const now = engine.context.currentTime
    engine.master.gain.setTargetAtTime(0, now, 0.09)
    window.setTimeout(() => {
      engine.oscillators.forEach((osc) => {
        try {
          osc.stop()
        } catch {
          // ignore already stopped oscillator
        }
      })
      engine.context.close().catch(() => {})
    }, 240)
    audioRef.current = null
    soundOnRef.current = false
    setSoundOn(false)
  }, [])

  const toggleSound = useCallback(() => {
    if (soundOnRef.current) {
      stopAudioEngine()
      return
    }

    const AudioContextClass = window.AudioContext
    if (!AudioContextClass) return
    const context = new AudioContextClass()
    const master = context.createGain()
    master.gain.value = 0.0001

    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 380
    filter.Q.value = 2.6

    const analyser = context.createAnalyser()
    analyser.fftSize = 128

    filter.connect(master)
    master.connect(analyser)
    analyser.connect(context.destination)

    const voices: Array<{ freq: number; type: OscillatorType; gain: number }> = [
      { freq: 55, type: 'sine', gain: 0.45 },
      { freq: 82.41, type: 'triangle', gain: 0.22 },
      { freq: 110, type: 'sine', gain: 0.24 },
      { freq: 164.81, type: 'sine', gain: 0.1 },
    ]

    const oscillators: OscillatorNode[] = []
    voices.forEach(({ freq, type, gain: voiceLevel }) => {
      const osc = context.createOscillator()
      const voiceGain = context.createGain()
      osc.type = type
      osc.frequency.value = freq
      voiceGain.gain.value = voiceLevel
      osc.connect(voiceGain)
      voiceGain.connect(filter)
      osc.start()
      oscillators.push(osc)
    })

    // Slow LFO breathing across the filter cutoff for organic dark ambient warmth
    const lfo = context.createOscillator()
    const lfoGain = context.createGain()
    lfo.type = 'sine'
    lfo.frequency.value = 0.16
    lfoGain.gain.value = 150
    lfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)
    lfo.start()
    oscillators.push(lfo)

    master.gain.setTargetAtTime(0.06, context.currentTime, 0.45)

    const freqBins = new Uint8Array(analyser.frequencyBinCount)
    const engine = { context, master, analyser, oscillators, rafId: 0 }
    const sampleEnergy = () => {
      analyser.getByteFrequencyData(freqBins)
      let sum = 0
      for (let i = 0; i < 16; i += 1) sum += freqBins[i]
      const target = Math.min(1, sum / (16 * 155))
      audioEnergyRef.current += (target - audioEnergyRef.current) * 0.14
      engine.rafId = requestAnimationFrame(sampleEnergy)
    }
    engine.rafId = requestAnimationFrame(sampleEnergy)

    audioRef.current = engine
    soundOnRef.current = true
    setSoundOn(true)
  }, [stopAudioEngine])

  useEffect(() => () => {
    stopAudioEngine()
    stopTour()
    implosionDelayRef.current?.kill()
  }, [stopAudioEngine, stopTour])

  useEffect(() => {
    if (!tourActive) return

    const cancelOnInput = (event: KeyboardEvent) => {
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return
      if (['Escape', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', 'Space'].includes(event.code)) {
        stopTour()
      }
    }

    const cancelOnNavClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a[href^="#"]')) {
        stopTour()
      }
    }

    window.addEventListener('wheel', stopTour, { passive: true })
    window.addEventListener('touchmove', stopTour, { passive: true })
    window.addEventListener('keydown', cancelOnInput)
    document.addEventListener('click', cancelOnNavClick, true)

    return () => {
      window.removeEventListener('wheel', stopTour)
      window.removeEventListener('touchmove', stopTour)
      window.removeEventListener('keydown', cancelOnInput)
      document.removeEventListener('click', cancelOnNavClick, true)
    }
  }, [stopTour, tourActive])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return
      if (event.code === 'KeyM') {
        event.preventDefault()
        toggleSound()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [toggleSound])

  useEffect(() => {
    document.title = 'apekón | Digital Product Strategy, Engineering & Research'
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'We turn ambitious ideas into scalable digital products through strategy, engineering and research.')
    let revealListener: (() => void) | undefined
    let preloaderDoneListener: (() => void) | undefined

    const syncHudSection = (light: boolean, label: string) => {
      if (hudLightRef.current !== light) {
        hudLightRef.current = light
        setHudLight(light)
      }
      if (hudLabelRef.current !== label) {
        hudLabelRef.current = label
        setHudSectionLabel(label)
      }
    }

    const syncBackdropState = () => {
      const nextDark = !(povFullOpaqueRef.current && !servicesApproachRef.current)
      if (darkBackdropRef.current !== nextDark) {
        darkBackdropRef.current = nextDark
        setDarkBackdropVisible(nextDark)
      }
      const nextPovSilk = povActiveRef.current && !servicesAtTopRef.current
      if (povSilkActiveRef.current !== nextPovSilk) {
        povSilkActiveRef.current = nextPovSilk
        setPovSilkActive(nextPovSilk)
      }
    }

    let viewportMaxR = Math.hypot(window.innerWidth * 0.5, window.innerHeight * 0.5)
    const updateViewportMetrics = () => {
      viewportMaxR = Math.hypot(window.innerWidth * 0.5, window.innerHeight * 0.5)
    }
    ScrollTrigger.addEventListener('refreshInit', updateViewportMetrics)

    const context = gsap.context(() => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduceMotion) {
        gsap.set('.header, .hud-navigation a, .orb-wrap, .hero-line, .hero-badge, .take-tour, .hero-status, .hud-section-label, .reveal', {
          clearProps: 'all', opacity: 1, y: 0, yPercent: 0, scale: 1, rotation: 0, rotationX: 0,
        })
        if (povLayerRef.current) {
          povLayerRef.current.style.setProperty('--pov-radius', '140%')
          povLayerRef.current.classList.add('is-wiping', 'is-full')
        }
        if (povCopyRef.current) {
          povCopyRef.current.style.opacity = '1'
          povCopyRef.current.style.transform = 'none'
        }
        setHeroRevealed(true)
        setImplosionActive(true)
        setPovActive(true)
        return
      }
      gsap.set('.header', { y: -24, opacity: 0, force3D: true })
      gsap.set('.hud-navigation a', { y: -8, opacity: 0, force3D: true })
      gsap.set('.hero-line', { yPercent: 112, opacity: 0, force3D: true })
      gsap.set('.orb-wrap', { clearProps: 'transform,opacity', opacity: 1, scale: 1, rotate: 0 })
      gsap.set('.hero-badge', { scale: 0.75, opacity: 0, force3D: true })
      gsap.set('.take-tour', { y: 18, opacity: 0, force3D: true })
      gsap.set('.hero-status', { y: 18, opacity: 0, force3D: true })
      gsap.set('.hud-section-label', { y: 18, opacity: 0, force3D: true })

      const scheduleImplosion = () => {
        implosionDelayRef.current?.kill()
        // 1s after the outward reveal completes, trigger the inverse triangle grid implosion
        implosionDelayRef.current = gsap.delayedCall(1.0, () => setImplosionActive(true))
      }

      const playHeroSequence = () => {
        setHeroRevealed(true)
        const header = document.querySelector<HTMLElement>('.header')
        const sourceName = document.querySelector<HTMLElement>('.preloader__name')
        const wordmark = document.querySelector<HTMLElement>('.scramble-wordmark')
        if (header) gsap.set(header, { y: 0, opacity: 1, zIndex: 10001, force3D: true })

        if (sourceName && wordmark) {
          const sourceRect = sourceName.getBoundingClientRect()
          const targetRect = wordmark.getBoundingClientRect()
          const dx = sourceRect.left - targetRect.left
          const dy = sourceRect.top - targetRect.top
          const scaleFactor = targetRect.width > 0 ? sourceRect.width / targetRect.width : 1.5
          gsap.set(sourceName, { opacity: 0 })
          gsap.fromTo(
            wordmark,
            {
              x: dx,
              y: dy,
              scale: scaleFactor,
              transformOrigin: 'left top',
              zIndex: 10002,
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              duration: 1.25,
              ease: 'power4.inOut',
              force3D: true,
              onComplete: () => {
                gsap.set(wordmark, { clearProps: 'transform,transformOrigin,zIndex' })
                if (header) gsap.set(header, { clearProps: 'zIndex' })
              },
            },
          )
        } else if (header) {
          gsap.set(header, { clearProps: 'zIndex' })
        }

        gsap.timeline({ defaults: { ease: 'power3.out', force3D: true } })
          .to('.hud-navigation a', { y: 0, opacity: 1, duration: 0.45, stagger: 0.07, ease: 'power2.out' }, 0.35)
          .to('.hero-line', { yPercent: 0, opacity: 1, rotationX: 0, duration: 0.68, stagger: 0.1, ease: 'power4.out' }, 0.42)
          .to('.hero-badge', { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.7)' }, 1.05)
          .to('.take-tour', { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' }, 0.9)
          .to('.hero-status, .hud-section-label', { y: 0, opacity: 1, duration: 0.6 }, 1)
      }

      const alreadyLoaded = !document.querySelector('.preloader')
      if (alreadyLoaded) {
        playHeroSequence()
        scheduleImplosion()
      } else {
        revealListener = playHeroSequence
        preloaderDoneListener = scheduleImplosion
        window.addEventListener('fakhri:hero-reveal', revealListener, { once: true })
        window.addEventListener('fakhri:preloader-complete', preloaderDoneListener, { once: true })
      }

      // Pinned 3-phase ScrollTrigger sequence (scrub: 1): Dark Hero -> Sphere Expansion -> Isometric Triangle Wipe -> #F4F4F4 01 POINT OF VIEW
      if (stageRef.current) {
        const applyPinnedProgress = (p: number) => {
          const p1 = gsap.utils.clamp(0, 1, p / 0.35)
          const p2 = gsap.utils.clamp(0, 1, (p - 0.35) / 0.3)
          const p3 = gsap.utils.clamp(0, 1, (p - 0.65) / 0.35)

          const s1 = p1 * p1 * (3 - 2 * p1)
          const s2 = Math.pow(p2, 1.8)
          const sphereScale = 1 + s1 * 0.32 + s2 * 5.25

          scrollStateRef.current.phase1 = p1
          scrollStateRef.current.phase2 = p2
          scrollStateRef.current.phase3 = p3
          scrollStateRef.current.sphereScale = sphereScale

          if (heroCopyRef.current) {
            const heroOut = Math.min(1, p1 * 1.4)
            heroCopyRef.current.style.opacity = (1 - heroOut).toFixed(3)
            heroCopyRef.current.style.transform = `translate3d(0, ${(-p1 * 124).toFixed(1)}px, 0)`
          }

          if (takeTourWrapRef.current) {
            const tourOut = Math.min(1, p1 * 2.1)
            takeTourWrapRef.current.style.opacity = (1 - tourOut).toFixed(3)
            takeTourWrapRef.current.style.transform = `translate3d(-50%, ${(p1 * 28).toFixed(1)}px, 0)`
          }

          if (heroStatementRef.current) {
            const fadeIn = gsap.utils.clamp(0, 1, (p1 - 0.14) / 0.68)
            const inSmooth = fadeIn * fadeIn * (3 - 2 * fadeIn)
            const fadeOut = gsap.utils.clamp(0, 1, p2 / 0.72)
            const stOpacity = inSmooth * (1 - fadeOut)
            const yShift = fadeOut * -14
            const scaleVal = 0.96 + inSmooth * 0.04 + fadeOut * 0.08
            heroStatementRef.current.style.opacity = stOpacity.toFixed(3)
            heroStatementRef.current.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0) scale(${scaleVal.toFixed(3)})`
          }

          shockwaveRef.current?.updateWave(p3)

          if (povLayerRef.current) {
            const isWiping = p3 > 0.002
            const isFull = p3 >= 0.995
            povLayerRef.current.classList.toggle('is-wiping', isWiping)
            povLayerRef.current.classList.toggle('is-full', isFull)
            if (isWiping && !isFull) {
              const waveRadiusPx = Math.max(0, (p3 * 1.24 - 0.06) * viewportMaxR)
              povLayerRef.current.style.setProperty('--pov-radius', `${waveRadiusPx.toFixed(1)}px`)
            }
          }

          if (povCopyRef.current) {
            const copyIn = gsap.utils.clamp(0, 1, (p3 - 0.24) / 0.6)
            const cSmooth = copyIn * copyIn * (3 - 2 * copyIn)
            povCopyRef.current.style.opacity = cSmooth.toFixed(3)
            povCopyRef.current.style.transform = `translate3d(0, ${((1 - cSmooth) * 32).toFixed(1)}px, 0)`
          }

          const nextPovActive = p3 >= 0.35
          if (povActiveRef.current !== nextPovActive) {
            povActiveRef.current = nextPovActive
            setPovActive(nextPovActive)
          }

          const nextPovFull = p3 >= 0.995
          if (povFullOpaqueRef.current !== nextPovFull) {
            povFullOpaqueRef.current = nextPovFull
          }
          syncBackdropState()

          if (!teamEnteredRef.current) {
            syncHudSection(p3 >= 0.42, '01 • POINT OF VIEW')
          }
        }

        ScrollTrigger.create({
          trigger: stageRef.current,
          start: 'top top',
          end: '+=2400',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            pinEndRef.current = self.end
            const nextHeroIn = self.progress < 0.998 || self.isActive
            if (heroInViewRef.current !== nextHeroIn) {
              heroInViewRef.current = nextHeroIn
              setHeroInView(nextHeroIn)
            }
            applyPinnedProgress(self.progress)
          },
          onLeave: () => {
            if (heroInViewRef.current) {
              heroInViewRef.current = false
              setHeroInView(false)
            }
          },
          onEnterBack: () => {
            if (!heroInViewRef.current) {
              heroInViewRef.current = true
              setHeroInView(true)
            }
          },
          onUpdate: (self) => {
            pinEndRef.current = self.end
            const nextHeroIn = self.progress < 0.998 || self.isActive
            if (heroInViewRef.current !== nextHeroIn) {
              heroInViewRef.current = nextHeroIn
              setHeroInView(nextHeroIn)
            }
            applyPinnedProgress(self.progress)
          },
        })
      }

      // Update HUD theme & label across lower content sections (dark 02 -> light/dark 03 -> dark 04 -> dark 05-06)
      const servicesSection = document.querySelector<HTMLElement>('#services')
      if (servicesSection) {
        ScrollTrigger.create({
          trigger: servicesSection,
          start: 'top 105%',
          end: 999999,
          onEnter: () => {
            servicesApproachRef.current = true
            syncBackdropState()
          },
          onLeaveBack: () => {
            servicesApproachRef.current = false
            syncBackdropState()
          },
        })

        ScrollTrigger.create({
          trigger: servicesSection,
          start: 'top top',
          end: 999999,
          onEnter: () => {
            servicesAtTopRef.current = true
            syncBackdropState()
          },
          onLeaveBack: () => {
            servicesAtTopRef.current = false
            syncBackdropState()
          },
        })

        ScrollTrigger.create({
          trigger: servicesSection,
          start: 'top 48%',
          end: 'bottom 48%',
          onEnter: () => syncHudSection(false, '02 • WHAT WE OFFER'),
          onEnterBack: () => syncHudSection(false, '02 • WHAT WE OFFER'),
          onLeaveBack: () => syncHudSection(true, '01 • POINT OF VIEW'),
        })
      }

      const setServiceActive = (idx: number) => {
        if (activeServiceRef.current !== idx) {
          activeServiceRef.current = idx
          setActiveServiceIdx(idx)
        }
      }

      gsap.utils.toArray<HTMLElement>('.service').forEach((row, idx) => {
        ScrollTrigger.create({
          trigger: row,
          start: 'top 52%',
          end: 'bottom 52%',
          onEnter: () => setServiceActive(idx),
          onEnterBack: () => setServiceActive(idx),
        })
      })

      const workSection = document.querySelector<HTMLElement>('#work')
      if (workSection) {
        ScrollTrigger.create({
          trigger: workSection,
          start: 'top 95%',
          end: 'bottom 5%',
          onToggle: (self) => {
            if (workActiveRef.current !== self.isActive) {
              workActiveRef.current = self.isActive
              setWorkActive(self.isActive)
            }
          },
        })

        ScrollTrigger.create({
          trigger: workSection,
          start: 'top 48%',
          end: 'bottom 48%',
          onEnter: () => syncHudSection(false, '03 • PRODUCTS & RESEARCH'),
          onEnterBack: () => syncHudSection(false, '03 • PRODUCTS & RESEARCH'),
        })
      }

      const stackingDeck = document.querySelector<HTMLElement>('.stacking-deck')
      if (stackingDeck) {
        ScrollTrigger.create({
          trigger: stackingDeck,
          start: 'top 22%',
          end: 'bottom 36%',
          onEnter: () => syncHudSection(true, '03 • PRODUCTS & RESEARCH'),
          onEnterBack: () => syncHudSection(true, '03 • PRODUCTS & RESEARCH'),
          onLeave: () => syncHudSection(false, '04 • INDUSTRIES'),
          onLeaveBack: () => syncHudSection(false, '03 • PRODUCTS & RESEARCH'),
        })
      }

      const slots = gsap.utils.toArray<HTMLElement>('.product-stack-slot')
      slots.forEach((slot, idx) => {
        ScrollTrigger.create({
          trigger: slot,
          start: 'top 68%',
          onEnter: () => {
            setSettledCards((prev) => (prev[idx] ? prev : prev.map((v, i) => (i === idx ? true : v))))
          },
          onLeaveBack: () => {
            setSettledCards((prev) => (!prev[idx] ? prev : prev.map((v, i) => (i === idx ? false : v))))
          },
        })

        const nextSlot = slots[idx + 1]
        const cardEl = slot.querySelector<HTMLElement>('.product-stack-card')
        const dimEl = slot.querySelector<HTMLElement>('.product-stack-dim')
        if (nextSlot && cardEl && dimEl) {
          gsap.fromTo(
            cardEl,
            { scale: 1 },
            {
              scale: 0.96,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: nextSlot,
                start: 'top 90%',
                end: 'top 24%',
                scrub: 1,
              },
            },
          )
          gsap.fromTo(
            dimEl,
            { opacity: 0 },
            {
              opacity: 0.28,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: nextSlot,
                start: 'top 90%',
                end: 'top 24%',
                scrub: 1,
              },
            },
          )
        }
      })

      const industriesEl = document.querySelector<HTMLElement>('#industries')
      const industriesViewport = industriesEl?.querySelector<HTMLElement>('.industries-viewport')
      const industriesTrack = industriesEl?.querySelector<HTMLElement>('.industries-track')
      if (industriesEl && industriesViewport && industriesTrack) {
        gsap.fromTo(
          industriesTrack,
          { x: 0 },
          {
            x: () => -Math.max(0, industriesTrack.scrollWidth - industriesViewport.clientWidth),
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: industriesEl,
              start: 'top top',
              end: () => `+=${Math.max(2200, Math.round(industriesTrack.scrollWidth * 1.15))}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onRefresh: (self) => {
                industriesPinEndRef.current = self.end
              },
              onUpdate: (self) => {
                industriesPinEndRef.current = self.end
                const p = self.progress
                industriesEl.style.setProperty('--ind-progress', Math.max(1 / 7, p).toFixed(4))

                const nextIdx = Math.min(6, Math.max(0, Math.round(p * 6)))
                if (activeIndustryRef.current !== nextIdx) {
                  activeIndustryRef.current = nextIdx
                  setActiveIndustryIdx(nextIdx)
                }

                const nextCta = p >= 0.84
                if (industryCtaRef.current !== nextCta) {
                  industryCtaRef.current = nextCta
                  setIndustryCtaRevealed(nextCta)
                }
              },
            },
          },
        )
      }

      const founderSection = document.querySelector<HTMLElement>('#team')
      const founderStage = founderSection?.querySelector<HTMLElement>('.founder-hero-stage')
      if (founderSection && founderStage) {
        ScrollTrigger.create({
          trigger: founderSection,
          start: 'top 48%',
          end: 'bottom 48%',
          onToggle: (self) => {
            teamEnteredRef.current = self.isActive
          },
        })

        // Quick 0.8s isometric triangle-shard assembly wipe on entering viewport
        ScrollTrigger.create({
          trigger: founderSection,
          start: 'top 78%',
          once: true,
          onEnter: () => {
            if (!founderEnteredRef.current) {
              founderEnteredRef.current = true
              setFounderEntered(true)
            }
          },
        })

        // Entry (0-25%): Slide Andreas & Zorpidis cleanly in over portrait while stage enters view
        gsap.fromTo(
          '.founder-name-line--first',
          { x: '6vw', y: 40, opacity: 0 },
          {
            x: '0vw',
            y: 0,
            opacity: 1,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: founderStage,
              start: 'top 86%',
              end: 'top 8%',
              scrub: 1,
            },
          },
        )

        gsap.fromTo(
          '.founder-name-line--last',
          { x: '10vw', y: 40, opacity: 0 },
          {
            x: '0vw',
            y: 0,
            opacity: 1,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: founderStage,
              start: 'top 86%',
              end: 'top 8%',
              scrub: 1,
            },
          },
        )

        // Upward portrait scroll (45-100%) + vertically pinned horizontal name drift
        const founderPinTl = gsap.timeline({
          scrollTrigger: {
            trigger: founderStage,
            start: 'top top',
            end: '+=1150',
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefresh: (self) => {
              founderPinEndRef.current = self.end
            },
            onUpdate: (self) => {
              founderPinEndRef.current = self.end
            },
          },
        })

        // Quiet 25-45% plateau before portrait upward glide & opposite drift
        founderPinTl
          .to({}, { duration: 0.24 })
          .fromTo(
            '.founder-portrait-frame',
            { y: '0%' },
            { y: '-18%', ease: 'none', duration: 0.76, immediateRender: false, force3D: true },
            0.24,
          )
          .fromTo(
            '.founder-name-line--first',
            { x: '0vw' },
            { x: '-2vw', ease: 'none', duration: 0.76, immediateRender: false, force3D: true },
            0.24,
          )
          .fromTo(
            '.founder-name-line--last',
            { x: '0vw' },
            { x: '2vw', ease: 'none', duration: 0.76, immediateRender: false, force3D: true },
            0.24,
          )

        // Fade out hero stage smoothly before sliding past the fixed header logo
        gsap.fromTo(
          founderStage,
          { opacity: 1 },
          {
            opacity: 0,
            ease: 'none',
            immediateRender: false,
            force3D: true,
            scrollTrigger: {
              trigger: '.founder-bio-row',
              start: 'top 92%',
              end: 'top 52%',
              scrub: 1,
            },
          },
        )

        gsap.fromTo(
          '.founder-bio-word',
          { opacity: 0.3 },
          {
            opacity: 1,
            stagger: 0.04,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: '.founder-bio-row',
              start: 'top 84%',
              end: 'top 28%',
              scrub: 1,
            },
          },
        )
      }

      const footerSection = document.querySelector<HTMLElement>('#contact')
      if (footerSection) {
        const applyFooterProgress = (s: number) => {
          footerScrollRef.current = s
          const wipeP = gsap.utils.clamp(0, 1, (s - 0.6) / 0.36)
          if (emailBoxRef.current) {
            emailBoxRef.current.style.setProperty('--email-wipe', wipeP.toFixed(4))
          }
          emailWipeRef.current?.updateWipe(wipeP)
        }

        ScrollTrigger.create({
          trigger: footerSection,
          start: 'top 105%',
          end: 999999,
          onToggle: (self) => {
            if (footerActiveRef.current !== self.isActive) {
              footerActiveRef.current = self.isActive
              setFooterActive(self.isActive)
            }
          },
        })

        // Approaching bottom edge (0-25%): Dotted 3D sphere rises smoothly upward
        ScrollTrigger.create({
          trigger: footerSection,
          start: 'top 92%',
          end: 'top top',
          scrub: 1,
          onUpdate: (self) => {
            if (window.scrollY < (footerSection.offsetTop || 0)) {
              applyFooterProgress(self.progress * 0.25)
            }
          },
        })

        // Pinned footer sequence (25-100%): Chrome emblem emergence (to 60%) + Triangle-wipe email (60-100%)
        ScrollTrigger.create({
          trigger: footerSection,
          start: 'top top',
          end: '+=1300',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            footerPinEndRef.current = self.end
            applyFooterProgress(0.25 + self.progress * 0.75)
          },
          onEnter: () => {
            if (!hudFooterRef.current) {
              hudFooterRef.current = true
              setHudFooterMode(true)
            }
          },
          onLeaveBack: () => {
            if (hudFooterRef.current) {
              hudFooterRef.current = false
              setHudFooterMode(false)
            }
          },
          onUpdate: (self) => {
            footerPinEndRef.current = self.end
            applyFooterProgress(0.25 + self.progress * 0.75)
          },
        })
      }

      const tailSections: Array<{ selector: string; light: boolean; label: string }> = [
        { selector: '#industries', light: false, label: '04 • INDUSTRIES' },
        { selector: '#team', light: false, label: '05 • THE FOUNDER' },
        { selector: '#contact', light: false, label: '06 • CONTACT' },
      ]

      tailSections.forEach(({ selector, light, label }) => {
        const el = document.querySelector<HTMLElement>(selector)
        if (!el) return
        ScrollTrigger.create({
          trigger: el,
          start: 'top 48%',
          end: 'bottom 48%',
          onEnter: () => syncHudSection(light, label),
          onEnterBack: () => syncHudSection(light, label),
        })
      })

      // 100vh Seamless Footer -> Hero Infinite Loop Buffer
      const loopEl = loopBufferRef.current
      if (loopEl) {
        const resetLoopVisuals = () => {
          loopScrollRef.current = 0
          if (loopStageRef.current) loopStageRef.current.classList.remove('is-active')
          if (loopHeroCopyRef.current) loopHeroCopyRef.current.style.opacity = '0'
          if (loopTourWrapRef.current) loopTourWrapRef.current.style.opacity = '0'
          if (footerCenterRef.current) {
            footerCenterRef.current.style.opacity = '1'
            footerCenterRef.current.style.transform = 'none'
          }
          if (footerBottomRef.current) {
            footerBottomRef.current.style.opacity = '1'
            footerBottomRef.current.style.transform = 'none'
          }
        }

        ScrollTrigger.create({
          trigger: loopEl,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            if (loopActiveRef.current !== self.isActive) {
              loopActiveRef.current = self.isActive
              setLoopActive(self.isActive)
            }
          },
          onLeaveBack: () => {
            resetLoopVisuals()
            if (!hudFooterRef.current) {
              hudFooterRef.current = true
              setHudFooterMode(true)
            }
            syncHudSection(false, '06 • CONTACT')
          },
          onUpdate: (self) => {
            if (loopWrapLockRef.current) return
            const lp = self.progress
            loopScrollRef.current = lp

            // Fade Footer links/email out smoothly over lp 0 -> 0.42
            const exitT = Math.min(1, lp / 0.42)
            const exitOp = (1 - exitT).toFixed(3)
            if (footerCenterRef.current) {
              footerCenterRef.current.style.opacity = exitOp
              footerCenterRef.current.style.transform = `translate3d(0, ${(-exitT * 24).toFixed(1)}px, 0)`
            }
            if (footerBottomRef.current) {
              footerBottomRef.current.style.opacity = exitOp
              footerBottomRef.current.style.transform = `translate3d(0, ${(-exitT * 14).toFixed(1)}px, 0)`
            }

            // Transition HUD from Footer mode cleanly back to Hero resting label
            const nextHudFooter = lp < 0.32
            if (hudFooterRef.current !== nextHudFooter) {
              hudFooterRef.current = nextHudFooter
              setHudFooterMode(nextHudFooter)
            }
            syncHudSection(false, lp >= 0.32 ? '01 • POINT OF VIEW' : '06 • CONTACT')

            // Fade in Hero loop clone cleanly at bottom of buffer (lp 0.56 -> 0.94)
            const inT = gsap.utils.clamp(0, 1, (lp - 0.56) / 0.36)
            const inSmooth = inT * inT * (3 - 2 * inT)
            if (loopStageRef.current) {
              loopStageRef.current.classList.toggle('is-active', lp > 0.48)
            }
            if (loopHeroCopyRef.current) {
              loopHeroCopyRef.current.style.opacity = inSmooth.toFixed(3)
              loopHeroCopyRef.current.style.transform = `translate3d(0, ${((1 - inSmooth) * 16).toFixed(1)}px, 0)`
            }
            if (loopTourWrapRef.current) {
              loopTourWrapRef.current.style.opacity = inSmooth.toFixed(3)
              loopTourWrapRef.current.style.transform = `translate3d(-50%, ${((1 - inSmooth) * 14).toFixed(1)}px, 0)`
            }

            // Seamless bottom wrap to scrollY = 0 once 100vh buffer lands in Hero pose
            if (lp >= 0.992 && self.direction === 1 && !tourTimelineRef.current) {
              loopWrapLockRef.current = true
              window.requestAnimationFrame(() => {
                resetLoopVisuals()
                footerScrollRef.current = 0
                scrollStateRef.current = { phase1: 0, phase2: 0, phase3: 0, sphereScale: 1 }
                servicesApproachRef.current = false
                servicesAtTopRef.current = false
                teamEnteredRef.current = false
                povFullOpaqueRef.current = false
                povActiveRef.current = false
                setPovActive(false)
                syncBackdropState()

                if (hudFooterRef.current) {
                  hudFooterRef.current = false
                  setHudFooterMode(false)
                }
                heroInViewRef.current = true
                setHeroInView(true)
                loopActiveRef.current = false
                setLoopActive(false)
                footerActiveRef.current = false
                setFooterActive(false)
                syncHudSection(false, '01 • POINT OF VIEW')

                if (lenisRef.current) {
                  lenisRef.current.scrollTo(0, { immediate: true, force: true })
                } else {
                  window.scrollTo({ top: 0, behavior: 'instant' })
                }
                ScrollTrigger.refresh()

                if (wrapUnlockTimerRef.current !== null) {
                  window.clearTimeout(wrapUnlockTimerRef.current)
                }
                wrapUnlockTimerRef.current = window.setTimeout(() => {
                  loopWrapLockRef.current = false
                }, 260)
              })
            }
          },
        })
      }

      gsap.utils.toArray<HTMLElement>('.reveal').forEach((element) => {
        gsap.fromTo(element, { y: 28, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.85, ease: 'power3.out', force3D: true,
          scrollTrigger: { trigger: element, start: 'top 88%', once: true },
        })
      })
    })
    return () => {
      if (wrapUnlockTimerRef.current !== null) {
        window.clearTimeout(wrapUnlockTimerRef.current)
      }
      ScrollTrigger.removeEventListener('refreshInit', updateViewportMetrics)
      context.revert()
      implosionDelayRef.current?.kill()
      if (revealListener) window.removeEventListener('fakhri:hero-reveal', revealListener)
      if (preloaderDoneListener) window.removeEventListener('fakhri:preloader-complete', preloaderDoneListener)
    }
  }, [])

  useEffect(() => {
    if (reducedMotion) return
    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)

    const onTick = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)
    ScrollTrigger.refresh()

    return () => {
      gsap.ticker.remove(onTick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reducedMotion])

  useEffect(() => {
    if (!menuOpen) {
      lenisRef.current?.start()
      return
    }
    lenisRef.current?.stop()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
      lenisRef.current?.start()
    }
  }, [menuOpen])

  useEffect(() => {
    return () => {
      if (replayTimerRef.current !== null) {
        window.clearTimeout(replayTimerRef.current)
      }
    }
  }, [])

  const scrollToSection = useCallback((href: string) => {
    setMenuOpen(false)
    lenisRef.current?.start()
    if (href === '#point-of-view' && pinEndRef.current > 0) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(pinEndRef.current, { duration: 1.25 })
      } else {
        window.scrollTo({ top: pinEndRef.current, behavior: 'smooth' })
      }
      return
    }
    if (href === '#contact' && footerPinEndRef.current > 0) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(footerPinEndRef.current, { duration: 1.35 })
      } else {
        window.scrollTo({ top: footerPinEndRef.current, behavior: 'smooth' })
      }
      return
    }
    const target = document.querySelector<HTMLElement>(href)
    if (target) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { duration: 1.25 })
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }, [])

  const handleReplayTour = useCallback(() => {
    stopTour()
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current)
      replayTimerRef.current = null
    }

    setReplayBurstId((prev) => prev + 1)

    if (hudFooterRef.current) {
      hudFooterRef.current = false
      setHudFooterMode(false)
    }
    if (hudLightRef.current) {
      hudLightRef.current = false
      setHudLight(false)
    }
    if (hudLabelRef.current !== '01 • POINT OF VIEW') {
      hudLabelRef.current = '01 • POINT OF VIEW'
      setHudSectionLabel('01 • POINT OF VIEW')
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.05 })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    replayTimerRef.current = window.setTimeout(() => {
      ScrollTrigger.update()
      setHeroReplayToken((prev) => prev + 1)
    }, 760)
  }, [stopTour])

  const scrollToServiceRow = useCallback((index: number) => {
    const row = document.querySelector<HTMLElement>(`.service[data-service-index="${index}"]`)
    if (!row) return
    const targetY = Math.max(0, row.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.36)
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.05 })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }, [])

  return (
    <main>
      <header className={`header ${hudLight ? 'is-light-hud' : ''}`}>
        <ApekonLogo />
        <button className="menu-button" data-cursor="magnetic" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="main-navigation" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>
          <span>{menuOpen ? 'Close' : 'Menu'}</span>{menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </header>

      <nav className={`hud-navigation ${hudLight ? 'is-light-hud' : ''}`} aria-label="Section navigation">
        {[
          ['ABOUT', '#point-of-view'],
          ['SERVICES', '#services'],
          ['PRODUCTS', '#work'],
          ['EXPERIENCE', '#industries'],
          ['CONTACT', '#contact'],
        ].map(([label, href]) => (
          <a
            href={href}
            key={label}
            data-cursor="magnetic"
            onClick={(e) => {
              e.preventDefault()
              scrollToSection(href)
            }}
          >
            <ScrambleText text={label} />
          </a>
        ))}
      </nav>

      <div
        className={`hud-section-label ${hudLight ? 'is-light-hud' : ''} ${hudFooterMode ? 'is-footer-hidden' : ''}`}
        aria-live="polite"
      >
        {hudSectionLabel}
      </div>

      <div className={`hero-status ${hudLight ? 'is-light-hud' : ''} ${hudFooterMode ? 'is-footer-offset' : ''}`}>
        <span>INDIA • WORLDWIDE</span>
        <button
          type="button"
          data-cursor="magnetic"
          data-cursor-shape="circle"
          data-cursor-label={soundOn ? 'PAUSE MUSIC' : 'PLAY MUSIC'}
          className={soundOn ? 'sound-toggle is-on' : 'sound-toggle'}
          onClick={toggleSound}
          aria-label={soundOn ? 'Mute ambient audio' : 'Play ambient audio'}
          aria-pressed={soundOn}
        >
          <i /><i /><i /><i />
        </button>
      </div>

      <SphereCursor sphereScreenRef={sphereScreenRef} heroReady={heroRevealed} soundOn={soundOn} lightSurface={hudLight} />

      <nav id="main-navigation" className={`menu-panel ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen} aria-label="Main navigation">
        <div>{navigation.map((item) => (
          <a
            href={item.href}
            key={item.label}
            onClick={(e) => {
              e.preventDefault()
              scrollToSection(item.href)
            }}
          >
            <small>{item.number}</small><span>{item.label}</span>
          </a>
        ))}</div>
      </nav>

      <div className="webgl-host">
        {!reducedMotion && (
          <Suspense fallback={null}>
            <SharedWebGLCanvas
              heroInView={heroInView}
              loopActive={loopActive}
              darkBackdropVisible={darkBackdropVisible}
              footerInView={footerActive}
              tourActive={tourActive}
              implosionActive={implosionActive}
              immediateSphere={Boolean(reducedMotion)}
              replayToken={heroReplayToken}
              scrollStateRef={scrollStateRef}
              footerScrollRef={footerScrollRef}
              loopScrollRef={loopScrollRef}
              reduceMotion={Boolean(reducedMotion)}
              onScreenStateChange={handleScreenStateChange}
              audioEnergyRef={audioEnergyRef}
              soundOn={soundOn}
              onTogglePlay={toggleSound}
            />
          </Suspense>
        )}
      </div>

      <div className="pin-host">
        <section className="hero-stage" id="top" ref={stageRef}>
        <div className="hero-dark-layer">
          <div className="orb-wrap" aria-label="Interactive 3D morphing obsidian sphere">
            {reducedMotion && <div className="hero-orb-static" />}
          </div>

          <div className="hero-copy" ref={heroCopyRef}>
            <h1>
              <span className="hero-line-mask"><span className="hero-line">We turn ambitious ideas</span></span>
              <span className="hero-line-mask"><span className="hero-line">into scalable digital</span></span>
              <span className="hero-line-mask"><span className="hero-line">products through</span></span>
              <span className="hero-line-mask"><span className="hero-line">strategy, engineering</span></span>
              <span className="hero-line-mask"><span className="hero-line">and research.</span></span>
            </h1>
            <span className="hero-badge" aria-hidden="true">
              <svg viewBox="0 0 788.53 741.67" fill="currentColor" aria-hidden="true">
                <path d="M432.27,.01c100.04-.75,156.9,37.47,187.27,112.2,11.15,27.42,19.53,55.75,25.97,84.44,16.97,75.53,49.85,143.49,93.14,207.17,23.08,33.94,41.76,70.5,48,111.65,5.61,37.01-.11,71.18-34.31,93.9-26.89,17.86-55.9,17.31-84.81,6.08-40.02-15.55-68.59-45.25-93.2-79.12-40.08-55.16-66.38-117.35-91.36-180.2-9.53-23.98-18.82-48.11-29.38-71.64-34.26-76.31-97.65-97.7-170.41-55.74-50.34,29.03-86.31,71.97-106.41,126.75-15.77,42.98-.46,71.31,43.49,84.49,29.5,8.85,60.04,9.11,90.42,10.58,22.24,1.08,44.59,1.21,66.69,3.59,39.38,4.23,72.85,21.31,100.15,50.15,52.61,55.58,79.47,122.59,87.36,197.86,.99,9.41,1.15,19.1-2.64,28.22-5.41,13.02-15.95,15.12-25.25,4.58-8.84-10.03-13.28-22.62-18.27-34.75-6.56-15.93-13.21-31.78-21.71-46.82-32.61-57.71-97.83-82.17-160.38-60.34-24.22,8.45-46.19,21.02-67.22,35.39-21.36,14.6-42.41,29.69-65.4,41.67-33.68,17.55-69.34,23.88-106.93,16.95C40.89,676.68,2.38,630.9,.15,573.02c-1.78-46.21,12.06-87.65,37-125.84,29.72-45.49,67.09-84.68,104.01-124.12,51.34-54.83,94-115.22,123.24-184.72,7.21-17.15,16.44-33.28,26.02-49.27C326.98,28.11,381.88,.8,432.27,.01Z" />
              </svg>
            </span>
          </div>

          <div className="hero-statement" ref={heroStatementRef} aria-live="polite">
            <p>From AI that writes like you to interfaces controlled by your thoughts.</p>
          </div>

          <div className="take-tour-wrap" ref={takeTourWrapRef}>
            <button
              className={`take-tour ${tourActive ? 'is-active' : ''}`}
              type="button"
              data-cursor="magnetic"
              onClick={startTour}
              aria-label={tourActive ? 'Stop guided tour' : 'Take the tour'}
            >
              <span className="take-tour__icon">►</span>
              <ScrambleText text="TAKE THE TOUR" />
            </button>
          </div>
        </div>

        <div
          id="point-of-view"
          ref={povLayerRef}
          className={`pov-light-layer ${povActive ? 'is-revealed' : ''}`}
          aria-label="01 Point of View"
        >
          <LightSilkCanvas active={povSilkActive} />
          <div className="pov-inner">
            <div className="pov-copy" ref={povCopyRef}>
              <h2>We see the business behind the technology.</h2>
              <p className="pov-desc">
                {brand.description} We connect strategy, creativity and engineering to architect systems rooted in durable demand and measurable human outcomes.
              </p>
            </div>
          </div>
        </div>

        <Phase3ShockwaveCanvas ref={shockwaveRef} />
        </section>
      </div>

      <section className="section offer" id="services">

        <div className="offer-container">
          <div className="section-meta reveal"><span>02</span><span>What we offer</span></div>
          <div className="offer-intro reveal">
            <h2>
              <span>The thinking.</span>
              <span>The build.</span>
              <span>The way forward.</span>
            </h2>
            <p>Bring us the challenge: a brand to define, an AI architecture to harden, or an interface ready to pioneer.</p>
          </div>

          <div className="offer-split">
            <aside className="offer-odometer-col" aria-label="Active capability index">
              <span className="odometer-label">Capabilities</span>
              <div className="odometer-display">
                <div className="odometer-window" aria-live="polite">
                  <div
                    className="odometer-track"
                    style={{ transform: `translate3d(0, ${-activeServiceIdx}em, 0)` }}
                  >
                    {services.map((service) => (
                      <span className="odometer-digit" key={service.number}>
                        {service.number}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="odometer-total">/{String(services.length).padStart(2, '0')}</span>
              </div>

              <div className="odometer-progress" role="tablist" aria-label="Service quick jump">
                {services.map((service, idx) => (
                  <button
                    key={service.number}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeServiceIdx}
                    aria-label={`Jump to ${service.number} ${service.title}`}
                    className={`odometer-seg ${idx === activeServiceIdx ? 'is-active' : idx < activeServiceIdx ? 'is-passed' : ''}`}
                    onClick={() => scrollToServiceRow(idx)}
                  />
                ))}
              </div>
            </aside>

            <div className="services">
              {services.map((service, idx) => (
                <article
                  className={`service ${idx === activeServiceIdx ? 'is-active' : ''}`}
                  data-service-index={idx}
                  key={service.number}
                >
                  <span className="service__num">{service.number}</span>
                  <div>
                    <h3>{service.title}</h3>
                    <p>{service.text}</p>
                  </div>
                  <ul className="service__tags">
                    {service.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section work" id="work">
        <div className="work-header">
          <div className="section-meta reveal"><span>03</span><span>Products &amp; Research</span></div>
          <h2 className="reveal">Ideas, put to work.</h2>
        </div>

        <ProductsShowcase
          settledCards={settledCards}
          inView={workActive}
          reduceMotion={Boolean(reducedMotion)}
        />
      </section>

      <div className="pin-host">
        <IndustriesSection
          activeIdx={activeIndustryIdx}
          ctaRevealed={industryCtaRevealed}
          onContactClick={() => scrollToSection('#contact')}
          reduceMotion={Boolean(reducedMotion)}
        />
      </div>

      <FounderSection
        firstName="Andreas"
        lastName="Zorpidis"
        entered={founderEntered}
        reduceMotion={Boolean(reducedMotion)}
        onNavigate={scrollToSection}
      />

      <div className="pin-host">
        <FooterSection
          emailWipeRef={emailWipeRef}
          emailBoxRef={emailBoxRef}
          footerCenterRef={footerCenterRef}
          footerBottomRef={footerBottomRef}
          reduceMotion={Boolean(reducedMotion)}
          onReplayTour={handleReplayTour}
        />
      </div>

      {!reducedMotion && (
        <section className="footer-loop-buffer" id="loop-reset" ref={loopBufferRef} aria-hidden="true" />
      )}

      {!reducedMotion && (
        <div className="footer-loop-stage" ref={loopStageRef} aria-hidden="true">
          <div className="hero-copy loop-hero-copy" ref={loopHeroCopyRef}>
            <h1>
              <span className="hero-line-mask"><span className="hero-line">We turn ambitious ideas</span></span>
              <span className="hero-line-mask"><span className="hero-line">into scalable digital</span></span>
              <span className="hero-line-mask"><span className="hero-line">products through</span></span>
              <span className="hero-line-mask"><span className="hero-line">strategy, engineering</span></span>
              <span className="hero-line-mask"><span className="hero-line">and research.</span></span>
            </h1>
            <span className="hero-badge" aria-hidden="true">
              <svg viewBox="0 0 788.53 741.67" fill="currentColor" aria-hidden="true">
                <path d="M432.27,.01c100.04-.75,156.9,37.47,187.27,112.2,11.15,27.42,19.53,55.75,25.97,84.44,16.97,75.53,49.85,143.49,93.14,207.17,23.08,33.94,41.76,70.5,48,111.65,5.61,37.01-.11,71.18-34.31,93.9-26.89,17.86-55.9,17.31-84.81,6.08-40.02-15.55-68.59-45.25-93.2-79.12-40.08-55.16-66.38-117.35-91.36-180.2-9.53-23.98-18.82-48.11-29.38-71.64-34.26-76.31-97.65-97.7-170.41-55.74-50.34,29.03-86.31,71.97-106.41,126.75-15.77,42.98-.46,71.31,43.49,84.49,29.5,8.85,60.04,9.11,90.42,10.58,22.24,1.08,44.59,1.21,66.69,3.59,39.38,4.23,72.85,21.31,100.15,50.15,52.61,55.58,79.47,122.59,87.36,197.86,.99,9.41,1.15,19.1-2.64,28.22-5.41,13.02-15.95,15.12-25.25,4.58-8.84-10.03-13.28-22.62-18.27-34.75-6.56-15.93-13.21-31.78-21.71-46.82-32.61-57.71-97.83-82.17-160.38-60.34-24.22,8.45-46.19,21.02-67.22,35.39-21.36,14.6-42.41,29.69-65.4,41.67-33.68,17.55-69.34,23.88-106.93,16.95C40.89,676.68,2.38,630.9,.15,573.02c-1.78-46.21,12.06-87.65,37-125.84,29.72-45.49,67.09-84.68,104.01-124.12,51.34-54.83,94-115.22,123.24-184.72,7.21-17.15,16.44-33.28,26.02-49.27C326.98,28.11,381.88,.8,432.27,.01Z" />
              </svg>
            </span>
          </div>

          <div className="take-tour-wrap loop-take-tour" ref={loopTourWrapRef}>
            <span className="take-tour">
              <span className="take-tour__icon">►</span>
              <span>TAKE THE TOUR</span>
            </span>
          </div>
        </div>
      )}

      <ReplayBurstOverlay burstId={replayBurstId} />

      {tourActive && (
        <div className="tour-hud" role="status" aria-live="polite">
          <span className="tour-hud__pulse" aria-hidden="true" />
          <span className="tour-hud__stage">{tourStage || 'GUIDED TOUR'}</span>
          <span className="tour-hud__track" aria-hidden="true">
            <span className="tour-hud__fill" ref={tourProgressRef} />
          </span>
          <button
            type="button"
            className="tour-hud__stop"
            data-cursor="magnetic"
            onClick={stopTour}
            aria-label="Stop guided tour"
          >
            STOP TOUR
          </button>
        </div>
      )}
    </main>
  )
}

export default App
