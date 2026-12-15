import { ArrowUpRight } from 'lucide-react'
import { INDUSTRY_COLUMNS } from '../data/showcase'
import { TriWipeCanvas } from './TriWipeCanvas'

export default function IndustriesSection({
  activeIdx,
  ctaRevealed,
  onContactClick,
  reduceMotion = false,
}: {
  activeIdx: number
  ctaRevealed: boolean
  onContactClick?: () => void
  reduceMotion?: boolean
}) {
  return (
    <section className="section industries" id="industries">
      <div className="industries-container">
        <div className="industries-head">
          <div className="industries-title-col">
            <div className="section-meta"><span>04</span><span>Industries</span></div>
            <h2>Experience across industries</h2>
            <p className="industries-sub">
              Selected experience from the founder&apos;s roles and collaborations.
            </p>
          </div>

          <div className="industries-controls-col">
            <div className="industries-progress-track" aria-hidden="true">
              <span className="industries-progress-fill" />
            </div>

            <div className="industries-odometer-display" aria-live="polite">
              <div className="industries-odometer-window">
                <div
                  className="odometer-track"
                  style={{ transform: `translate3d(0, ${-activeIdx}em, 0)` }}
                >
                  {INDUSTRY_COLUMNS.map((col) => (
                    <span className="odometer-digit" key={col.number}>
                      {col.number}
                    </span>
                  ))}
                </div>
              </div>
              <span className="industries-counter__total">
                /{String(INDUSTRY_COLUMNS.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>

        <div className="industries-viewport">
          <div className="industries-track">
            {INDUSTRY_COLUMNS.map((col, idx) => {
              const isActive = idx === activeIdx
              return (
                <article
                  key={col.number}
                  className={`industry-slide-col ${isActive ? 'is-active' : ''}`}
                  data-industry-index={idx}
                >
                  <div className="industry-slide-top">
                    <span className="industry-slide-num">{col.number}</span>
                    <h3>{col.title}</h3>
                    <p>{col.summary}</p>
                  </div>

                  <div className="industry-clients">
                    <span className="industry-clients__label">Selected clients &amp; work</span>
                    <ul>
                      {col.clients.map((client, cIdx) => (
                        <li key={client}>
                          <span className="client-mask">
                            <span
                              className="client-item"
                              style={{ ['--client-idx' as string]: cIdx }}
                            >
                              {client}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              )
            })}

            <article
              className={`industry-cta-panel ${reduceMotion || ctaRevealed ? 'is-revealed' : ''}`}
              aria-label="Start a project conversation"
            >
              <div className="industry-cta-inner">
                <span className="industry-cta-eyebrow">Don&apos;t see your industry?</span>
                <a
                  href="#contact"
                  className="industry-cta-link"
                  data-cursor="magnetic"
                  onClick={(e) => {
                    if (onContactClick) {
                      e.preventDefault()
                      onContactClick()
                    }
                  }}
                >
                  <span>Let&apos;s talk.</span>
                  <ArrowUpRight size={38} strokeWidth={1.65} />
                </a>
              </div>
              <TriWipeCanvas revealed={reduceMotion || ctaRevealed} />
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}
