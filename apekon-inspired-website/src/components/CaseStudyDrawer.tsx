import { useEffect, useRef } from 'react'
import { ArrowRight, ExternalLink, X } from 'lucide-react'
import { ECOSYSTEM_ENTITIES, getEcosystemEntity } from '../data/ecosystem'
import type { ProductCardData } from '../data/showcase'
import { AmazonGoldBadge } from './AmazonGoldBadge'
import './Drawers.css'

export default function CaseStudyDrawer({
  product,
  onClose,
  onInquire,
}: {
  product: ProductCardData | null
  onClose: () => void
  onInquire: (serviceLabel: string) => void
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const entity = product ? (getEcosystemEntity(product.slug) ?? ECOSYSTEM_ENTITIES[0]) : null

  useEffect(() => {
    if (!product) return
    closeBtnRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, product])

  if (!product || !entity) return null

  return (
    <div
      className="drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-study-drawer-title"
      >
        <div className="drawer-header">
          <div className="drawer-meta-row">
            <span className="drawer-eyebrow">
              {entity.number} · {entity.category}
            </span>
            {entity.partnerBadge && (
              <AmazonGoldBadge size="sm" suffix="SPN" href={entity.amazonSpnUrl} />
            )}
            <span className="drawer-badge">
              {entity.partnerBadge ? 'LIVE PORTAL' : entity.availabilityLabel}
            </span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="drawer-close"
            data-cursor="magnetic"
            aria-label="Close overview drawer"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body" data-lenis-prevent>
          <div>
            <h3 id="case-study-drawer-title" className="drawer-title">
              {entity.fullName ? `${entity.shortName} — ${entity.fullName}` : entity.name}
            </h3>
            <p className="drawer-tagline">{entity.tagline}</p>
          </div>

          <p className="drawer-narrative">{entity.overviewNarrative}</p>

          <div className="drawer-info-grid">
            <div className="drawer-info-card">
              <strong>Primary Audience</strong>
              <span>{entity.audience}</span>
            </div>
            <div className="drawer-info-card">
              <strong>Problem Focus</strong>
              <span>{entity.problemSolved}</span>
            </div>
          </div>

          <div>
            <span className="drawer-section-label">Architecture &amp; Highlights</span>
            <div className="drawer-info-grid">
              {entity.highlights.map((item) => (
                <div className="drawer-info-card" key={item.label}>
                  <strong>{item.label}</strong>
                  <span>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {entity.keyOfferings.length > 0 && (
            <div>
              <span className="drawer-section-label">Key Capabilities &amp; Tech Scope</span>
              <ul className="drawer-tags">
                {entity.keyOfferings.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {entity.statusNote && <p className="drawer-note">{entity.statusNote}</p>}
        </div>

        <div className="drawer-footer-actions">
          <button
            type="button"
            className="drawer-btn-primary"
            data-cursor="magnetic"
            onClick={() => onInquire(entity.shortName)}
          >
            <span>Inquire about {entity.shortName}</span>
            <ArrowRight size={15} />
          </button>

          <a className="drawer-btn-secondary" href={entity.routePath} data-cursor="magnetic">
            <span>Full Detail Page</span>
            <ArrowRight size={15} />
          </a>

          {entity.officialUrl && (
            <a
              className="drawer-btn-secondary"
              href={entity.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="magnetic"
            >
              <span>Visit {entity.domainLabel}</span>
              <ExternalLink size={14} />
            </a>
          )}

          {entity.amazonSpnUrl && (
            <a
              className="drawer-btn-secondary"
              href={entity.amazonSpnUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="magnetic"
            >
              <span>Verify Amazon SPN</span>
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      </aside>
    </div>
  )
}
