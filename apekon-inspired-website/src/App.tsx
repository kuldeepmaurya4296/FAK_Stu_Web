import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from 'framer-motion'
import { Accessibility, ArrowDown, ArrowRight, ArrowUp, Check, ChevronUp, ExternalLink, Menu, X } from 'lucide-react'
import { brand } from './config/brand'
import { navigation } from './config/navigation'
import { services } from './data/services'
import { INDUSTRY_COLUMNS, SHOWCASE_PRODUCTS, type ProductCardData } from './data/showcase'
import { AmazonGoldBadge } from './components/AmazonGoldBadge'
import AmazonSpnSection from './components/AmazonSpnSection'
import CaseStudyDrawer from './components/CaseStudyDrawer'
import ContactDrawer from './components/ContactDrawer'
import ProductsShowcase from './components/ProductsShowcase'
import IndustriesSection from './components/IndustriesSection'
import FounderSection from './components/FounderSection'
import FooterSection, { type FooterEmailWipeHandle } from './components/FooterSection'
import { ReplayBurstOverlay } from './components/ReplayBurstOverlay'
import { ScrambleText } from './components/ScrambleText'
import SphereCursor from './components/SphereCursor'
import type { SphereScreenState } from './components/hero/HalftoneSilhouette'
import { StaticHalftoneSilhouette } from './components/hero/StaticHalftoneSilhouette'
import {
  LightSilkCanvas,
  Phase3ShockwaveCanvas,
  type Phase3ShockwaveHandle,
} from './components/hero/Phase3Shockwave'
import './App.css'

const SharedWebGLCanvas = lazy(() => import('./components/SharedWebGLCanvas'))

const A11Y_STORAGE_KEY = 'fakhri-a11y-prefs'

const CHAPTER_ITEMS = [
  { label: '00 • THE OPENING', href: '#top' },
  { label: '01 • POINT OF VIEW', href: '#point-of-view' },
  { label: '02 • WHAT WE OFFER', href: '#services' },
  { label: '03 • ECOSYSTEM DIRECTORY', href: '#work' },
  { label: '04 • STANDING & BRANCHES', href: '#industries' },
  { label: '04B • AMAZON SPN GOLD', href: '#amazon-spn' },
  { label: '05 • LEADERSHIP', href: '#team' },
  { label: '06 • CONTACT', href: '#contact' },
] as const

function loadA11yPrefs(): { reducedMotion: boolean; highContrast: boolean } {
  try {
    const raw = window.localStorage.getItem(A11Y_STORAGE_KEY)
    if (!raw) return { reducedMotion: false, highContrast: false }
    const parsed = JSON.parse(raw) as Partial<{ reducedMotion: boolean; highContrast: boolean }>
    return {
      reducedMotion: Boolean(parsed.reducedMotion),
      highContrast: Boolean(parsed.highContrast),
    }
  } catch {
    return { reducedMotion: false, highContrast: false }
  }
}

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

function FakhriLogo() {
  const [text, setText] = useState('Fakhri')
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
      const glyphs = 'FAKHRI2.0#%01'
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
    scrambleTo('FAKHRI®')
  }

  const handleLeave = () => {
    setHovered(false)
    scrambleTo('Fakhri')
  }

  return (
    <a
      className={`wordmark scramble-wordmark ${hovered ? 'is-hovered' : ''}`}
      href="#top"
      aria-label="Fakhri IT Services home"
      data-cursor="magnetic"
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
    >
      <span className="wordmark__main">{reducedMotion ? (hovered ? 'FAKHRI®' : 'Fakhri') : text}</span>
      <span className="wordmark__say" aria-hidden={!hovered}>
        ONE ORGANIZATION • EST. 2016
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
  const [settledCards, setSettledCards] = useState<boolean[]>(() => SHOWCASE_PRODUCTS.map(() => false))
  const [activeServiceIdx, setActiveServiceIdx] = useState(0)
  const [activeIndustryIdx, setActiveIndustryIdx] = useState(0)
  const [industryCtaRevealed, setIndustryCtaRevealed] = useState(false)
  const [founderEntered, setFounderEntered] = useState(false)
  const [footerActive, setFooterActive] = useState(false)
  const [loopActive, setLoopActive] = useState(false)
  const [hudFooterMode, setHudFooterMode] = useState(false)
  const [heroReplayToken, setHeroReplayToken] = useState(0)
  const [replayBurstId, setReplayBurstId] = useState(0)
  const [hudSectionLabel, setHudSectionLabel] = useState('00 • THE OPENING')
  const [activeProduct, setActiveProduct] = useState<ProductCardData | null>(null)
  const [contactOpen, setContactOpen] = useState(false)
  const [contactService, setContactService] = useState<string | null>(null)
  const [chapterMenuOpen, setChapterMenuOpen] = useState(false)
  const [a11yOpen, setA11yOpen] = useState(false)
  const [a11yReducedMotion, setA11yReducedMotion] = useState<boolean>(() => loadA11yPrefs().reducedMotion)
  const [a11yHighContrast, setA11yHighContrast] = useState<boolean>(() => loadA11yPrefs().highContrast)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const soundOnRef = useRef(false)
  const chapterWrapRef = useRef<HTMLDivElement>(null)
  const a11yWrapRef = useRef<HTMLDivElement>(null)
  const lastFocusRef = useRef<HTMLElement | null>(null)
  const toastTimerRef = useRef<number | null>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const scrollStateRef = useRef({ phase1: 0, phase2: 0, phase3: 0, sphereScale: 1, expand: 0 })
  const stageRef = useRef<HTMLElement>(null)
  const heroCopyRef = useRef<HTMLDivElement>(null)
  const heroStatementRef = useRef<HTMLDivElement>(null)
  const takeTourWrapRef = useRef<HTMLDivElement>(null)
  const povLayerRef = useRef<HTMLDivElement>(null)
  const povCopyRef = useRef<HTMLDivElement>(null)
  const shockwaveRef = useRef<Phase3ShockwaveHandle>(null)
  const pinEndRef = useRef(0)
  const povHoldRef = useRef(0)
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
  const hudLabelRef = useRef('00 • THE OPENING')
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
  const systemReducedMotion = useReducedMotion()
  const reducedMotion = Boolean(systemReducedMotion || a11yReducedMotion)

  useEffect(() => {
    document.documentElement.classList.toggle('a11y-reduced-motion', a11yReducedMotion)
    document.documentElement.classList.toggle('a11y-high-contrast', a11yHighContrast)
    try {
      window.localStorage.setItem(
        A11Y_STORAGE_KEY,
        JSON.stringify({ reducedMotion: a11yReducedMotion, highContrast: a11yHighContrast }),
      )
    } catch {
      // ignore storage failure
    }
  }, [a11yHighContrast, a11yReducedMotion])

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null)
      toastTimerRef.current = null
    }, 2400)
  }, [])

  const copyDirectEmail = useCallback(() => {
    const email = brand.email
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(
        () => showToast(`${email} copied to clipboard`),
        () => showToast(`Direct email: ${email}`),
      )
    } else {
      showToast(`Direct email: ${email}`)
    }
  }, [showToast])

  const openCaseStudyDrawer = useCallback((product: ProductCardData, triggerEl: HTMLElement | null) => {
    lastFocusRef.current = triggerEl
    setContactOpen(false)
    setActiveProduct(product)
  }, [])

  const closeCaseStudyDrawer = useCallback(() => {
    setActiveProduct(null)
    window.requestAnimationFrame(() => {
      lastFocusRef.current?.focus()
    })
  }, [])

  const openContactDrawer = useCallback((serviceLabel?: string | null, triggerEl?: HTMLElement | null) => {
    if (triggerEl) lastFocusRef.current = triggerEl
    setActiveProduct(null)
    setContactService(serviceLabel ?? null)
    setContactOpen(true)
  }, [])

  const closeContactDrawer = useCallback(() => {
    setContactOpen(false)
    window.requestAnimationFrame(() => {
      lastFocusRef.current?.focus()
    })
  }, [])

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
      const yPovFallback =
        povHoldRef.current > 0
          ? Math.min(maxScroll, povHoldRef.current)
          : pinEndRef.current > 0
            ? Math.min(maxScroll, pinEndRef.current)
            : queryTop('#point-of-view', maxScroll)
      const stops: Array<{ label: string; y: number }> = [
        { label: '00 / THE OPENING', y: 0 },
        { label: '01 / POINT OF VIEW', y: yPovFallback },
        { label: '02 / WHAT WE OFFER', y: queryTop('#services', maxScroll) },
        { label: '03 / ECOSYSTEM DIRECTORY', y: queryTop('#work', maxScroll) },
        { label: '04 / STANDING & BRANCHES', y: queryTop('#industries', maxScroll) },
        { label: '04B / AMAZON SPN GOLD', y: queryTop('#amazon-spn', maxScroll) },
        { label: '05 / LEADERSHIP', y: queryTop('#team', maxScroll) },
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
    const yPov =
      povHoldRef.current > 0
        ? Math.min(maxScroll, povHoldRef.current)
        : pinEndRef.current > 0
          ? Math.min(maxScroll, pinEndRef.current)
          : Math.min(maxScroll, 2500)
    const yPhase1 = yPov * 0.30
    const yPhase2 = yPov * 0.58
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
    const ySpn = queryTop('#amazon-spn', maxScroll)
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

    // Hold on the Hero while HeroCanvas performs the 3D halftone silhouette close-up zoom & orbit, then scrub Phases 1 -> 2 -> 3
    tl.to({}, { duration: 2.35 })
      .call(() => setTourStage('01 / LIQUID STATEMENT'))
      .to(scrollProxy, { y: yPhase1, duration: 1.55, ease: 'power1.inOut' })
      .to({}, { duration: 0.75 })
      .call(() => setTourStage('01 / HALFTONE CORE'))
      .to(scrollProxy, { y: yPhase2, duration: 1.35, ease: 'power1.inOut' })
      .call(() => setTourStage('01 / POINT OF VIEW'))
      .to(scrollProxy, { y: yPov, duration: 1.55, ease: 'power1.out' })
      .to({}, { duration: 1.55 })
      .call(() => setTourStage('02 / WHAT WE OFFER'))
      .to(scrollProxy, { y: yServicesTop, duration: 1.75, ease: 'power2.inOut' })
      .to(scrollProxy, { y: yServicesEnd, duration: 4.8, ease: 'none' })
      .to({}, { duration: 0.85 })
      .call(() => setTourStage('03 / ECOSYSTEM DIRECTORY'))
      .to(scrollProxy, { y: yWorkTop, duration: 1.5, ease: 'power2.inOut' })
      .to(scrollProxy, { y: yWorkEnd, duration: 4.1, ease: 'none' })
      .to({}, { duration: 1.0 })
      .call(() => setTourStage('04 / STANDING & BRANCHES'))
      .to(scrollProxy, { y: yIndustriesTop, duration: 1.5, ease: 'power2.inOut' })
      .to(scrollProxy, { y: yIndustriesEnd, duration: 5.2, ease: 'none' })
      .to({}, { duration: 1.05 })
      .call(() => setTourStage('04B / AMAZON SPN GOLD'))
      .to(scrollProxy, { y: ySpn, duration: 1.45, ease: 'power2.inOut' })
      .to({}, { duration: 1.35 })
      .call(() => setTourStage('05 / LEADERSHIP'))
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
    document.title = 'Fakhri Business Ecosystem | Verticals, Software Products & Platforms'
    document.querySelector('meta[name="description"]')?.setAttribute('content', `${brand.tagline} ${brand.description}`)
    let revealListener: (() => void) | undefined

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
      const nextDark = !povFullOpaqueRef.current || loopActiveRef.current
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
      const reduceMotion = reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduceMotion) {
        gsap.set('.header, .hud-navigation a, .orb-wrap, .hero-line, .hero-subtitle, .hero-cta-row, .hero-badge, .hero-spn-link, .take-tour, .hero-status, .hud-section-label, .reveal, .service, .industry-slide-col, .industry-cta-inner, .industries-track, .founder-portrait-frame, .founder-nameplate__first, .founder-nameplate__last, .founder-hero-stage', {
          clearProps: 'all', opacity: 1, x: 0, y: 0, yPercent: 0, scale: 1, rotation: 0, rotationX: 0,
        })
        gsap.set('.founder-bio-word', { clearProps: 'all', color: '#141414', opacity: 1 })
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
        setWorkActive(true)
        setIndustryCtaRevealed(true)
        setFounderEntered(true)
        setFooterActive(true)
        setSettledCards(SHOWCASE_PRODUCTS.map(() => true))
        return
      }
      gsap.set('.header', { y: -24, opacity: 0, force3D: true })
      gsap.set('.hud-navigation a', { y: -8, opacity: 0, force3D: true })
      gsap.set('.hero-line', { yPercent: 112, opacity: 0, force3D: true })
      gsap.set('.orb-wrap', { clearProps: 'transform,opacity', opacity: 1, scale: 1, rotate: 0 })
      gsap.set('.hero-subtitle, .hero-cta-row', { y: 18, opacity: 0, force3D: true })
      gsap.set('.hero-badge, .hero-spn-link', { scale: 0.75, opacity: 0, force3D: true })
      gsap.set('.take-tour', { y: 18, opacity: 0, force3D: true })
      gsap.set('.hero-status', { y: 18, opacity: 0, force3D: true })
      gsap.set('.hud-section-label', { y: 18, opacity: 0, force3D: true })

      const scheduleImplosion = (delaySec = 0.08) => {
        implosionDelayRef.current?.kill()
        implosionDelayRef.current = gsap.delayedCall(delaySec, () => setImplosionActive(true))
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
              duration: 1.05,
              ease: 'power3.inOut',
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
          .to('.hud-navigation a', { y: 0, opacity: 1, duration: 0.42, stagger: 0.05, ease: 'power2.out' }, 0.22)
          .to('.hero-line', { yPercent: 0, opacity: 1, rotationX: 0, duration: 0.62, stagger: 0.075, ease: 'power4.out' }, 0.28)
          .to('.hero-subtitle', { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, 0.56)
          .to('.hero-cta-row', { y: 0, opacity: 1, duration: 0.48, ease: 'power2.out' }, 0.64)
          .to('.hero-badge, .hero-spn-link', { scale: 1, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'back.out(1.6)' }, 0.74)
          .to('.take-tour', { y: 0, opacity: 1, duration: 0.52, ease: 'power2.out' }, 0.66)
          .to('.hero-status, .hud-section-label', { y: 0, opacity: 1, duration: 0.52 }, 0.68)

        scheduleImplosion(0.28)
      }

      const alreadyLoaded = !document.querySelector('.preloader')
      if (alreadyLoaded) {
        playHeroSequence()
        scheduleImplosion(0.08)
      } else {
        revealListener = playHeroSequence
        window.addEventListener('fakhri:hero-reveal', revealListener, { once: true })
      }

      // Pinned 3-phase ScrollTrigger sequence (scrub: 1): Dark Hero -> Sphere Expansion -> Isometric Triangle Wipe -> #F4F4F4 01 POINT OF VIEW
      if (stageRef.current) {
        const applyPinnedProgress = (p: number) => {
          const p1 = gsap.utils.clamp(0, 1, p / 0.27)
          const p2 = gsap.utils.clamp(0, 1, (p - 0.27) / 0.23)
          const p3 = gsap.utils.clamp(0, 1, (p - 0.5) / 0.24)

          const s1 = p1 * p1 * (3 - 2 * p1)
          const s2 = Math.pow(p2, 1.8)
          const sphereScale = 1 + s1 * 0.32 + s2 * 5.25
          const expand = gsap.utils.clamp(0, 1, p / 0.72)

          scrollStateRef.current.phase1 = p1
          scrollStateRef.current.phase2 = p2
          scrollStateRef.current.phase3 = p3
          scrollStateRef.current.sphereScale = sphereScale
          scrollStateRef.current.expand = expand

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
            const fadeIn = gsap.utils.clamp(0, 1, (p1 - 0.62) / 0.34)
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
            syncHudSection(p3 >= 0.42, p3 >= 0.42 ? '01 • POINT OF VIEW' : '00 • THE OPENING')
          }
        }

        ScrollTrigger.create({
          trigger: stageRef.current,
          start: 'top top',
          end: '+=3100',
          pin: true,
          scrub: 0.15,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            pinEndRef.current = self.end
            povHoldRef.current = self.start + (self.end - self.start) * 0.84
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
            povHoldRef.current = self.start + (self.end - self.start) * 0.84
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
        const offerSplit = servicesSection.querySelector<HTMLElement>('.offer-split')
        const offerOdometer = servicesSection.querySelector<HTMLElement>('.offer-odometer-col')
        if (offerSplit && offerOdometer && window.matchMedia('(min-width: 901px)').matches) {
          ScrollTrigger.create({
            trigger: offerSplit,
            start: 'top 52%',
            end: 'bottom 52%',
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const splitRect = offerSplit.getBoundingClientRect()
              if (splitRect.top <= 20 && splitRect.bottom > window.innerHeight * 0.52) {
                const rect = offerOdometer.getBoundingClientRect()
                offerOdometer.style.position = 'fixed'
                offerOdometer.style.left = `${rect.left}px`
                offerOdometer.style.top = `${Math.round(window.innerHeight * 0.5 - rect.height * 0.5)}px`
                offerOdometer.style.width = `${rect.width}px`
                offerOdometer.style.zIndex = '20'
              } else if (self.direction < 0 && splitRect.top > 20) {
                offerOdometer.style.removeProperty('position')
                offerOdometer.style.removeProperty('left')
                offerOdometer.style.removeProperty('top')
                offerOdometer.style.removeProperty('width')
                offerOdometer.style.removeProperty('z-index')
              }
            },
            onEnter: () => {
              const splitRect = offerSplit.getBoundingClientRect()
              if (splitRect.top <= 20) {
                const rect = offerOdometer.getBoundingClientRect()
                offerOdometer.style.position = 'fixed'
                offerOdometer.style.left = `${rect.left}px`
                offerOdometer.style.top = `${Math.round(window.innerHeight * 0.5 - rect.height * 0.5)}px`
                offerOdometer.style.width = `${rect.width}px`
                offerOdometer.style.zIndex = '20'
              }
            },
            onEnterBack: () => {
              const splitRect = offerSplit.getBoundingClientRect()
              if (splitRect.top <= 20) {
                const rect = offerOdometer.getBoundingClientRect()
                offerOdometer.style.position = 'fixed'
                offerOdometer.style.left = `${rect.left}px`
                offerOdometer.style.top = `${Math.round(window.innerHeight * 0.5 - rect.height * 0.5)}px`
                offerOdometer.style.width = `${rect.width}px`
                offerOdometer.style.zIndex = '20'
              }
            },
            onLeave: () => {
              offerOdometer.style.removeProperty('position')
              offerOdometer.style.removeProperty('left')
              offerOdometer.style.removeProperty('top')
              offerOdometer.style.removeProperty('width')
              offerOdometer.style.removeProperty('z-index')
            },
            onLeaveBack: () => {
              offerOdometer.style.removeProperty('position')
              offerOdometer.style.removeProperty('left')
              offerOdometer.style.removeProperty('top')
              offerOdometer.style.removeProperty('width')
              offerOdometer.style.removeProperty('z-index')
            },
          })
        }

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
          onEnter: () => syncHudSection(true, '02 • WHAT WE OFFER'),
          onEnterBack: () => syncHudSection(true, '02 • WHAT WE OFFER'),
          onLeaveBack: () => syncHudSection(true, '01 • POINT OF VIEW'),
        })
      }

      const setServiceActive = (idx: number) => {
        if (activeServiceRef.current !== idx) {
          activeServiceRef.current = idx
          const odometer = document.querySelector<HTMLElement>('.odometer-track')
          if (odometer) {
            odometer.style.transition =
              'transform 0.85s cubic-bezier(0.16, 1, 0.3, 1)'
          }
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
          start: 'top 115%',
          end: 'bottom -15%',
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
          onEnter: () => syncHudSection(true, '03 • ECOSYSTEM DIRECTORY'),
          onEnterBack: () => syncHudSection(true, '03 • ECOSYSTEM DIRECTORY'),
        })
      }

      const stackingDeck = document.querySelector<HTMLElement>('.stacking-deck')
      if (stackingDeck) {
        ScrollTrigger.create({
          trigger: stackingDeck,
          start: 'top 22%',
          end: 'bottom 36%',
          onEnter: () => syncHudSection(true, '03 • ECOSYSTEM DIRECTORY'),
          onEnterBack: () => syncHudSection(true, '03 • ECOSYSTEM DIRECTORY'),
          onLeave: () => syncHudSection(true, '04 • STANDING & BRANCHES'),
          onLeaveBack: () => syncHudSection(true, '03 • ECOSYSTEM DIRECTORY'),
        })
      }

      const slots = gsap.utils.toArray<HTMLElement>('.product-stack-slot')
      slots.forEach((slot, idx) => {
        ScrollTrigger.create({
          trigger: slot,
          start: 'top 80%',
          once: true,
          onEnter: () => {
            setSettledCards((prev) => (prev[idx] ? prev : prev.map((v, i) => (i === idx ? true : v))))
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
                scrub: 0.15,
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
                scrub: 0.15,
              },
            },
          )
        }
      })

      const industriesEl = document.querySelector<HTMLElement>('#industries')
      const industriesViewport = industriesEl?.querySelector<HTMLElement>('.industries-viewport')
      const industriesTrack = industriesEl?.querySelector<HTMLElement>('.industries-track')
      const mm = gsap.matchMedia()
      if (industriesEl && industriesViewport && industriesTrack) {
        const stepCount = INDUSTRY_COLUMNS.length
        mm.add('(min-width: 901px)', () => {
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
                end: () =>
                  `+=${Math.max(1400, Math.round((industriesTrack.scrollWidth - industriesViewport.clientWidth) * 1.05))}`,
                pin: true,
                scrub: 0.15,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                onRefresh: (self) => {
                  industriesPinEndRef.current = self.end
                },
                onUpdate: (self) => {
                  industriesPinEndRef.current = self.end
                  const p = self.progress
                  const barFill = 1 / stepCount + p * (1 - 1 / stepCount)
                  industriesEl.style.setProperty('--ind-progress', barFill.toFixed(4))

                  const nextIdx = Math.min(stepCount - 1, Math.max(0, Math.round(p * (stepCount - 1))))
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
        })

        mm.add('(max-width: 900px)', () => {
          industriesPinEndRef.current = 0
          gsap.set(industriesTrack, { clearProps: 'transform' })
          gsap.utils.toArray<HTMLElement>('.industry-slide-col', industriesEl).forEach((slide, idx) => {
            ScrollTrigger.create({
              trigger: slide,
              start: 'top 62%',
              end: 'bottom 38%',
              onEnter: () => {
                if (activeIndustryRef.current !== idx) {
                  activeIndustryRef.current = idx
                  setActiveIndustryIdx(idx)
                }
                industriesEl.style.setProperty('--ind-progress', ((idx + 1) / stepCount).toFixed(4))
              },
              onEnterBack: () => {
                if (activeIndustryRef.current !== idx) {
                  activeIndustryRef.current = idx
                  setActiveIndustryIdx(idx)
                }
                industriesEl.style.setProperty('--ind-progress', ((idx + 1) / stepCount).toFixed(4))
              },
            })
          })
          const ctaPanel = industriesEl.querySelector<HTMLElement>('.industry-cta-panel')
          if (ctaPanel) {
            ScrollTrigger.create({
              trigger: ctaPanel,
              start: 'top 82%',
              onEnter: () => {
                if (!industryCtaRef.current) {
                  industryCtaRef.current = true
                  setIndustryCtaRevealed(true)
                }
              },
            })
          }
        })
      }

      const spnSection = document.querySelector<HTMLElement>('#amazon-spn')
      if (spnSection) {
        ScrollTrigger.create({
          trigger: spnSection,
          start: 'top 38%',
          end: 'bottom 55%',
          onEnter: () => syncHudSection(true, '04B • AMAZON SPN GOLD'),
          onEnterBack: () => syncHudSection(true, '04B • AMAZON SPN GOLD'),
          onLeaveBack: () => syncHudSection(true, '04 • STANDING & BRANCHES'),
        })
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
          onEnter: () => syncHudSection(true, '05 • LEADERSHIP'),
          onEnterBack: () => syncHudSection(true, '05 • LEADERSHIP'),
          onLeaveBack: () => syncHudSection(true, '04B • AMAZON SPN GOLD'),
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

        // Entry (0-25%): Slide Founder first and last name cleanly in over portrait while stage enters view
        gsap.fromTo(
          '.founder-nameplate__first',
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
              scrub: 0.15,
            },
          },
        )

        gsap.fromTo(
          '.founder-nameplate__last',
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
              scrub: 0.15,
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
            scrub: 0.15,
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
            '.founder-nameplate__first',
            { x: '0vw' },
            { x: '-2vw', ease: 'none', duration: 0.76, immediateRender: false, force3D: true },
            0.24,
          )
          .fromTo(
            '.founder-nameplate__last',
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
              scrub: 0.15,
            },
          },
        )

        gsap.fromTo(
          '.founder-bio-word',
          { color: '#63636c' },
          {
            color: '#141414',
            stagger: 0.04,
            ease: 'none',
            scrollTrigger: {
              trigger: '.founder-bio-row',
              start: 'top 86%',
              end: 'top 46%',
              scrub: 0.15,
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
          scrub: 0.15,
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
          scrub: 0.15,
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
        { selector: '#industries', light: true, label: '04 • STANDING & BRANCHES' },
        { selector: '#team', light: true, label: '05 • LEADERSHIP' },
        { selector: '#contact', light: true, label: '06 • CONTACT' },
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
          scrub: 0.15,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            if (loopActiveRef.current !== self.isActive) {
              loopActiveRef.current = self.isActive
              setLoopActive(self.isActive)
              syncBackdropState()
            }
          },
          onLeaveBack: () => {
            resetLoopVisuals()
            if (!hudFooterRef.current) {
              hudFooterRef.current = true
              setHudFooterMode(true)
            }
            syncHudSection(true, '06 • CONTACT')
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

            // Transition HUD cleanly from White Footer mode back to Black+Red Hero mode
            const nextHudFooter = lp < 0.32
            if (hudFooterRef.current !== nextHudFooter) {
              hudFooterRef.current = nextHudFooter
              setHudFooterMode(nextHudFooter)
            }
            syncHudSection(lp < 0.45, lp >= 0.45 ? '01 • POINT OF VIEW' : '06 • CONTACT')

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
                scrollStateRef.current = { phase1: 0, phase2: 0, phase3: 0, sphereScale: 1, expand: 0 }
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
                syncHudSection(false, '00 • THE OPENING')

                if (lenisRef.current) {
                  lenisRef.current.scrollTo(0, { immediate: true, force: true })
                } else {
                  window.scrollTo({ top: 0, behavior: 'instant' })
                }
                ScrollTrigger.update()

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
    }
  }, [reducedMotion])

  useEffect(() => {
    if (reducedMotion) return
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.08,
      virtualScroll: (data) => {
        if (data.event instanceof WheelEvent) {
          data.deltaX = Math.max(-120, Math.min(120, data.deltaX))
          data.deltaY = Math.max(-120, Math.min(120, data.deltaY))
        }
        return true
      },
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
    const anyModalOpen = menuOpen || Boolean(activeProduct) || contactOpen
    if (!anyModalOpen) {
      lenisRef.current?.start()
      return
    }
    lenisRef.current?.stop()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeMenuOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menuOpen) setMenuOpen(false)
    }
    window.addEventListener('keydown', closeMenuOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeMenuOnEscape)
      lenisRef.current?.start()
    }
  }, [activeProduct, contactOpen, menuOpen])

  useEffect(() => {
    if (!chapterMenuOpen && !a11yOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return
      if (chapterMenuOpen && chapterWrapRef.current && !chapterWrapRef.current.contains(event.target)) {
        setChapterMenuOpen(false)
      }
      if (a11yOpen && a11yWrapRef.current && !a11yWrapRef.current.contains(event.target)) {
        setA11yOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setChapterMenuOpen(false)
        setA11yOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [a11yOpen, chapterMenuOpen])

  useEffect(() => {
    return () => {
      if (replayTimerRef.current !== null) {
        window.clearTimeout(replayTimerRef.current)
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const scrollToSection = useCallback((href: string) => {
    setMenuOpen(false)
    setChapterMenuOpen(false)
    lenisRef.current?.start()
    if (href === '#top') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.25 })
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      return
    }
    if (href === '#point-of-view') {
      const povY = povHoldRef.current > 0 ? povHoldRef.current : pinEndRef.current
      if (povY > 0) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(povY, { duration: 1.25 })
        } else {
          window.scrollTo({ top: povY, behavior: 'smooth' })
        }
        return
      }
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

  const currentChapterIdx = Math.max(
    0,
    CHAPTER_ITEMS.findIndex((item) => item.label === hudSectionLabel),
  )

  const stepChapter = useCallback(
    (delta: -1 | 1) => {
      const activeIdx = Math.max(
        0,
        CHAPTER_ITEMS.findIndex((item) => item.label === hudLabelRef.current),
      )
      const nextIdx = Math.min(CHAPTER_ITEMS.length - 1, Math.max(0, activeIdx + delta))
      const targetChapter = CHAPTER_ITEMS[nextIdx]
      if (targetChapter) {
        scrollToSection(targetChapter.href)
      }
    },
    [scrollToSection],
  )

  useEffect(() => {
    const onChapterKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return
      if (event.code === 'KeyJ') {
        event.preventDefault()
        stepChapter(1)
      } else if (event.code === 'KeyK') {
        event.preventDefault()
        stepChapter(-1)
      }
    }
    window.addEventListener('keydown', onChapterKey)
    return () => window.removeEventListener('keydown', onChapterKey)
  }, [stepChapter])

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
    if (hudLabelRef.current !== '00 • THE OPENING') {
      hudLabelRef.current = '00 • THE OPENING'
      setHudSectionLabel('00 • THE OPENING')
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
    if (lenisRef.current) {
      lenisRef.current.scrollTo(row, { offset: -window.innerHeight * 0.36, duration: 1.05 })
    } else {
      const targetY = Math.max(0, row.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.36)
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }, [])

  return (
    <main>
      <header className={`header ${hudLight ? 'is-light-hud' : ''}`}>
        <FakhriLogo />
        <button className="menu-button" data-cursor="magnetic" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="main-navigation" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>
          <span>{menuOpen ? 'Close' : 'Menu'}</span>{menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </header>

      <nav className={`hud-navigation ${hudLight ? 'is-light-hud' : ''}`} aria-label="Section navigation">
        {[
          ['ABOUT', '#point-of-view'],
          ['SERVICES', '#services'],
          ['ECOSYSTEM', '#work'],
          ['STANDING', '#industries'],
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
        ref={chapterWrapRef}
        className={`hud-section-label ${hudLight ? 'is-light-hud' : ''} ${hudFooterMode ? 'is-footer-hidden' : ''}`}
      >
        <div className="hud-chapter-dock">
          <button
            type="button"
            className="hud-step-btn"
            data-cursor="magnetic"
            aria-label="Previous section page (K)"
            title="Previous section (K)"
            disabled={currentChapterIdx <= 0}
            onClick={() => stepChapter(-1)}
          >
            <ArrowUp size={13} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="hud-chapter-btn"
            data-cursor="magnetic"
            aria-haspopup="menu"
            aria-expanded={chapterMenuOpen}
            aria-controls="hud-chapter-menu"
            aria-label={`Current section: ${hudSectionLabel}. Click to switch chapter`}
            onClick={() => setChapterMenuOpen((prev) => !prev)}
          >
            <span>{hudSectionLabel}</span>
            <ChevronUp
              size={12}
              style={{
                transform: chapterMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease',
              }}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            className="hud-step-btn"
            data-cursor="magnetic"
            aria-label="Next section page (J)"
            title="Next section (J)"
            disabled={currentChapterIdx >= CHAPTER_ITEMS.length - 1}
            onClick={() => stepChapter(1)}
          >
            <ArrowDown size={13} aria-hidden="true" />
          </button>
        </div>

        {chapterMenuOpen && (
          <div id="hud-chapter-menu" className="hud-chapter-menu" role="menu" aria-label="Jump to section">
            {CHAPTER_ITEMS.map((chapter) => {
              const isCurrent = hudSectionLabel === chapter.label
              return (
                <button
                  key={chapter.href}
                  type="button"
                  role="menuitem"
                  className={`hud-chapter-item ${isCurrent ? 'is-current' : ''}`}
                  data-cursor="magnetic"
                  onClick={() => scrollToSection(chapter.href)}
                >
                  <span>{chapter.label}</span>
                  {isCurrent && <Check size={12} aria-hidden="true" />}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div
        ref={a11yWrapRef}
        className={`hero-status ${hudLight ? 'is-light-hud' : ''} ${hudFooterMode ? 'is-footer-offset' : ''}`}
      >
        <span>{brand.location.toUpperCase()}</span>
        <div className="hero-status-controls">
          {a11yOpen && (
            <div className="a11y-popover" role="dialog" aria-label="Accessibility display options">
              <p className="a11y-popover__title">Accessibility Controls</p>
              <button
                type="button"
                role="switch"
                aria-checked={a11yReducedMotion}
                className="a11y-switch-row"
                onClick={() => setA11yReducedMotion((prev) => !prev)}
              >
                <span>Reduced Motion</span>
                <span className="a11y-switch-pill">{a11yReducedMotion ? 'On' : 'Off'}</span>
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={a11yHighContrast}
                className="a11y-switch-row"
                onClick={() => setA11yHighContrast((prev) => !prev)}
              >
                <span>High Contrast</span>
                <span className="a11y-switch-pill">{a11yHighContrast ? 'On' : 'Off'}</span>
              </button>
            </div>
          )}

          <button
            type="button"
            data-cursor="magnetic"
            data-cursor-shape="circle"
            data-cursor-label="ACCESSIBILITY"
            className={`a11y-toggle ${a11yOpen || a11yReducedMotion || a11yHighContrast ? 'is-active' : ''}`}
            aria-expanded={a11yOpen}
            aria-label="Accessibility options: Reduced Motion and High Contrast"
            onClick={() => setA11yOpen((prev) => !prev)}
          >
            <Accessibility size={15} aria-hidden="true" />
          </button>

          <button
            type="button"
            data-cursor="magnetic"
            data-cursor-shape="circle"
            data-cursor-label={soundOn ? 'PAUSE MUSIC (M)' : 'PLAY MUSIC (M)'}
            className={soundOn ? 'sound-toggle is-on' : 'sound-toggle'}
            onClick={toggleSound}
            title={soundOn ? 'Pause ambient audio (M)' : 'Play ambient audio (M)'}
            aria-label={soundOn ? 'Mute ambient audio' : 'Play ambient audio'}
            aria-pressed={soundOn}
          >
            <i /><i /><i /><i />
          </button>
        </div>
      </div>

      <SphereCursor
        sphereScreenRef={sphereScreenRef}
        heroReady={heroRevealed}
        soundOn={soundOn}
        lightSurface={hudLight}
        reducedMotion={reducedMotion}
      />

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
          <div className="orb-wrap" aria-label="Interactive halftone dot-matrix human silhouettes facing each other">
            {reducedMotion && <StaticHalftoneSilhouette />}
          </div>

          <div className="hero-copy" ref={heroCopyRef}>
            <h1>
              <span className="hero-line-mask"><span className="hero-line">One Fakhri</span></span>
              <span className="hero-line-mask"><span className="hero-line">ecosystem across</span></span>
              <span className="hero-line-mask"><span className="hero-line">commerce, training,</span></span>
              <span className="hero-line-mask"><span className="hero-line">marketing and</span></span>
              <span className="hero-line-mask"><span className="hero-line">software systems.</span></span>
            </h1>
            <p className="hero-subtitle">{brand.description}</p>
            <div className="hero-cta-row">
              <button
                type="button"
                className="hero-cta-pill"
                data-cursor="magnetic"
                onClick={() => scrollToSection('#services')}
              >
                <ScrambleText text="Explore Ecosystem" />
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
            <div className="hero-badge-row">
              <span className="hero-badge" aria-hidden="true">
                <svg viewBox="0 0 80 80" fill="currentColor" aria-hidden="true">
                  <path d="M23 16h34v11H36v9h18v11H36v17H23V16Z" />
                </svg>
              </span>
              <span className="hero-spn-link">
                <AmazonGoldBadge
                  size="sm"
                  suffix="SPN"
                  href="#amazon-spn"
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToSection('#amazon-spn')
                  }}
                />
              </span>
            </div>
          </div>

          <div className="hero-statement" ref={heroStatementRef} aria-live="polite">
            <p>{brand.tagline}</p>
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
              <h2>Every business vertical built to stand on its own.</h2>
              <div className="pov-desc-col">
                <div className="pov-credential-row">
                  <AmazonGoldBadge
                    size="md"
                    suffix="Est. 2016"
                    href={brand.amazonSpnUrl}
                  />
                  <a
                    href={brand.amazonSpnUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pov-spn-verify"
                    data-cursor="magnetic"
                  >
                    <span>Verify SPN</span>
                    <ExternalLink size={11} aria-hidden="true" />
                  </a>
                </div>
                <p className="pov-desc">
                  {brand.description} Founded in Koh-E-Fiza, Bhopal in {brand.established}, connecting Fakhri IT Services ({brand.badge}), FETA, DMAX, FlexSell Wholesale, Jamaat Cloud, Fakhri HRMS, and Workspace.
                </p>
              </div>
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
              <span>The verticals.</span>
              <span>The software.</span>
              <span>One ecosystem.</span>
            </h2>
            <p>Explore Fakhri IT Services, FETA Academy, DMAX Marketing, FlexSell Wholesale, Jamaat Cloud, Fakhri HRMS, and Workspace — defined clearly with verified links.</p>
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
                    {idx === 0 && (
                      <div className="service-spn-wrap">
                        <AmazonGoldBadge
                          size="sm"
                          suffix="SPN"
                          href={brand.amazonSpnUrl}
                        />
                      </div>
                    )}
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
          <div className="section-meta reveal"><span>03</span><span>Ecosystem Directory</span></div>
          <h2 className="reveal">Seven focused initiatives.</h2>
        </div>

        <ProductsShowcase
          settledCards={settledCards}
          inView={workActive}
          reduceMotion={Boolean(reducedMotion)}
          onExploreProduct={openCaseStudyDrawer}
        />
      </section>

      <div className="pin-host">
        <IndustriesSection
          activeIdx={activeIndustryIdx}
          ctaRevealed={industryCtaRevealed}
          onContactClick={(el) => openContactDrawer(null, el)}
          reduceMotion={Boolean(reducedMotion)}
        />
      </div>

      <AmazonSpnSection
        reduceMotion={Boolean(reducedMotion)}
        onExploreFakhriIt={(el) => {
          const fakhriItProduct = SHOWCASE_PRODUCTS[0]
          if (fakhriItProduct) {
            openCaseStudyDrawer(fakhriItProduct, el ?? null)
          }
        }}
        onInquire={(el) => openContactDrawer('Amazon & Flipkart Ops', el)}
      />

      <FounderSection
        entered={founderEntered}
        reduceMotion={Boolean(reducedMotion)}
        onNavigate={scrollToSection}
        onOpenContact={(el) => openContactDrawer(null, el)}
      />

      <div className="pin-host">
        <FooterSection
          emailWipeRef={emailWipeRef}
          emailBoxRef={emailBoxRef}
          footerCenterRef={footerCenterRef}
          footerBottomRef={footerBottomRef}
          reduceMotion={Boolean(reducedMotion)}
          onReplayTour={handleReplayTour}
          onOpenContact={(el) => openContactDrawer(null, el)}
        />
      </div>

      {!reducedMotion && (
        <section className="footer-loop-buffer" id="loop-reset" ref={loopBufferRef} aria-hidden="true" />
      )}

      {!reducedMotion && (
        <div className="footer-loop-stage" ref={loopStageRef} aria-hidden="true">
          <div className="hero-copy loop-hero-copy" ref={loopHeroCopyRef}>
            <h1>
              <span className="hero-line-mask"><span className="hero-line">One Fakhri</span></span>
              <span className="hero-line-mask"><span className="hero-line">ecosystem across</span></span>
              <span className="hero-line-mask"><span className="hero-line">commerce, training,</span></span>
              <span className="hero-line-mask"><span className="hero-line">marketing and</span></span>
              <span className="hero-line-mask"><span className="hero-line">software systems.</span></span>
            </h1>
            <div className="hero-badge-row">
              <span className="hero-badge" aria-hidden="true">
                <svg viewBox="0 0 80 80" fill="currentColor" aria-hidden="true">
                  <path d="M23 16h34v11H36v9h18v11H36v17H23V16Z" />
                </svg>
              </span>
              <span className="hero-spn-link">
                <AmazonGoldBadge size="sm" suffix="SPN" />
              </span>
            </div>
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

      <CaseStudyDrawer
        product={activeProduct}
        onClose={closeCaseStudyDrawer}
        onInquire={(serviceLabel) => openContactDrawer(serviceLabel)}
      />

      <ContactDrawer
        open={contactOpen}
        initialService={contactService}
        onClose={closeContactDrawer}
        onCopyEmail={copyDirectEmail}
      />

      {toastMessage && (
        <div className="global-toast" role="status" aria-live="polite">
          <Check size={14} aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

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
