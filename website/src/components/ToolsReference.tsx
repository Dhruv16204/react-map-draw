import { useState } from 'react'
import { TOOL_DOCS, type ToolDoc } from '../data/docsData'
import { CodeBlock } from './CodeBlock'

export function ToolsReference() {
  const [selectedId, setSelectedId] = useState<ToolDoc['id']>('polygon')

  return (
    <section id="tools" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Components</span>
            <h2>Every tool, prop, and code example</h2>
          </div>
          <p className="section-sub">
            All tools return <code>null</code>, manage Google Maps overlays imperatively, and clean up automatically on unmount.
          </p>
        </div>

        <div className="tool-tabs" role="tablist" aria-label="Component reference">
          {TOOL_DOCS.map((t) => (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={selectedId === t.id}
              aria-controls={`tool-${t.id}`}
              className={`tool-tab ${selectedId === t.id ? 'active' : ''}`}
              onClick={() => setSelectedId(t.id)}
            >
              {t.name}
            </button>
          ))}
        </div>

        {TOOL_DOCS.map((doc) => {
          const isActive = selectedId === doc.id
          return (
            <article
              key={doc.id}
              id={`tool-${doc.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${doc.id}`}
              hidden={!isActive}
              className="tool-detail-card"
            >
              <div className="tool-detail-top">
                <div className="tool-detail-info">
                  <div className="tool-title-row">
                    <h3>&lt;{doc.name} /&gt;</h3>
                    <span className="tool-tagline">{doc.tagline}</span>
                  </div>
                  <p className="tool-desc">{doc.description}</p>
                </div>
                <CodeBlock code={doc.code} title={`${doc.name} Example`} language="tsx" />
              </div>

              <div className="table-wrap">
                <table className="props-table">
                  <thead>
                    <tr>
                      <th>Prop</th>
                      <th>Type</th>
                      <th>Default</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {doc.props.map((p) => (
                      <tr key={p.name}>
                        <td><code>{p.name}</code></td>
                        <td><code className="type-code">{p.type}</code></td>
                        <td><code>{p.defaultVal}</code></td>
                        <td>{p.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
