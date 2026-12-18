import { useState } from 'react'
import { GEOFENCE_CODE, GEOJSON_CODE, TYPES_CODE, UNITS_HOOKS_CODE } from '../data/docsData'
import { CodeBlock } from './CodeBlock'

type UtilFilter = 'all' | 'geofence' | 'geojson' | 'units'

type FnItem = { sig: string; desc: string }

type UtilSection = {
  id: Exclude<UtilFilter, 'all'>
  label: string
  title: string
  fileTitle: string
  code: string
  items: FnItem[]
}

const GEOFENCE_FNS: FnItem[] = [
  { sig: 'isPointInShape(point, shape)', desc: 'Check containment for any Polygon, Rectangle, or Circle' },
  { sig: 'isPointInPolygon(point, positions)', desc: 'Spherical point-in-polygon check via Google Maps' },
  { sig: 'isPointInCircle(point, center, radiusMeters)', desc: 'Spherical distance containment check' },
  { sig: 'isPointInRectangle(point, bounds)', desc: 'Bounds check with antimeridian wrap handling' },
  { sig: 'circleToPolygon(center, radiusMeters, steps?)', desc: 'Approximate a circle ring for PostGIS or GeoJSON' },
  { sig: 'getShapeBounds(shape) / fitMapToShapes(map, shapes)', desc: 'Compute bounds and frame map viewport' },
  { sig: 'computeCentroid(positions) / hasSelfIntersection(positions)', desc: 'Polygon center and crossing-edge validation' },
]

const GEOJSON_FNS: FnItem[] = [
  { sig: 'shapeToGeoJSON(shape)', desc: 'Convert a single AnyShape into a GeoJSON Feature' },
  { sig: 'shapesToGeoJSON(shapes)', desc: 'Export an array of shapes as a FeatureCollection' },
  { sig: 'geoJSONToShape(feature)', desc: 'Restore typed AnyShape (preserving Circle radius & Rectangle bounds)' },
  { sig: 'geoJSONToShapes(collection)', desc: 'Parse a full FeatureCollection back into AnyShape[]' },
  { sig: 'geoJSONToLatLngs(feature)', desc: 'Extract plain { lat, lng }[] coordinates and strip closing rings' },
]

const UNITS_FNS: FnItem[] = [
  { sig: 'convertDistance(meters, unit) / formatDistance(meters, unit, decimals?)', desc: 'Convert and format m, km, ft, mi' },
  { sig: 'convertArea(sqMeters, unit) / formatArea(sqMeters, unit, decimals?)', desc: 'Convert and format m², ft², ha, ac' },
  { sig: 'isMapsLoaded() / isGeometryLoaded()', desc: 'Runtime guards before mounting tools or calling geometry math' },
  { sig: 'useUndoRedo(initial, { enableKeyboard? })', desc: 'Generic state history hook with Ctrl+Z / Ctrl+Shift+Z' },
  { sig: 'useMapContext()', desc: 'Access map, mode, and setMode inside <MapProvider>' },
]

const UTIL_SECTIONS: UtilSection[] = [
  {
    id: 'geofence',
    label: 'Geofencing & Bounds',
    title: 'Spatial & Containment Functions',
    fileTitle: 'geofence-and-bounds.ts',
    code: GEOFENCE_CODE,
    items: GEOFENCE_FNS,
  },
  {
    id: 'geojson',
    label: 'GeoJSON Round-Trip',
    title: 'Full FeatureCollection Serialization',
    fileTitle: 'geojson-roundtrip.ts',
    code: GEOJSON_CODE,
    items: GEOJSON_FNS,
  },
  {
    id: 'units',
    label: 'Units, Guards & Hooks',
    title: 'Conversions, Runtime Guards & Hooks',
    fileTitle: 'units-and-hooks.ts',
    code: UNITS_HOOKS_CODE,
    items: UNITS_FNS,
  },
]

export function UtilitiesReference() {
  const [filter, setFilter] = useState<UtilFilter>('all')
  const visibleSections = filter === 'all' ? UTIL_SECTIONS : UTIL_SECTIONS.filter((s) => s.id === filter)

  return (
    <>
      <section id="utilities" className="section section-alt">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Utilities &amp; Hooks</span>
              <h2>Geofencing, GeoJSON, bounds &amp; unit math</h2>
            </div>
            <p className="section-sub">
              Pure functions designed to pair directly with your drawn shapes — serialize to backends, check containment, and format measurements.
            </p>
          </div>

          <div className="tool-tabs" role="group" aria-label="Filter utility categories">
            <button
              type="button"
              aria-pressed={filter === 'all'}
              className={`tool-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All Utilities ({UTIL_SECTIONS.length})
            </button>
            {UTIL_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                aria-pressed={filter === sec.id}
                className={`tool-tab ${filter === sec.id ? 'active' : ''}`}
                onClick={() => setFilter(sec.id)}
              >
                {sec.label}
              </button>
            ))}
          </div>

          <div className="util-stack">
            {visibleSections.map((sec) => (
              <article key={sec.id} id={`util-${sec.id}`} className="util-grid">
                <div className="util-list-card">
                  <h3>{sec.title}</h3>
                  <ul className="fn-list">
                    {sec.items.map((fn) => (
                      <li className="fn-item" key={fn.sig}>
                        <code>{fn.sig}</code>
                        <span>{fn.desc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <CodeBlock code={sec.code} title={sec.fileTitle} language="ts" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="types" className="section">
        <div className="container">
          <div className="types-layout">
            <div>
              <span className="eyebrow">TypeScript</span>
              <h2>Discriminated union shapes</h2>
              <p className="section-sub" style={{ marginTop: 10 }}>
                All coordinates use plain serializable <code>{'{ lat, lng }'}</code> objects—never vendor-locked class instances—so shapes can be stored in Redux, Zustand, or PostgreSQL/JSON directly.
              </p>
            </div>
            <CodeBlock code={TYPES_CODE} title="src/types/index.ts" language="ts" />
          </div>
        </div>
      </section>
    </>
  )
}
