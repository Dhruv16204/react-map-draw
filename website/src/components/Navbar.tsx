import { useEffect, useState } from 'react'
import { CheckIcon, CloseIcon, CopyIcon, GitHubIcon, MenuIcon } from './Icons'

const NAV_ITEMS = [
  { href: '#playground', label: 'Playground' },
  { href: '#installation', label: 'Get Started' },
  { href: '#tools', label: 'Components' },
  { href: '#utilities', label: 'Utilities' },
  { href: '#types', label: 'Types' },
  { href: '#faq', label: 'FAQ' },
]

export function Navbar() {
  const [copied, setCopied] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  async function copyInstall() {
    await navigator.clipboard.writeText('npm install react-map-draw')
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  useEffect(() => {
    if (!menuOpen) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  return (
    <header className="site-nav">
      <div className="container nav-inner">
        <a href="#top" className="nav-brand">
          <span className="brand-mark" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
              <polygon points="8,1.8 14,5.8 11.8,13.5 4.2,13.5 2,5.8" />
            </svg>
          </span>
          <span className="brand-name">react-map-draw</span>
          <span className="version-badge">v1.0.1</span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button className="nav-install-pill" onClick={copyInstall} type="button">
            <code>npm i react-map-draw</code>
            {copied ? <CheckIcon /> : <CopyIcon />}
          </button>
          <a
            className="nav-icon-link"
            href="https://www.npmjs.com/package/react-map-draw"
            target="_blank"
            rel="noreferrer"
            title="View on npm"
          >
            npm
          </a>
          <a
            className="nav-icon-link"
            href="https://github.com/Dhruv16204/react-map-draw"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub repository"
            title="GitHub"
          >
            <GitHubIcon />
          </a>
          <button
            type="button"
            className="nav-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" className="mobile-nav-drawer" aria-label="Mobile navigation">
          <div className="container mobile-nav-inner">
            <div className="mobile-nav-links">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
            </div>
            <button className="mobile-install-btn" onClick={copyInstall} type="button">
              <code>npm install react-map-draw</code>
              <span className="copy-ind">{copied ? <CheckIcon /> : <CopyIcon />}</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  )
}
