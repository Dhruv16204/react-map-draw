import { useState } from 'react'
import { shapesToGeoJSON } from 'react-map-draw'
import type { AnyShape, AreaShape, AreaUnits, Units } from 'react-map-draw'
import { AREA_UNITS, DISTANCE_UNITS } from '../constants'
import { CloseIcon, CrosshairIcon, ToolIcon } from './Icons'

type SidebarTab = 'inspector' | 'geojson'

type InspectorSidebarProps = {
  mapReady: boolean
  info: Record<string, string>
  distanceUnit: Units
  areaUnit: AreaUnits
  onDistanceUnitChange: (unit: Units) => void
  onAreaUnitChange: (unit: AreaUnits) => void
  targetFenceShape: AreaShape | null
  pickingTestPoint: boolean
  testLat: string
  testLng: string
  geofenceResult: boolean | null
  onTogglePickPoint: () => void
  onTestLatChange: (val: string) => void
  onTestLngChange: (val: string) => void
  onCheckPoint: () => void
  savedShapes: AnyShape[]
  currentShapes: AnyShape[]
  onRemoveSavedShape: (index: number) => void
  onFitAll: () => void
  onClearAll: () => void
}

export function InspectorSidebar({
  mapReady,
  info,
  distanceUnit,
  areaUnit,
  onDistanceUnitChange,
  onAreaUnitChange,
  targetFenceShape,
  pickingTestPoint,
  testLat,
  testLng,
  geofenceResult,
  onTogglePickPoint,
  onTestLatChange,
  onTestLngChange,
  onCheckPoint,
  savedShapes,
  currentShapes,
  onRemoveSavedShape,
  onFitAll,
  onClearAll,
}: InspectorSidebarProps) {
  const [tab, setTab] = useState<SidebarTab>('inspector')
  const [copied, setCopied] = useState(false)

  const allShapes = [...savedShapes, ...currentShapes]
  const geojsonString =
    allShapes.length > 0 ? JSON.stringify(shapesToGeoJSON(allShapes), null, 2) : ''

  async function handleCopy() {
    if (!geojsonString) return
    await navigator.clipboard.writeText(geojsonString)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <aside className="sidebar">
      <header className="sidebar-header">
        <div className="brand">
          <span className="brand-title">react-map-draw</span>
          <span className="brand-sub">Playground</span>
        </div>
        <span className={`status-pill ${mapReady ? 'ready' : ''}`}>
          <span className="status-dot" />
          {mapReady ? 'Ready' : 'Loading'}
        </span>
      </header>

      <div className="sidebar-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === 'inspector'}
          className={`tab-btn ${tab === 'inspector' ? 'active' : ''}`}
          onClick={() => setTab('inspector')}
        >
          Inspector
        </button>
        <button
          role="tab"
          aria-selected={tab === 'geojson'}
          className={`tab-btn ${tab === 'geojson' ? 'active' : ''}`}
          onClick={() => setTab('geojson')}
        >
          GeoJSON ({allShapes.length})
        </button>
      </div>

      {tab === 'inspector' ? (
        <div className="sidebar-body">
          {/* Measurements */}
          <section className="panel-section">
            <div className="section-label">Properties</div>
            {Object.keys(info).length > 0 ? (
              <dl className="kv-list">
                {Object.entries(info).map(([key, val]) => (
                  <div className="kv-row" key={key}>
                    <dt>{key}</dt>
                    <dd>{val}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <div className="empty-box">
                Select a tool on the top bar and draw on the map.
              </div>
            )}
          </section>

          {/* Geofence Check */}
          {targetFenceShape && (
            <section className="panel-section">
              <div className="section-header">
                <span className="section-label">Geofence Check</span>
                <span className="shape-tag">{targetFenceShape.type}</span>
              </div>

              <button
                className={`pick-btn ${pickingTestPoint ? 'active' : ''}`}
                onClick={onTogglePickPoint}
              >
                <CrosshairIcon />
                <span>{pickingTestPoint ? 'Click on map to test…' : 'Pick point on map'}</span>
              </button>

              <div className="coord-row">
                <input
                  placeholder="Lat"
                  value={testLat}
                  onChange={(e) => onTestLatChange(e.target.value)}
                />
                <input
                  placeholder="Lng"
                  value={testLng}
                  onChange={(e) => onTestLngChange(e.target.value)}
                />
                <button className="check-btn" onClick={onCheckPoint}>
                  Test
                </button>
              </div>

              {geofenceResult !== null && (
                <div className={`fence-badge ${geofenceResult ? 'inside' : 'outside'}`}>
                  {geofenceResult
                    ? `Inside ${targetFenceShape.type}`
                    : `Outside ${targetFenceShape.type}`}
                </div>
              )}
            </section>
          )}

          {/* Display Units */}
          <section className="panel-section">
            <div className="section-label">Units</div>
            <div className="unit-row">
              <span>Distance</span>
              <div className="segmented">
                {DISTANCE_UNITS.map((u) => (
                  <button
                    key={u.value}
                    className={distanceUnit === u.value ? 'active' : ''}
                    onClick={() => onDistanceUnitChange(u.value)}
                  >
                    {u.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="unit-row" style={{ marginTop: 8 }}>
              <span>Area</span>
              <div className="segmented">
                {AREA_UNITS.map((u) => (
                  <button
                    key={u.value}
                    className={areaUnit === u.value ? 'active' : ''}
                    onClick={() => onAreaUnitChange(u.value)}
                  >
                    {u.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Layers */}
          <section className="panel-section">
            <div className="section-header">
              <span className="section-label">Shapes ({allShapes.length})</span>
              {allShapes.length > 0 && (
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="text-btn" onClick={onFitAll}>
                    Fit view
                  </button>
                  <button className="text-btn danger" onClick={onClearAll}>
                    Clear all
                  </button>
                </div>
              )}
            </div>

            {allShapes.length === 0 ? (
              <div className="empty-box">No shapes drawn yet.</div>
            ) : (
              <ul className="layer-list">
                {savedShapes.map((s, i) => (
                  <li className="layer-item" key={`saved-${i}`}>
                    <span className="layer-name">
                      <ToolIcon tool={s.type} />
                      <span>
                        {s.type} #{i + 1}
                      </span>
                    </span>
                    <button
                      className="icon-btn"
                      title="Delete shape"
                      onClick={() => onRemoveSavedShape(i)}
                    >
                      <CloseIcon />
                    </button>
                  </li>
                ))}
                {currentShapes.map((s, i) => (
                  <li className="layer-item editing" key={`curr-${i}`}>
                    <span className="layer-name">
                      <ToolIcon tool={s.type} />
                      <span>
                        {s.type} #{savedShapes.length + i + 1}
                      </span>
                    </span>
                    <span className="editing-tag">active</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : (
        <div className="sidebar-body">
          <div className="section-header" style={{ marginBottom: 10 }}>
            <span className="section-label">FeatureCollection</span>
            {geojsonString && (
              <button className="text-btn" onClick={handleCopy}>
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
            )}
          </div>
          {geojsonString ? (
            <pre className="geojson-code">{geojsonString}</pre>
          ) : (
            <div className="empty-box">Draw one or more shapes to inspect their GeoJSON output.</div>
          )}
        </div>
      )}
    </aside>
  )
}
