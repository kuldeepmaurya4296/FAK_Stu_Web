import { useEffect } from 'react'
import { brand } from '../config/brand'
import './LegalPage.css'

export default function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const privacy = kind === 'privacy'
  useEffect(() => {
    document.title = `${privacy ? 'Privacy policy' : 'Terms of use'} | Fakhri`
  }, [privacy])
  const title = privacy ? 'Privacy policy' : 'Terms of use'
  const sections = privacy
    ? [
      ['Who we are', `${brand.name} is a demonstration digital studio. This policy explains how this frontend demo handles information.`],
      ['Data collection', 'This demo does not submit form data to a backend. Browser-side form values are used only to validate and display success states.'],
      ['Cookies', 'No optional analytics or marketing integrations are enabled in this demo.'],
      ['Contact', `Questions can be sent to ${brand.email}.`],
    ]
    : [
      ['About this website', 'This website is a demonstration of Fakhri digital services and projects.'],
      ['Using the website', 'Please use the website lawfully and do not interfere with its operation.'],
      ['Content', 'The website structure and content are demonstration materials and may be replaced or updated.'],
      ['Contact', `Questions can be sent to ${brand.email}.`],
    ]
  return (
    <main className="legal-page">
      <header className="legal-header"><a className="wordmark" href="/">{brand.name}</a><a href="/">Menu</a></header>
      <section className="legal-hero"><h1>{title}</h1><p>Demo · 2026</p></section>
      <section className="legal-content">{sections.map(([heading, text], index) => <article key={heading}><h2><span>{String(index + 1).padStart(2, '0')}</span>{heading}</h2><p>{text}</p></article>)}</section>
      <footer className="footer"><div><p>Start a conversation</p><a href={`mailto:${brand.email}`}>{brand.email}</a></div><div className="footer-links"><a href="/privacy-policy">Privacy</a><a href="/terms-of-use">Terms</a><span>© 2026 {brand.name}</span></div></footer>
    </main>
  )
}
