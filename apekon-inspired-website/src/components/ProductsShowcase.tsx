import { useState } from 'react'
import { ArrowRight, ExternalLink } from 'lucide-react'
import { SHOWCASE_PRODUCTS, type ProductCardData } from '../data/showcase'
import { AmazonGoldBadge } from './AmazonGoldBadge'
import { TriWipeCanvas } from './TriWipeCanvas'

function ProductPreviewMedia({
  product,
  settled,
}: {
  product: ProductCardData
  settled: boolean
}) {
  return (
    <div className={`product-media-box ${settled ? 'is-settled' : ''}`}>
      <div className="product-media-inner product-photo-stage">
        <img
          src={product.demoImage}
          alt={product.demoAlt}
          className="product-demo-photo"
          loading={product.number === '01' ? 'eager' : 'lazy'}
          decoding="async"
        />
        <div className="preview-hud-row product-photo-caption" aria-hidden="true">
          <span>
            {product.number} {'//'} {product.name.toUpperCase()}
          </span>
          <span>{product.domainLabel.toUpperCase()}</span>
        </div>
      </div>
      <TriWipeCanvas revealed={settled} />
    </div>
  )
}

export default function ProductsShowcase({
  settledCards,
  inView,
  reduceMotion,
  onExploreProduct,
}: {
  settledCards: boolean[]
  inView: boolean
  reduceMotion: boolean
  onExploreProduct?: (product: ProductCardData, triggerEl: HTMLElement | null) => void
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  return (
    <div className="stacking-deck" data-in-view={inView ? 'true' : 'false'}>
      {SHOWCASE_PRODUCTS.map((product, idx) => {
        const isSettled = reduceMotion || Boolean(settledCards[idx])
        return (
          <div
            className="product-stack-slot"
            data-product-index={idx}
            key={product.id}
            style={{ ['--stack-index' as string]: idx }}
          >
            <article
              className={`product-stack-card ${isSettled ? 'is-settled' : ''} ${hoveredId === product.id ? 'is-hovered' : ''}`}
              data-stack-card={idx}
              onMouseEnter={() => setHoveredId(product.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <div className="product-stack-dim" aria-hidden="true" />

              <div className="product-stack-grid">
                <div className="product-stack-copy">
                  <div className="product-stack-meta">
                    <span className="product-stack-num">{product.number}</span>
                    {product.partnerBadge && (
                      <AmazonGoldBadge
                        size="sm"
                        suffix="SPN"
                        href={product.amazonSpnUrl}
                      />
                    )}
                    <span className="product-stack-badge">
                      {product.partnerBadge ? 'LIVE PORTAL' : product.status}
                    </span>
                  </div>

                  <div>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                  </div>

                  <div
                    className={`product-explore-wrap ${isSettled ? 'is-settled' : ''}`}
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}
                  >
                    <a
                      className="product-explore-link"
                      href={product.href}
                      data-cursor="magnetic"
                      onClick={(e) => {
                        if (
                          onExploreProduct &&
                          !e.metaKey &&
                          !e.ctrlKey &&
                          !e.shiftKey &&
                          !e.altKey &&
                          e.button === 0
                        ) {
                          e.preventDefault()
                          onExploreProduct(product, e.currentTarget)
                        }
                      }}
                    >
                      <span>{product.ctaLabel}</span>
                      <ArrowRight size={16} />
                    </a>
                    {product.officialUrl && (
                      <a
                        className="product-explore-link product-explore-link--accent"
                        href={product.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="magnetic"
                      >
                        <span>Visit {product.domainLabel}</span>
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>

                <ProductPreviewMedia product={product} settled={isSettled} />
              </div>
            </article>
          </div>
        )
      })}
    </div>
  )
}
