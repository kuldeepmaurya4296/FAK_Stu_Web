import { useEffect, useState } from 'react'
import gsap from 'gsap'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { brand } from '../config/brand'
import { navigation } from '../config/navigation'
import './ProductPage.css'

type ProductKind =
  | 'northline'
  | 'redform'
  | 'fieldnote'
  | 'apekon-studio'
  | 'tamplo-io'
  | 'writerspec'

const copy: Record<ProductKind, { status: string; title: string; intro: string; overview: string; features: string[]; cta: string }> = {
  northline: { status: 'Demo', title: 'A digital platform built for clear, connected work.', intro: 'Northline is a demonstration of a focused software and data experience.', overview: 'Northline brings information, workflows and teams into one responsive interface. It represents a practical approach to a scalable digital product.', features: ['Responsive dashboard', 'Connected workflows', 'Cloud-ready architecture', 'Clear reporting'], cta: 'Discuss a digital platform' },
  redform: { status: 'Demo', title: 'A brand system designed to move at product speed.', intro: 'Redform is a demonstration of a bold visual and digital identity.', overview: 'Redform combines a strong red, white and black system with adaptable components for a consistent digital experience.', features: ['Visual identity', 'Component library', 'Responsive layouts', 'Digital guidelines'], cta: 'Discuss a brand system' },
  fieldnote: { status: 'Demo', title: 'An editorial experience made for discovery.', intro: 'Fieldnote demonstrates a clear, content-led interactive website.', overview: 'Fieldnote focuses on structured storytelling, useful navigation and a calm reading experience across devices.', features: ['Editorial design', 'Content structure', 'Interactive navigation', 'Accessible reading'], cta: 'Discuss an editorial experience' },
  'apekon-studio': {
    status: 'IN DEVELOPMENT',
    title: 'Deterministic 3D lookdev & batch rendering.',
    intro: 'Load a model, choose the finishes and render it the same way every time, one view or a whole batch, starting from studio presets.',
    overview: 'Apekon Studio standardizes physically based materials, camera rigs, and studio lighting presets so product teams render deterministic imagery on demand without rebuilding scene pipelines.',
    features: ['Preset studio lighting', 'Material finish library', 'Batch view rendering', 'Pipeline API automation'],
    cta: 'Request Apekon Studio access',
  },
  'tamplo-io': {
    status: 'BETA',
    title: 'Real-time IoT & brain-computer telemetry.',
    intro: 'Cloud platforms for IoT devices and brain-computer interfaces. Collect device readings and brain signals, manage them, and watch them live.',
    overview: 'Tamplo.io streams high-frequency EEG channels alongside distributed IoT telemetry into unified workspaces with low-latency charting and device orchestration.',
    features: ['Live 256 Hz EEG streams', 'IoT fleet management', 'Sub-second alerts', 'Raw session export'],
    cta: 'Request Tamplo.io beta access',
  },
  writerspec: {
    status: 'IN DEVELOPMENT',
    title: 'Compiled voice rules extracted from your archive.',
    intro: 'Research into writing style. It learns how you write from your past work and turns that into rules a model can follow in your voice.',
    overview: 'WriterSpec analyzes cadence, clause structure, lexical preferences, and rhetorical restraint across existing prose to compile explicit style specifications usable by any model.',
    features: ['Corpus style profiling', 'Structured voice rules', 'Zero-hedge enforcement', 'Model-agnostic prompts'],
    cta: 'Follow WriterSpec research',
  },
}

export default function ProductPage({ kind }: { kind: ProductKind }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const item = copy[kind]
  useEffect(() => {
    document.title = `${kind[0].toUpperCase()}${kind.slice(1)} | Fakhri`
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const context = gsap.context(() => {
      if (reduceMotion) {
        gsap.set('.product-hero-copy > *', { clearProps: 'all', opacity: 1, y: 0 })
        return
      }
      gsap.fromTo('.product-hero-copy > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1, ease: 'power3.out' })
    })
    return () => context.revert()
  }, [kind])
  const nextMap: Record<ProductKind, string> = {
    northline: '/redform',
    redform: '/fieldnote',
    fieldnote: '/northline',
    'apekon-studio': '/tamplo-io',
    'tamplo-io': '/writerspec',
    writerspec: '/apekon-studio',
  }
  const next = nextMap[kind]

  return (
    <main className="product-page">
      <header className="product-header">
        <a className="wordmark" href="/">{brand.name}</a>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}><span>{menuOpen ? 'Close' : 'Menu'}</span></button>
      </header>
      <nav className={`menu-panel ${menuOpen ? 'is-open' : ''}`}><div>{navigation.map((item) => <a href={`/${item.href}`} key={item.label} onClick={() => setMenuOpen(false)}><small>{item.number}</small><span>{item.label}</span></a>)}</div></nav>

      <section className="product-hero">
        <p>{item.status}</p>
        <div className="product-hero-copy"><h1>{item.title}</h1><p>{item.intro}</p></div>
        <a className="back-link" href="/"><ArrowLeft size={18} /> Back home</a>
      </section>

      <section className="product-overview">
        <div className="section-meta"><span>01</span><span>Overview</span></div>
        <div className="product-overview-copy"><div className={`product-art product-art-${kind}`}><span>{brand.logoText}</span></div><p>{item.overview}</p></div>
      </section>

      <section className="product-features">
        <div className="section-meta"><span>02</span><span>Capabilities</span></div>
        <h2>Clear.<br />Flexible.<br />Ready to adapt.</h2>
        <div className="feature-grid">{item.features.map((feature, index) => <article key={feature}><span>{String(index + 1).padStart(2, '0')}</span><h3>{feature}</h3></article>)}</div>
      </section>

      <section className="product-status">
        <h2>This project is a demo concept.</h2>
        <a href="/#contact">{item.cta} <ArrowRight size={18} /></a>
        <a className="next-project" href={next}>Next demo <ArrowRight size={18} /></a>
      </section>

      <footer className="footer"><div><p>Start a conversation</p><a href={`mailto:${brand.email}`}>{brand.email}</a></div><div className="footer-links"><a href="/privacy-policy">Privacy</a><a href="/terms-of-use">Terms</a><span>© 2026 {brand.name}</span></div></footer>
    </main>
  )
}
