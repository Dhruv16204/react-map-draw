import { useState } from 'react'
import { INSTALL_COMMANDS, QUICK_START_CODE } from './data/docsData'
import { Navbar } from './components/Navbar'
import { CodeBlock } from './components/CodeBlock'
import { InteractivePlayground } from './components/InteractivePlayground'
import { ToolsReference } from './components/ToolsReference'
import { UtilitiesReference } from './components/UtilitiesReference'
import { CheckIcon, CopyIcon } from './components/Icons'

type PkgManager = keyof typeof INSTALL_COMMANDS

const HERO_PREVIEW_CODE = `import {
  MapProvider,
  ShapeLayer,
  PolygonTool,
  isPointInShape,
} from 'react-map-draw'

<MapProvider map={map}>
  <ShapeLayer shapes={savedZones} />
  <PolygonTool
    editable
    onComplete={(zone) => {
      const inside = isPointInShape(driverPos, zone)
      console.log(zone.areaSqMeters, inside)
    }}
  />
</MapProvider>`

export default function App() {
  const [pkgMgr, setPkgMgr] = useState<PkgManager>('npm')
  const [copiedHero, setCopiedHero] = useState(false)

  async function copyHeroInstall() {
    await navigator.clipboard.writeText(INSTALL_COMMANDS[pkgMgr])
    setCopiedHero(true)
    window.setTimeout(() => setCopiedHero(false), 1500)
  }

  return (
    <div id="top" className="page">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="hero">
          <div className="container">
            <div className="hero-grid">
              <div className="hero-content">
                <div className="hero-pill">
                  <span className="hero-dot" />
                  <span>Zero-dependency Google Maps DrawingManager replacement</span>
                </div>

                <h1>Drawing, geometry &amp; geofencing for Google Maps in React.</h1>

                <p className="hero-lead">
                  Five focused drawing components, declarative <code>&lt;ShapeLayer /&gt;</code> rendering, spherical math, GeoJSON round-trips, and strict TypeScript types.
                </p>

                <div className="hero-cta-row">
                  <a href="#playground" className="btn-primary">
                    Try Interactive Demo
                  </a>
                  <a href="#installation" className="btn-secondary">
                    Get Started
                  </a>
                  <button type="button" className="hero-install-box" onClick={copyHeroInstall}>
                    <code>{INSTALL_COMMANDS[pkgMgr]}</code>
                    <span className="copy-ind">{copiedHero ? <CheckIcon /> : <CopyIcon />}</span>
                  </button>
                </div>
              </div>

              <div className="hero-code-wrap">
                <CodeBlock code={HERO_PREVIEW_CODE} title="DeliveryZones.tsx" language="tsx" />
              </div>
            </div>

            <div className="hero-metrics">
              <div className="metric-item">
                <strong>5 Core Tools</strong>
                <span>Polygon, Rectangle, Circle, Path, Point</span>
              </div>
              <div className="metric-item">
                <strong>0 Runtime Deps</strong>
                <span>React 18 &amp; 19 peer dependencies only</span>
              </div>
              <div className="metric-item">
                <strong>GeoJSON Round-Trip</strong>
                <span>Serialize &amp; restore typed AnyShape[]</span>
              </div>
              <div className="metric-item">
                <strong>Universal Geofencing</strong>
                <span>isPointInShape() for all area zones</span>
              </div>
            </div>
          </div>
        </section>

        {/* Live Interactive Workbench */}
        <InteractivePlayground />

        {/* Installation & Quick Start */}
        <section id="installation" className="section section-alt">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Get Started</span>
                <h2>Up and running in 2 minutes</h2>
              </div>
              <p className="section-sub">
                Works with <code>@react-google-maps/api</code>, <code>@vis.gl/react-google-maps</code>, or any raw <code>google.maps.Map</code> instance.
              </p>
            </div>

            <div className="install-grid">
              <div className="install-steps">
                <div className="step-card">
                  <div className="step-num">01</div>
                  <div className="step-body">
                    <h3>Install the package</h3>
                    <p>Includes ESM + CJS bundles and TypeScript declarations with zero runtime dependencies.</p>
                    <div className="pkg-switch">
                      {(['npm', 'pnpm', 'yarn'] as PkgManager[]).map((m) => (
                        <button
                          key={m}
                          type="button"
                          className={pkgMgr === m ? 'active' : ''}
                          onClick={() => setPkgMgr(m)}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                    <CodeBlock code={INSTALL_COMMANDS[pkgMgr]} title="Terminal" language="bash" />
                  </div>
                </div>

                <div className="step-card">
                  <div className="step-num">02</div>
                  <div className="step-body">
                    <h3>Enable the Google Maps Geometry library</h3>
                    <p>
                      Pass <code>libraries=[&apos;geometry&apos;]</code> (or <code>&amp;libraries=geometry</code>) when loading Google Maps so area, distance, and geofencing calculations work client-side.
                    </p>
                    <div className="inline-snippet">
                      <code>https://maps.googleapis.com/maps/api/js?key=YOUR_KEY&amp;libraries=geometry</code>
                    </div>
                  </div>
                </div>

                <div className="step-card">
                  <div className="step-num">03</div>
                  <div className="step-body">
                    <h3>Built-in Drawing Shortcuts</h3>
                    <p>Every drawing tool handles shortcuts out of the box:</p>
                    <div className="shortcut-list">
                      <span><kbd>Right-click</kbd> or <kbd>Backspace</kbd> Undo vertex</span>
                      <span><kbd>Esc</kbd> Cancel draft</span>
                      <span><kbd>Double-click</kbd> Finish Polygon / Path</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <CodeBlock code={QUICK_START_CODE} title="App.tsx" language="tsx" />
              </div>
            </div>
          </div>
        </section>

        {/* Components & Props */}
        <ToolsReference />

        {/* Utilities, GeoJSON & Types */}
        <UtilitiesReference />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-left">
            <strong>react-map-draw</strong>
            <span>MIT License · Built for React &amp; Google Maps</span>
          </div>
          <div className="footer-links">
            <a href="#playground">Playground</a>
            <a href="#installation">Get Started</a>
            <a href="#tools">Components</a>
            <a href="#utilities">Utilities</a>
            <a href="https://www.npmjs.com/package/react-map-draw" target="_blank" rel="noreferrer">
              npm
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
