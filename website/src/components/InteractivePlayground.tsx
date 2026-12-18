import { useEffect, useMemo, useRef, useState } from 'react'
import {
  VIEW_HEIGHT,
  VIEW_WIDTH,
  computeCircleArea,
  computeDistance,
  computePathLength,
  computePolygonArea,
  computePolygonPerimeter,
  computeRectangleArea,
  formatArea,
  formatDistance,
  hasSelfIntersection,
  isPointInShape,
  latLngToSvg,
  shapesToGeoJSON,
  svgToLatLng,
  type AnyShape,
  type AreaShape,
  type AreaUnits,
  type LatLng,
  type Units,
} from '../utils/geoMath'
import { TOOL_DOCS } from '../data/docsData'
import { CodeBlock } from './CodeBlock'
import { CrosshairIcon, ShapeIcon } from './Icons'

type ActiveMode = 'polygon' | 'rectangle' | 'circle' | 'path' | 'point' | 'geofence'
type InspectorTab = 'geojson' | 'code'

const SAMPLE_POLYGON_PTS: LatLng[] = [
  { lat: 22.3125, lng: 73.1715 },
  { lat: 22.3128, lng: 73.1795 },
  { lat: 22.3065, lng: 73.1805 },
  { lat: 22.3058, lng: 73.1725 },
]

const SAMPLE_SHAPES: AnyShape[] = [
  {
    type: 'polygon',
    positions: SAMPLE_POLYGON_PTS,
    areaSqMeters: computePolygonArea(SAMPLE_POLYGON_PTS),
    perimeterMeters: computePolygonPerimeter(SAMPLE_POLYGON_PTS),
  },
  {
    type: 'circle',
    center: { lat: 22.3062, lng: 73.1885 },
    radiusMeters: 420,
    areaSqMeters: computeCircleArea(420),
  },
]

const MODE_HINTS: Record<ActiveMode, string> = {
  polygon: 'Click vertices · Green dot or double-click closes · Right-click undoes',
  rectangle: 'Click first corner, then opposite corner to finish · Esc cancels',
  circle: 'Click center, size radius, then click to finish · Esc cancels',
  path: 'Click waypoints · Double-click finishes path · Right-click undoes',
  point: 'Click anywhere on the map canvas to drop a coordinate pin.',
  geofence: 'Click map to test isPointInShape() against drawn area shapes.',
}

const GEOFENCE_SNIPPET = `import { isPointInShape } from 'react-map-draw'

const insideAnyZone = areaShapes.some((shape) =>
  isPointInShape(testCoordinate, shape)
)`

const SHAPE_COLORS: Record<AnyShape['type'], string> = {
  polygon: '#2563EB',
  rectangle: '#7C3AED',
  circle: '#DC2626',
  path: '#16A34A',
  point: '#0F172A',
}

function isAreaShape(s: AnyShape): s is AreaShape {
  return s.type === 'polygon' || s.type === 'rectangle' || s.type === 'circle'
}

export function InteractivePlayground() {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [mode, setMode] = useState<ActiveMode>('polygon')
  const [shapes, setShapes] = useState<AnyShape[]>(SAMPLE_SHAPES)
  const [selectedIdx, setSelectedIdx] = useState<number>(SAMPLE_SHAPES.length - 1)
  const [draftVertices, setDraftVertices] = useState<LatLng[]>([])
  const [anchorPoint, setAnchorPoint] = useState<LatLng | null>(null)
  const [cursor, setCursor] = useState<LatLng | null>(null)
  const [notice, setNotice] = useState<string>('')
  const [testPoint, setTestPoint] = useState<{ point: LatLng; inside: boolean } | null>(null)
  const [distanceUnit, setDistanceUnit] = useState<Units>('meters')
  const [areaUnit, setAreaUnit] = useState<AreaUnits>('sqm')
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('geojson')

  function clearDraft() {
    setDraftVertices([])
    setAnchorPoint(null)
    setNotice('')
  }

  function switchMode(next: ActiveMode) {
    setMode(next)
    clearDraft()
  }

  function addShape(shape: AnyShape) {
    setShapes((prev) => {
      const next = [...prev, shape]
      setSelectedIdx(next.length - 1)
      return next
    })
  }

  function removeShape(idx: number) {
    setShapes((prev) => {
      const next = prev.filter((_, i) => i !== idx)
      setSelectedIdx((curr) => (next.length === 0 ? -1 : Math.min(curr, next.length - 1)))
      return next
    })
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'Escape') {
        clearDraft()
      } else if (e.key === 'Backspace' || ((e.ctrlKey || e.metaKey) && e.key === 'z')) {
        if (draftVertices.length > 0) {
          e.preventDefault()
          setDraftVertices((prev) => prev.slice(0, -1))
          setNotice('')
        } else if (anchorPoint) {
          e.preventDefault()
          setAnchorPoint(null)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [draftVertices.length, anchorPoint])

  function getSvgCoords(e: React.MouseEvent<SVGSVGElement>): { x: number; y: number; latLng: LatLng } | null {
    const svg = svgRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * VIEW_WIDTH
    const y = ((e.clientY - rect.top) / rect.height) * VIEW_HEIGHT
    return { x, y, latLng: svgToLatLng(x, y) }
  }

  const nearStart = useMemo(() => {
    if (mode !== 'polygon' || draftVertices.length < 3 || !cursor) return false
    const p1 = latLngToSvg(draftVertices[0]!)
    const p2 = latLngToSvg(cursor)
    return Math.hypot(p1.x - p2.x, p1.y - p2.y) < 16
  }, [mode, draftVertices, cursor])

  function finishPolygon(pts: LatLng[]) {
    if (pts.length < 3) return
    if (hasSelfIntersection(pts)) {
      setNotice('Self-intersection detected — undo last vertex or adjust.')
      return
    }
    addShape({
      type: 'polygon',
      positions: pts,
      areaSqMeters: computePolygonArea(pts),
      perimeterMeters: computePolygonPerimeter(pts),
    })
    clearDraft()
  }

  function handleCanvasClick(e: React.MouseEvent<SVGSVGElement>) {
    const pos = getSvgCoords(e)
    if (!pos) return
    const { latLng } = pos
    setNotice('')

    if (mode === 'point') {
      setShapes((prev) => {
        const filtered = prev.filter((s) => s.type !== 'point')
        const next: AnyShape[] = [...filtered, { type: 'point', position: latLng }]
        setSelectedIdx(next.length - 1)
        return next
      })
      return
    }

    if (mode === 'geofence') {
      const areas = shapes.filter(isAreaShape)
      const inside = areas.some((area) => isPointInShape(latLng, area))
      setTestPoint({ point: latLng, inside })
      return
    }

    if (mode === 'polygon') {
      if (nearStart) {
        finishPolygon(draftVertices)
        return
      }
      setDraftVertices((prev) => [...prev, latLng])
      return
    }

    if (mode === 'path') {
      setDraftVertices((prev) => [...prev, latLng])
      return
    }

    if (mode === 'rectangle') {
      if (!anchorPoint) {
        setAnchorPoint(latLng)
      } else {
        const bounds = {
          north: Math.max(anchorPoint.lat, latLng.lat),
          south: Math.min(anchorPoint.lat, latLng.lat),
          east: Math.max(anchorPoint.lng, latLng.lng),
          west: Math.min(anchorPoint.lng, latLng.lng),
        }
        addShape({ type: 'rectangle', bounds, areaSqMeters: computeRectangleArea(bounds) })
        setAnchorPoint(null)
      }
      return
    }

    if (mode === 'circle') {
      if (!anchorPoint) {
        setAnchorPoint(latLng)
      } else {
        const radiusMeters = Math.max(computeDistance(anchorPoint, latLng), 5)
        addShape({
          type: 'circle',
          center: anchorPoint,
          radiusMeters,
          areaSqMeters: computeCircleArea(radiusMeters),
        })
        setAnchorPoint(null)
      }
    }
  }

  function handleDoubleClick() {
    if (mode === 'polygon' && draftVertices.length >= 3) {
      finishPolygon(draftVertices)
    } else if (mode === 'path' && draftVertices.length >= 2) {
      addShape({
        type: 'path',
        positions: draftVertices,
        lengthMeters: computePathLength(draftVertices),
      })
      clearDraft()
    }
  }

  function handleRightClick(e: React.MouseEvent<SVGSVGElement>) {
    e.preventDefault()
    if (draftVertices.length > 0) {
      setDraftVertices((prev) => prev.slice(0, -1))
      setNotice('')
    } else if (anchorPoint) {
      setAnchorPoint(null)
    }
  }

  const inspectedShape = shapes[selectedIdx] ?? shapes[shapes.length - 1] ?? null
  const geojsonOutput = useMemo(
    () => JSON.stringify(shapesToGeoJSON(shapes), null, 2),
    [shapes]
  )
  const activeToolDoc = TOOL_DOCS.find((d) => d.id === (mode === 'geofence' ? 'polygon' : mode))
  const reactSnippet = mode === 'geofence' ? GEOFENCE_SNIPPET : (activeToolDoc?.code ?? '')
  const reactTitle = mode === 'geofence' ? 'isPointInShape.ts' : `${activeToolDoc?.name ?? 'PolygonTool'}.tsx`

  function summarizeShape(s: AnyShape): string {
    switch (s.type) {
      case 'polygon':
        return formatArea(s.areaSqMeters, areaUnit)
      case 'rectangle':
        return formatArea(s.areaSqMeters, areaUnit)
      case 'circle':
        return `r = ${formatDistance(s.radiusMeters, distanceUnit)}`
      case 'path':
        return formatDistance(s.lengthMeters, distanceUnit)
      case 'point':
        return `${s.position.lat.toFixed(3)}, ${s.position.lng.toFixed(3)}`
    }
  }

  return (
    <section id="playground" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Interactive Workbench</span>
            <h2>Try every tool live — no API key needed</h2>
          </div>
          <p className="section-sub">
            Draw directly on the simulated map canvas to test vertex snapping, live measurements, geofence containment, and GeoJSON serialization.
          </p>
        </div>

        <div className="workbench">
          {/* Canvas Column */}
          <div className="workbench-map-col">
            <div className="wb-toolbar">
              <div className="wb-tools" role="toolbar" aria-label="Interactive tools">
                {(['polygon', 'rectangle', 'circle', 'path', 'point'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`wb-btn ${mode === t ? 'active' : ''}`}
                    aria-pressed={mode === t}
                    onClick={() => switchMode(t)}
                  >
                    <ShapeIcon kind={t} />
                    <span>{t.charAt(0).toUpperCase() + t.slice(1)}</span>
                  </button>
                ))}
                <span className="wb-sep" />
                <button
                  type="button"
                  className={`wb-btn ${mode === 'geofence' ? 'active' : ''}`}
                  aria-pressed={mode === 'geofence'}
                  onClick={() => switchMode('geofence')}
                >
                  <CrosshairIcon />
                  <span>Test Point</span>
                </button>
              </div>

              <div className="wb-actions">
                <button
                  type="button"
                  className="wb-ghost-btn"
                  onClick={() => {
                    setShapes(SAMPLE_SHAPES)
                    setSelectedIdx(SAMPLE_SHAPES.length - 1)
                    setTestPoint(null)
                    clearDraft()
                  }}
                >
                  Sample
                </button>
                <button
                  type="button"
                  className="wb-ghost-btn danger"
                  onClick={() => {
                    setShapes([])
                    setSelectedIdx(-1)
                    setTestPoint(null)
                    clearDraft()
                  }}
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="wb-hint-bar">
              <span className={notice ? 'wb-notice' : 'wb-hint-text'} role="status" aria-live="polite">
                {notice || MODE_HINTS[mode]}
              </span>
              <code className={`wb-coords ${cursor ? '' : 'idle'}`}>
                {cursor ? `${cursor.lat.toFixed(4)}, ${cursor.lng.toFixed(4)}` : '——.————, ——.————'}
              </code>
            </div>

            <div className="wb-canvas-wrap">
              <div className="wb-map-badge">Interactive Vector Map Preview</div>
              <div className="wb-scale-bar">
                <span />
                500 m
              </div>

              <svg
                ref={svgRef}
                viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
                className="wb-svg"
                role="img"
                aria-label="Interactive vector map canvas for drawing polygons, rectangles, circles, paths, points, and testing geofence containment"
                onClick={handleCanvasClick}
                onDoubleClick={handleDoubleClick}
                onContextMenu={handleRightClick}
                onMouseMove={(e) => {
                  const pos = getSvgCoords(e)
                  if (pos) setCursor(pos.latLng)
                }}
                onMouseLeave={() => setCursor(null)}
              >
                <title>Interactive Google Maps Drawing &amp; Geofencing Playground</title>
                {/* Cartographic vector map backdrop */}
                <rect width={VIEW_WIDTH} height={VIEW_HEIGHT} fill="#f4f6f8" />
                <path
                  d="M0,338 Q165,292 340,342 T680,295 L680,420 L0,420 Z"
                  fill="#dbeafe"
                />
                <path
                  d="M0,342 Q165,296 340,346 T680,299"
                  fill="none"
                  stroke="#bfdbfe"
                  strokeWidth="2"
                />

                {/* City blocks & parks */}
                <rect x="44" y="42" width="138" height="94" rx="10" fill="#dcfce7" />
                <rect x="462" y="54" width="150" height="80" rx="10" fill="#dcfce7" />
                <rect x="230" y="50" width="170" height="88" rx="6" fill="#eef1f5" />
                <rect x="225" y="176" width="185" height="72" rx="6" fill="#eef1f5" />
                <rect x="45" y="176" width="135" height="70" rx="6" fill="#eef1f5" />
                <rect x="465" y="176" width="155" height="76" rx="6" fill="#eef1f5" />

                {/* Subtle grid lines */}
                {Array.from({ length: 11 }).map((_, i) => (
                  <line
                    key={`v-${i}`}
                    x1={(i + 1) * (VIEW_WIDTH / 12)}
                    y1={0}
                    x2={(i + 1) * (VIEW_WIDTH / 12)}
                    y2={VIEW_HEIGHT}
                    stroke="#e9edf2"
                    strokeWidth="1"
                  />
                ))}
                {Array.from({ length: 6 }).map((_, i) => (
                  <line
                    key={`h-${i}`}
                    x1={0}
                    y1={(i + 1) * (VIEW_HEIGHT / 7)}
                    x2={VIEW_WIDTH}
                    y2={(i + 1) * (VIEW_HEIGHT / 7)}
                    stroke="#e9edf2"
                    strokeWidth="1"
                  />
                ))}

                {/* Arterial roads */}
                <path
                  d="M0,158 L680,144 M0,264 L680,278 M202,0 L188,420 M436,0 L452,420"
                  stroke="#ffffff"
                  strokeWidth="7"
                  fill="none"
                />
                <path
                  d="M0,158 L680,144 M0,264 L680,278 M202,0 L188,420 M436,0 L452,420"
                  stroke="#dfe4ea"
                  strokeWidth="1"
                  fill="none"
                />

                {/* Subtle street & landmark labels */}
                <text x="112" y="94" fill="#64748b" fontSize="10" textAnchor="middle" fontFamily="Inter, sans-serif">
                  Central Park
                </text>
                <text x="537" y="98" fill="#64748b" fontSize="10" textAnchor="middle" fontFamily="Inter, sans-serif">
                  Botanical Garden
                </text>
                <text x="318" y="147" fill="#94a3b8" fontSize="9.5" textAnchor="middle" fontFamily="Inter, sans-serif">
                  Market Ave
                </text>
                <text x="540" y="376" fill="#60a5fa" fontSize="10" textAnchor="middle" fontFamily="Inter, sans-serif">
                  Vishwamitri River
                </text>

                {/* Completed shapes */}
                {shapes.map((shape, idx) => {
                  const isSel = idx === selectedIdx
                  if (shape.type === 'polygon') {
                    const pts = shape.positions
                      .map((p) => {
                        const c = latLngToSvg(p)
                        return `${c.x},${c.y}`
                      })
                      .join(' ')
                    return (
                      <polygon
                        key={`s-${idx}`}
                        points={pts}
                        fill={isSel ? 'rgba(37, 99, 235, 0.22)' : 'rgba(37, 99, 235, 0.14)'}
                        stroke="#2563EB"
                        strokeWidth={isSel ? 2.5 : 2}
                      />
                    )
                  }
                  if (shape.type === 'rectangle') {
                    const nw = latLngToSvg({ lat: shape.bounds.north, lng: shape.bounds.west })
                    const se = latLngToSvg({ lat: shape.bounds.south, lng: shape.bounds.east })
                    return (
                      <rect
                        key={`s-${idx}`}
                        x={Math.min(nw.x, se.x)}
                        y={Math.min(nw.y, se.y)}
                        width={Math.abs(se.x - nw.x)}
                        height={Math.abs(se.y - nw.y)}
                        fill={isSel ? 'rgba(124, 58, 237, 0.22)' : 'rgba(124, 58, 237, 0.14)'}
                        stroke="#7C3AED"
                        strokeWidth={isSel ? 2.5 : 2}
                      />
                    )
                  }
                  if (shape.type === 'circle') {
                    const c = latLngToSvg(shape.center)
                    const edge = latLngToSvg({
                      lat: shape.center.lat,
                      lng:
                        shape.center.lng +
                        shape.radiusMeters / 111320 / Math.cos((shape.center.lat * Math.PI) / 180),
                    })
                    const rPx = Math.abs(edge.x - c.x)
                    return (
                      <circle
                        key={`s-${idx}`}
                        cx={c.x}
                        cy={c.y}
                        r={Math.max(rPx, 2)}
                        fill={isSel ? 'rgba(220, 38, 38, 0.2)' : 'rgba(220, 38, 38, 0.13)'}
                        stroke="#DC2626"
                        strokeWidth={isSel ? 2.5 : 2}
                      />
                    )
                  }
                  if (shape.type === 'path') {
                    const pts = shape.positions
                      .map((p) => {
                        const c = latLngToSvg(p)
                        return `${c.x},${c.y}`
                      })
                      .join(' ')
                    return (
                      <polyline
                        key={`s-${idx}`}
                        points={pts}
                        fill="none"
                        stroke="#16A34A"
                        strokeWidth={isSel ? 3 : 2.5}
                      />
                    )
                  }
                  if (shape.type === 'point') {
                    const c = latLngToSvg(shape.position)
                    return (
                      <circle
                        key={`s-${idx}`}
                        cx={c.x}
                        cy={c.y}
                        r="6"
                        fill="#0f172a"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                    )
                  }
                  return null
                })}

                {/* Active Polygon / Path Draft */}
                {(mode === 'polygon' || mode === 'path') && draftVertices.length > 0 && (
                  <g>
                    {mode === 'polygon' && draftVertices.length >= 2 && cursor && (
                      <polygon
                        points={[...draftVertices, nearStart ? draftVertices[0]! : cursor]
                          .map((p) => {
                            const c = latLngToSvg(p)
                            return `${c.x},${c.y}`
                          })
                          .join(' ')}
                        fill="rgba(37, 99, 235, 0.08)"
                      />
                    )}
                    <polyline
                      points={draftVertices
                        .map((p) => {
                          const c = latLngToSvg(p)
                          return `${c.x},${c.y}`
                        })
                        .join(' ')}
                      fill="none"
                      stroke={mode === 'polygon' ? '#2563EB' : '#16A34A'}
                      strokeWidth="2"
                    />
                    {cursor && (
                      <>
                        <line
                          x1={latLngToSvg(draftVertices[draftVertices.length - 1]!).x}
                          y1={latLngToSvg(draftVertices[draftVertices.length - 1]!).y}
                          x2={latLngToSvg(nearStart ? draftVertices[0]! : cursor).x}
                          y2={latLngToSvg(nearStart ? draftVertices[0]! : cursor).y}
                          stroke={mode === 'polygon' ? '#2563EB' : '#16A34A'}
                          strokeWidth="2"
                          strokeDasharray="5 4"
                        />
                        {mode === 'polygon' && draftVertices.length >= 2 && (
                          <line
                            x1={latLngToSvg(nearStart ? draftVertices[0]! : cursor).x}
                            y1={latLngToSvg(nearStart ? draftVertices[0]! : cursor).y}
                            x2={latLngToSvg(draftVertices[0]!).x}
                            y2={latLngToSvg(draftVertices[0]!).y}
                            stroke="#2563EB"
                            strokeWidth="1.5"
                            strokeDasharray="5 4"
                          />
                        )}
                      </>
                    )}
                    {draftVertices.map((v, i) => {
                      const c = latLngToSvg(v)
                      const isStart = i === 0
                      return (
                        <circle
                          key={`v-${i}`}
                          cx={c.x}
                          cy={c.y}
                          r={isStart ? (nearStart ? 8 : 6) : 4.5}
                          fill={isStart && nearStart ? '#10B981' : isStart ? '#ffffff' : '#2563EB'}
                          stroke={isStart && nearStart ? '#ffffff' : isStart ? '#2563EB' : '#ffffff'}
                          strokeWidth="2.5"
                        />
                      )
                    })}
                  </g>
                )}

                {/* Active Rectangle Draft */}
                {mode === 'rectangle' && anchorPoint && cursor && (() => {
                  const a = latLngToSvg(anchorPoint)
                  const b = latLngToSvg(cursor)
                  return (
                    <g>
                      <rect
                        x={Math.min(a.x, b.x)}
                        y={Math.min(a.y, b.y)}
                        width={Math.abs(b.x - a.x)}
                        height={Math.abs(b.y - a.y)}
                        fill="rgba(124, 58, 237, 0.1)"
                        stroke="#7C3AED"
                        strokeWidth="2"
                        strokeDasharray="5 4"
                      />
                      <circle cx={a.x} cy={a.y} r="5.5" fill="#ffffff" stroke="#7C3AED" strokeWidth="2.5" />
                    </g>
                  )
                })()}

                {/* Active Circle Draft */}
                {mode === 'circle' && anchorPoint && cursor && (() => {
                  const a = latLngToSvg(anchorPoint)
                  const b = latLngToSvg(cursor)
                  const rPx = Math.hypot(b.x - a.x, b.y - a.y)
                  return (
                    <g>
                      <circle
                        cx={a.x}
                        cy={a.y}
                        r={Math.max(rPx, 2)}
                        fill="rgba(220, 38, 38, 0.1)"
                        stroke="#DC2626"
                        strokeWidth="2"
                        strokeDasharray="5 4"
                      />
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="#DC2626"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                      />
                      <circle cx={a.x} cy={a.y} r="5.5" fill="#ffffff" stroke="#DC2626" strokeWidth="2.5" />
                    </g>
                  )
                })()}

                {/* Geofence Test Pin */}
                {testPoint && (() => {
                  const p = latLngToSvg(testPoint.point)
                  const color = testPoint.inside ? '#15803D' : '#B91C1C'
                  return (
                    <g>
                      <circle cx={p.x} cy={p.y} r="10" fill={color} fillOpacity="0.16" />
                      <circle cx={p.x} cy={p.y} r="5" fill={color} stroke="#ffffff" strokeWidth="2" />
                    </g>
                  )
                })()}
              </svg>
            </div>
          </div>

          {/* Right Inspector Column */}
          <aside className="workbench-inspector">
            <div className="ins-block">
              <div className="ins-head">
                <span className="ins-label">Shapes ({shapes.length})</span>
                <span className="ins-count">click to inspect</span>
              </div>

              {shapes.length > 0 ? (
                <ul className="ins-shape-list">
                  {shapes.map((s, idx) => (
                    <li
                      key={idx}
                      className={`ins-shape-item ${idx === selectedIdx ? 'selected' : ''}`}
                    >
                      <button
                        type="button"
                        className="ins-shape-pick"
                        onClick={() => setSelectedIdx(idx)}
                      >
                        <span
                          className="ins-shape-dot"
                          style={{ background: SHAPE_COLORS[s.type] }}
                        />
                        <span className="ins-shape-type">{s.type}</span>
                        <span className="ins-shape-val">{summarizeShape(s)}</span>
                      </button>
                      <button
                        type="button"
                        className="ins-shape-del"
                        aria-label={`Remove ${s.type}`}
                        onClick={() => removeShape(idx)}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="ins-empty">Draw a shape on the map to inspect measurements.</div>
              )}

              {inspectedShape && (
                <dl className="ins-kv" style={{ marginTop: 10 }}>
                  {inspectedShape.type === 'polygon' && (
                    <>
                      <div className="ins-row">
                        <dt>Area</dt>
                        <dd>{formatArea(inspectedShape.areaSqMeters, areaUnit)}</dd>
                      </div>
                      <div className="ins-row">
                        <dt>Perimeter</dt>
                        <dd>{formatDistance(inspectedShape.perimeterMeters, distanceUnit)}</dd>
                      </div>
                      <div className="ins-row">
                        <dt>Vertices</dt>
                        <dd>{inspectedShape.positions.length}</dd>
                      </div>
                    </>
                  )}
                  {inspectedShape.type === 'rectangle' && (
                    <div className="ins-row">
                      <dt>Area</dt>
                      <dd>{formatArea(inspectedShape.areaSqMeters, areaUnit)}</dd>
                    </div>
                  )}
                  {inspectedShape.type === 'circle' && (
                    <>
                      <div className="ins-row">
                        <dt>Radius</dt>
                        <dd>{formatDistance(inspectedShape.radiusMeters, distanceUnit)}</dd>
                      </div>
                      <div className="ins-row">
                        <dt>Area</dt>
                        <dd>{formatArea(inspectedShape.areaSqMeters, areaUnit)}</dd>
                      </div>
                    </>
                  )}
                  {inspectedShape.type === 'path' && (
                    <>
                      <div className="ins-row">
                        <dt>Length</dt>
                        <dd>{formatDistance(inspectedShape.lengthMeters, distanceUnit)}</dd>
                      </div>
                      <div className="ins-row">
                        <dt>Waypoints</dt>
                        <dd>{inspectedShape.positions.length}</dd>
                      </div>
                    </>
                  )}
                  {inspectedShape.type === 'point' && (
                    <div className="ins-row">
                      <dt>Lat / Lng</dt>
                      <dd>
                        {inspectedShape.position.lat.toFixed(4)}, {inspectedShape.position.lng.toFixed(4)}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              {testPoint && (
                <div className={`ins-fence ${testPoint.inside ? 'inside' : 'outside'}`} role="status" aria-live="polite">
                  {testPoint.inside ? 'Point is INSIDE an area shape' : 'Point is OUTSIDE all area shapes'}
                </div>
              )}
            </div>

            <div className="ins-block">
              <div className="ins-unit-row">
                <span>Distance</span>
                <div className="seg-group">
                  {(['meters', 'kilometers', 'feet', 'miles'] as Units[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      className={distanceUnit === u ? 'active' : ''}
                      onClick={() => setDistanceUnit(u)}
                    >
                      {u === 'meters' ? 'm' : u === 'kilometers' ? 'km' : u === 'feet' ? 'ft' : 'mi'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="ins-unit-row" style={{ marginTop: 8 }}>
                <span>Area</span>
                <div className="seg-group">
                  {(['sqm', 'sqft', 'hectares', 'acres'] as AreaUnits[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      className={areaUnit === u ? 'active' : ''}
                      onClick={() => setAreaUnit(u)}
                    >
                      {u === 'sqm' ? 'm²' : u === 'sqft' ? 'ft²' : u === 'hectares' ? 'ha' : 'ac'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="ins-block ins-code-block">
              <div className="ins-tabs" role="tablist" aria-label="Inspector code view">
                <button
                  type="button"
                  role="tab"
                  aria-selected={inspectorTab === 'geojson'}
                  className={inspectorTab === 'geojson' ? 'active' : ''}
                  onClick={() => setInspectorTab('geojson')}
                >
                  Live GeoJSON ({shapes.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={inspectorTab === 'code'}
                  className={inspectorTab === 'code' ? 'active' : ''}
                  onClick={() => setInspectorTab('code')}
                >
                  React Code
                </button>
              </div>
              {inspectorTab === 'geojson' ? (
                <CodeBlock
                  code={geojsonOutput}
                  language="json"
                  title="FeatureCollection"
                  maxHeight={260}
                />
              ) : (
                <CodeBlock
                  code={reactSnippet}
                  language={mode === 'geofence' ? 'ts' : 'tsx'}
                  title={reactTitle}
                  maxHeight={260}
                />
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
