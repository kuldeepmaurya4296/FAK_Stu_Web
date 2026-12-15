import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import gsap from 'gsap'
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import { brand } from '../config/brand'
import { navigation } from '../config/navigation'
import { ECOSYSTEM_ENTITIES, getEcosystemEntity } from '../data/ecosystem'
import './ProductPage.css'

export default function ProductPage({ kind }: { kind?: string }) {
  const { slug } = useParams<{ slug?: string }>()
  const [menuOpen, setMenuOpen] = useState(false)
  const resolvedSlug = slug ?? kind ?? 'fakhri-it-services'
  const entity = getEcosystemEntity(resolvedSlug) ?? ECOSYSTEM_ENTITIES[0]
  const currentIdx = Math.max(0, ECOSYSTEM_ENTITIES.findIndex((item) => item.slug === entity.slug))
  const nextEntity = ECOSYSTEM_ENTITIES[(currentIdx + 1) % ECOSYSTEM_ENTITIES.length]

  useEffect(() => {
    document.title = `${entity.name} | ${brand.fullName}`
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const context = gsap.context(() => {
      if (reduceMotion) {
        gsap.set('.product-hero-copy > *', { clearProps: 'all', opacity: 1, y: 0 })
        return
      }
      gsap.fromTo('.product-hero-copy > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1, ease: 'power3.out' })
    })
    return () => context.revert()
  }, [entity.name])

  return (
    <main className="product-page">
      <header className="product-header">
        <a className="wordmark" href="/">{brand.name}</a>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}><span>{menuOpen ? 'Close' : 'Menu'}</span></button>
      </header>
      <nav className={`menu-panel ${menuOpen ? 'is-open' : ''}`}><div>{navigation.map((item) => <a href={`/${item.href}`} key={item.label} onClick={() => setMenuOpen(false)}><small>{item.number}</small><span>{item.label}</span></a>)}</div></nav>

      <section className="product-hero">
        <p className="eyebrow">{entity.category.toUpperCase()} // {entity.availabilityLabel}</p>
        <div className="product-hero-copy">
          <h1>{entity.fullName ? `${entity.shortName} — ${entity.fullName}` : entity.name}</h1>
          <p>{entity.tagline}</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', alignItems: 'center', marginTop: '24px' }}>
          <a className="back-link" href="/"><ArrowLeft size={18} /> Back to Ecosystem</a>
          {entity.officialUrl ? (
            <a
              className="back-link"
              href={entity.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#880808', fontWeight: 600 }}
            >
              Visit {entity.domainLabel} <ExternalLink size={15} />
            </a>
          ) : (
            <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '11px', letterSpacing: '0.12em', color: '#52525b', textTransform: 'uppercase' }}>
              {entity.domainLabel}
            </span>
          )}
          {entity.amazonSpnUrl && (
            <a
              className="back-link"
              href={entity.amazonSpnUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#880808', fontWeight: 600 }}
            >
              Verify on Amazon SPN <ExternalLink size={15} />
            </a>
          )}
        </div>
      </section>

      <section className="product-overview">
        <div className="section-meta"><span>01</span><span>Overview &amp; Audience</span></div>
        <div className="product-overview-copy">
          <div className="product-art"><span>{entity.number}</span></div>
          <div style={{ display: 'grid', gap: '18px', alignContent: 'start' }}>
            <p>{entity.overviewNarrative}</p>
            <p style={{ fontSize: '16px', color: '#3f3f46' }}>
              <strong>Primary Audience:</strong> {entity.audience}
            </p>
            <p style={{ fontSize: '16px', color: '#3f3f46' }}>
              <strong>Problem Focus:</strong> {entity.problemSolved}
            </p>
            {entity.statusNote && (
              <p style={{ fontSize: '14px', color: '#880808', borderLeft: '2px solid #880808', paddingLeft: '14px' }}>
                {entity.statusNote}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="product-features">
        <div className="section-meta"><span>02</span><span>Documented Scope</span></div>
        <h2>{entity.keyOfferings.length > 0 ? 'Documented capabilities.' : 'Specifications pending confirmation.'}</h2>
        {entity.keyOfferings.length > 0 ? (
          <div className="feature-grid">
            {entity.keyOfferings.map((feature, index) => (
              <article key={feature}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{feature}</h3>
              </article>
            ))}
          </div>
        ) : (
          <div className="feature-grid">
            {entity.highlights.map((item, index) => (
              <article key={item.label}>
                <span>{String(index + 1).padStart(2, '0')} · {item.label}</span>
                <h3>{item.value}</h3>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="product-status">
        <h2>Explore more within {brand.fullName}.</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', marginTop: '18px' }}>
          <a href="/#contact">Connect with Fakhri Bhopal <ArrowRight size={18} /></a>
          <a className="next-project" href={nextEntity.routePath}>
            Next: {nextEntity.shortName} <ArrowRight size={18} />
          </a>
        </div>
      </section>

      <footer className="footer">
        <div>
          <p>{brand.address} · {brand.phone}</p>
          <a href={`mailto:${brand.email}`}>{brand.email}</a>
        </div>
        <div className="footer-links">
          <a href="/privacy-policy">Privacy</a>
          <a href="/terms-of-use">Terms</a>
          <a href="/refund-policy">Refunds</a>
          <span>© 2026 {brand.name.toUpperCase()}</span>
        </div>
      </footer>
    </main>
  )
}
