import { useState } from 'react'
import { ArrowRight, ExternalLink, ShieldCheck } from 'lucide-react'
import { OFFICIAL_FAKHRI_IT_SERVICES } from '../data/ecosystem'
import { AmazonGoldBadge } from './AmazonGoldBadge'

const CREDENTIAL_FACTS = [
  {
    code: '01',
    title: 'Certified SPN',
    detail: 'Amazon official & trusted partner',
    note: 'Listed directly on Amazon Seller Central India Service Provider Network (SPN) for Account Management.',
  },
  {
    code: '02',
    title: 'Gold Partner',
    detail: 'Amazon marketplace expertise',
    note: 'Recognized Amazon GOLD Partner status covering catalog setup, FBA logistics, ads optimization, and A+ content.',
  },
  {
    code: '03',
    title: 'Established 2016',
    detail: 'Marketplace experience',
    note: 'Founding vertical operating from Koh-E-Fiza, Bhopal since 2016 across Amazon, Flipkart, and custom software.',
  },
  {
    code: '04',
    title: 'Verified Profile',
    detail: 'Directly verifiable on Amazon',
    note: 'Publicly inspectable Amazon SPN directory listing with live portal presence at fakhriitservices.com.',
  },
] as const

export default function AmazonSpnSection({
  onExploreFakhriIt,
  onInquire,
  reduceMotion = false,
}: {
  onExploreFakhriIt?: (triggerEl?: HTMLElement | null) => void
  onInquire?: (triggerEl?: HTMLElement | null) => void
  reduceMotion?: boolean
}) {
  const [activeFactIdx, setActiveFactIdx] = useState(0)
  const ticks = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]
  const activeFact = CREDENTIAL_FACTS[activeFactIdx] ?? CREDENTIAL_FACTS[0]

  return (
    <section
      className="section spn-section"
      id="amazon-spn"
      aria-labelledby="spn-section-title"
    >
      <div className="spn-pin">
        <div className="spn-container">
          <div className="section-meta reveal">
            <span>04B</span>
            <span>Amazon SPN GOLD Partner · Verified Standing</span>
          </div>

        <article className={`spn-credential-card ${reduceMotion ? 'is-reduced-motion' : ''}`}>
          <svg
            className="spn-seal-vector"
            viewBox="0 0 160 160"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <g className="spn-seal-outer-group">
              <circle cx="80" cy="80" r="72" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
              {ticks.map((deg) => (
                <line
                  key={deg}
                  x1="80"
                  y1="6"
                  x2="80"
                  y2="13"
                  stroke="currentColor"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  transform={`rotate(${deg} 80 80)`}
                />
              ))}
              <circle cx="152" cy="80" r="2.3" fill="rgba(176, 122, 24, 0.72)" />
              <circle cx="8" cy="80" r="2.3" fill="rgba(176, 122, 24, 0.36)" />
            </g>

            <g className="spn-seal-inner-group">
              <circle cx="80" cy="80" r="56" stroke="currentColor" strokeWidth="1.1" strokeDasharray="24 8" />
              <circle cx="80" cy="80" r="38" stroke="rgba(136, 8, 8, 0.38)" strokeWidth="1.2" strokeDasharray="6 4" />
              <circle cx="80" cy="24" r="2" fill="#880808" fillOpacity="0.6" />
              <circle cx="80" cy="136" r="2" fill="#880808" fillOpacity="0.25" />
            </g>

            <g
              className="spn-seal-spoke-group"
              style={{ transform: `rotate(${activeFactIdx * 90}deg)` }}
            >
              <line x1="24" y1="80" x2="136" y2="80" stroke="currentColor" strokeWidth="0.7" />
              <line x1="80" y1="24" x2="80" y2="136" stroke="currentColor" strokeWidth="0.7" />
              <circle cx="80" cy="24" r="3.6" fill="#d4a72c" />
            </g>
          </svg>

          <div className="spn-credential-header">
            <div className="spn-credential-copy">
              <div className="spn-eyebrow-row">
                <span className="spn-index-pill">SPN · GOLD</span>
                <AmazonGoldBadge
                  size="lg"
                  suffix="SPN"
                  href={OFFICIAL_FAKHRI_IT_SERVICES.amazonSpnUrl}
                />
                <span className="spn-verified-chip">
                  <ShieldCheck size={12} aria-hidden="true" />
                  <span>Direct Verification Available</span>
                </span>
              </div>

              <p className="spn-holder-line">
                Credential holder <span aria-hidden="true">/</span>{' '}
                <strong>Fakhri IT Services</strong> <span>· Koh-E-Fiza, Bhopal</span>
              </p>

              <h2 id="spn-section-title" className="spn-credential-title">
                Verified Standing &amp;{' '}
                <span className="spn-title-italic">Official Amazon Partner Profile</span>
              </h2>

              <p className="spn-credential-lead">
                Founded in 2016 as Fakhri’s core vertical, Fakhri IT Services operates as an
                official Amazon GOLD Partner on the Service Provider Network (SPN) — delivering
                end-to-end Amazon &amp; Flipkart account management and custom software engineering.
              </p>
            </div>

            <div className="spn-credential-actions">
              <a
                href={OFFICIAL_FAKHRI_IT_SERVICES.amazonSpnUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="spn-btn-primary"
                data-cursor="magnetic"
              >
                <span>Verify on Amazon SPN</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>

              {onExploreFakhriIt && (
                <button
                  type="button"
                  className="spn-btn-secondary"
                  data-cursor="magnetic"
                  onClick={(e) => onExploreFakhriIt(e.currentTarget)}
                >
                  <span>Fakhri IT Overview</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div
            className="spn-fact-strip"
            role="list"
            aria-label="Fakhri IT Services verified credentials"
          >
            {CREDENTIAL_FACTS.map((fact, idx) => {
              const isSelected = idx === activeFactIdx
              return (
                <button
                  key={fact.title}
                  type="button"
                  role="listitem"
                  aria-pressed={isSelected}
                  className={`spn-fact-cell ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setActiveFactIdx(idx)}
                  onMouseEnter={() => setActiveFactIdx(idx)}
                >
                  <span className="spn-fact-code">{fact.code}</span>
                  <strong>{fact.title}</strong>
                  <span className="spn-fact-detail">{fact.detail}</span>
                </button>
              )
            })}
          </div>

          <div className="spn-active-note" aria-live="polite">
            <span className="spn-active-note__tag">
              {activeFact.code} · {activeFact.title}
            </span>
            <p>{activeFact.note}</p>
          </div>

          <div className="spn-credential-footer">
            <a
              href={OFFICIAL_FAKHRI_IT_SERVICES.aboutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="spn-team-link"
              data-cursor="magnetic"
            >
              <strong>40+</strong>
              <span>Fakhri IT Services team members · Company-reported source</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>

            <div className="spn-footer-right">
              <a
                href={OFFICIAL_FAKHRI_IT_SERVICES.homeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="spn-site-link"
                data-cursor="magnetic"
              >
                <span>fakhriitservices.com</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>

              {onInquire && (
                <button
                  type="button"
                  className="spn-inquire-btn"
                  data-cursor="magnetic"
                  onClick={(e) => onInquire(e.currentTarget)}
                >
                  <span>Partner with Fakhri IT</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </article>
        </div>
      </div>
    </section>
  )
}
