import { useEffect } from 'react'
import { brand } from '../config/brand'
import './LegalPage.css'

export default function LegalPage({ kind }: { kind: 'privacy' | 'terms' | 'refund' }) {
  const titleMap = {
    privacy: 'Privacy Policy',
    terms: 'Terms and Conditions',
    refund: 'Refund Policy',
  } as const

  const title = titleMap[kind]

  useEffect(() => {
    document.title = `${title} | ${brand.fullName}`
  }, [title])

  const sections =
    kind === 'privacy'
      ? [
        [
          'Who we are',
          `${brand.fullName} connects business verticals (Fakhri IT Services, FETA, DMAX) and independent software products (FlexSell Wholesale, Jamaat Cloud, Fakhri HRMS, Workspace) anchored in Koh-E-Fiza, Bhopal.`,
        ],
        [
          'Information & independent sites',
          'Each vertical and software initiative maintains an independent portal and operational experience. Information submitted directly to Fakhri IT Services is used strictly for service communication and project coordination.',
        ],
        [
          'Business hours & verification',
          `Headquarters: ${brand.address}. Operating hours: ${brand.businessHours.join(' · ')}.`,
        ],
        ['Contact', `Privacy questions may be directed to ${brand.email} or ${brand.phone}.`],
      ]
      : kind === 'refund'
        ? [
          [
            'Eligibility & review',
            `Refund or cancellation inquiries for agreements made with ${brand.itServicesName} can be raised with invoice references directly via ${brand.email}.`,
          ],
          [
            'Scope of services',
            'Marketplace account management, training cohorts, marketing campaigns, and custom software engagements follow the deliverables and schedules confirmed prior to engagement.',
          ],
          [
            'Resolution',
            `Our Bhopal office reviews every inquiry directly during working hours (${brand.businessHours[0]}).`,
          ],
        ]
        : [
          [
            'Ecosystem relationship',
            `This central portfolio introduces businesses and software products under ${brand.name}. Each independent website retains its own domain, terms, and operational scope.`,
          ],
          [
            'Accuracy of status labels',
            'Confirmed external portals (such as fakhriitservices.com and flexsellwholesale.com) link directly; initiatives marked Pending Confirmation reflect current verification status without unverified claims.',
          ],
          [
            'Contact & headquarters',
            `For official confirmations regarding any Fakhri brand or product, contact ${brand.email} or call ${brand.phone}.`,
          ],
        ]

  return (
    <main className="legal-page">
      <header className="legal-header">
        <a className="wordmark" href="/">{brand.name}</a>
        <a href="/">Home</a>
      </header>
      <section className="legal-hero">
        <h1>{title}</h1>
        <p>{brand.fullName} · Established {brand.established}</p>
      </section>
      <section className="legal-content">
        {sections.map(([heading, text], index) => (
          <article key={heading}>
            <h2><span>{String(index + 1).padStart(2, '0')}</span>{heading}</h2>
            <p>{text}</p>
          </article>
        ))}
      </section>
      <footer className="footer">
        <div>
          <p>{brand.address}</p>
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
