import { useState } from 'react'
import { CheckIcon, CopyIcon, GitHubIcon } from './Icons'

export function Navbar() {
  const [copied, setCopied] = useState(false)

  async function copyInstall() {
    await navigator.clipboard.writeText('npm install react-map-draw')
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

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
          <a href="#playground">Playground</a>
          <a href="#installation">Get Started</a>
          <a href="#tools">Components</a>
          <a href="#utilities">Utilities</a>
          <a href="#types">Types</a>
          <a href="#faq">FAQ</a>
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
        </div>
      </div>
    </header>
  )
}
