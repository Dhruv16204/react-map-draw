export type PropRow = {
  name: string
  type: string
  defaultVal: string
  description: string
}

export type ToolDoc = {
  id: 'polygon' | 'rectangle' | 'circle' | 'path' | 'point' | 'shapelayer' | 'mapprovider'
  name: string
  tagline: string
  description: string
  code: string
  props: PropRow[]
}

export const INSTALL_COMMANDS = {
  npm: 'npm install react-map-draw',
  pnpm: 'pnpm add react-map-draw',
  yarn: 'yarn add react-map-draw',
}

export const QUICK_START_CODE = `import { useState } from 'react'
import { GoogleMap, LoadScript } from '@react-google-maps/api'
import {
  MapProvider,
  ShapeLayer,
  PolygonTool,
  isPointInShape,
  fitMapToShapes,
  formatArea,
} from 'react-map-draw'
import type { AnyShape } from 'react-map-draw'

const CENTER = { lat: 22.3072, lng: 73.1812 }

export function App() {
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [shapes, setShapes] = useState<AnyShape[]>([])

  return (
    <LoadScript googleMapsApiKey="YOUR_API_KEY" libraries={['geometry']}>
      <GoogleMap
        mapContainerStyle={{ width: '100%', height: '500px' }}
        center={CENTER}
        zoom={13}
        onLoad={setMap}
      >
        {map && (
          <MapProvider map={map}>
            <ShapeLayer shapes={shapes} />

            <PolygonTool
              editable
              onComplete={(shape) => {
                setShapes((prev) => [...prev, shape])
                console.log('Area:', formatArea(shape.areaSqMeters, 'hectares'))
                console.log('Inside?', isPointInShape(CENTER, shape))
                fitMapToShapes(map, [shape])
              }}
            />
          </MapProvider>
        )}
      </GoogleMap>
    </LoadScript>
  )
}`

export const TOOL_DOCS: ToolDoc[] = [
  {
    id: 'polygon',
    name: 'PolygonTool',
    tagline: 'Closed areas with self-intersection checks & snap-to-close',
    description:
      'Click to place vertices with a live dashed preview and translucent fill. Click the highlighted green start vertex or double-click to close. Automatically guards against self-intersecting edges without discarding your draft.',
    code: `<PolygonTool
  editable
  strokeColor="#2563EB"
  fillColor="#2563EB"
  fillOpacity={0.2}
  onComplete={(shape) => {
    console.log('Area:', shape.areaSqMeters, 'm²')
    console.log('Perimeter:', shape.perimeterMeters, 'm')
    console.log('Vertices:', shape.positions)
  }}
  onChange={(positions) => console.log('Vertices:', positions.length)}
  onSelfIntersection={() => console.warn('Edges cannot cross')}
/>`,
    props: [
      { name: 'onComplete', type: '(shape: PolygonShape) => void', defaultVal: '—', description: 'Fired when the polygon closes with area, perimeter, and vertices.' },
      { name: 'onChange', type: '(positions: LatLng[]) => void', defaultVal: '—', description: 'Fired on vertex add, undo, cancel, or post-completion drag edit.' },
      { name: 'onSelfIntersection', type: '() => void', defaultVal: '—', description: 'Fired when closing would create crossing edges.' },
      { name: 'editable', type: 'boolean', defaultVal: 'false', description: 'Allow dragging/inserting vertices after completion.' },
      { name: 'initialPositions', type: 'LatLng[]', defaultVal: '—', description: 'Render an existing polygon immediately for editing.' },
      { name: 'minVertices', type: 'number', defaultVal: '3', description: 'Minimum vertices required before closing.' },
      { name: 'closeThresholdMeters', type: 'number', defaultVal: '50', description: 'Base snap-to-close radius around the first vertex.' },
      { name: 'strokeColor / fillColor', type: 'string', defaultVal: "'#2563EB'", description: 'Polygon border and fill hex color.' },
      { name: 'strokeOpacity / fillOpacity', type: 'number', defaultVal: '1 / 0.2', description: 'Opacity values from 0 to 1.' },
      { name: 'strokeWeight', type: 'number', defaultVal: '2', description: 'Border width in pixels.' },
    ],
  },
  {
    id: 'rectangle',
    name: 'RectangleTool',
    tagline: 'Two-click bounding boxes with live area sizing',
    description:
      'Click the first corner, move the cursor for a live preview, and click the opposite corner to complete. Supports initialBounds for reloading saved bounding boxes.',
    code: `<RectangleTool
  editable
  strokeColor="#7C3AED"
  fillColor="#7C3AED"
  onComplete={(shape) => {
    console.log('Bounds:', shape.bounds)
    console.log('Area:', shape.areaSqMeters, 'm²')
  }}
  onChange={(bounds) => console.log('Updated bounds:', bounds.toJSON())}
/>`,
    props: [
      { name: 'onComplete', type: '(shape: RectangleShape) => void', defaultVal: '—', description: 'Fired on the second corner click with bounds and geodesic area.' },
      { name: 'onChange', type: '(bounds: google.maps.LatLngBounds) => void', defaultVal: '—', description: 'Fired during live sizing and post-completion resize/move.' },
      { name: 'editable', type: 'boolean', defaultVal: 'false', description: 'Allow resizing/dragging edges after completion.' },
      { name: 'multiple', type: 'boolean', defaultVal: 'false', description: 'Continue drawing new rectangles after each completion.' },
      { name: 'initialBounds', type: "RectangleShape['bounds']", defaultVal: '—', description: 'Pre-render a saved rectangle for editing.' },
      { name: 'strokeColor / fillColor', type: 'string', defaultVal: "'#7C3AED'", description: 'Rectangle border and fill hex color.' },
      { name: 'strokeOpacity / fillOpacity', type: 'number', defaultVal: '0.9 / 0.15', description: 'Opacity values from 0 to 1.' },
      { name: 'strokeWeight', type: 'number', defaultVal: '2', description: 'Border width in pixels.' },
    ],
  },
  {
    id: 'circle',
    name: 'CircleTool',
    tagline: 'Center + radius zone drawing with dashed guide line',
    description:
      'First click places the center anchor; moving the mouse previews the radius with a dashed guide line; second click completes the circle and returns center, radiusMeters, and areaSqMeters.',
    code: `<CircleTool
  editable
  strokeColor="#DC2626"
  fillColor="#DC2626"
  onComplete={(shape) => {
    console.log('Center:', shape.center)
    console.log('Radius:', shape.radiusMeters, 'm')
    console.log('Area:', shape.areaSqMeters, 'm²')
  }}
  onChange={(center, radiusMeters) => console.log(center, radiusMeters)}
/>`,
    props: [
      { name: 'onComplete', type: '(shape: CircleShape) => void', defaultVal: '—', description: 'Fired on radius click with center, radiusMeters, and area.' },
      { name: 'onChange', type: '(center: LatLng, radiusMeters: number) => void', defaultVal: '—', description: 'Fired while sizing and when dragging/resizing an editable circle.' },
      { name: 'editable', type: 'boolean', defaultVal: 'false', description: 'Allow moving center or dragging radius handles after completion.' },
      { name: 'multiple', type: 'boolean', defaultVal: 'false', description: 'Continue drawing new circles after each completion.' },
      { name: 'initialCenter', type: 'LatLng', defaultVal: '—', description: 'Pre-render a circle center (use with initialRadius).' },
      { name: 'initialRadius', type: 'number', defaultVal: '—', description: 'Pre-render radius in meters.' },
      { name: 'strokeColor / fillColor', type: 'string', defaultVal: "'#DC2626'", description: 'Circle border and fill hex color.' },
      { name: 'strokeOpacity / fillOpacity', type: 'number', defaultVal: '0.9 / 0.15', description: 'Opacity values from 0 to 1.' },
      { name: 'strokeWeight', type: 'number', defaultVal: '2', description: 'Border width in pixels.' },
    ],
  },
  {
    id: 'path',
    name: 'PathTool',
    tagline: 'Multi-point straight-line geodesic polylines',
    description:
      'Click to add waypoints and double-click to finish. Measures geodesic straight-line distance between vertices (ideal for cables, fences, trails, and aerial measurement).',
    code: `<PathTool
  editable
  strokeColor="#16A34A"
  onComplete={(shape) => {
    console.log('Length:', shape.lengthMeters, 'm')
    console.log('Positions:', shape.positions)
  }}
  onChange={(positions, lengthMeters) => console.log(positions.length, lengthMeters)}
/>`,
    props: [
      { name: 'onComplete', type: '(shape: PathShape) => void', defaultVal: '—', description: 'Fired on double-click with positions and geodesic lengthMeters.' },
      { name: 'onChange', type: '(positions: LatLng[], lengthMeters: number) => void', defaultVal: '—', description: 'Fired on vertex add, undo, cancel, or edit.' },
      { name: 'editable', type: 'boolean', defaultVal: 'false', description: 'Allow dragging vertices after completion.' },
      { name: 'initialPositions', type: 'LatLng[]', defaultVal: '—', description: 'Pre-render a polyline for editing.' },
      { name: 'strokeColor', type: 'string', defaultVal: "'#16A34A'", description: 'Line color.' },
      { name: 'strokeWeight', type: 'number', defaultVal: '3', description: 'Line thickness in pixels.' },
      { name: 'strokeOpacity', type: 'number', defaultVal: '0.9', description: 'Line opacity from 0 to 1.' },
    ],
  },
  {
    id: 'point',
    name: 'PointTool',
    tagline: 'Single-click coordinate picker with optional marker',
    description:
      'Click anywhere on the map to place or move a marker and receive plain { lat, lng } coordinates.',
    code: `<PointTool
  cursor="crosshair"
  showMarker
  onSelect={(point) => {
    console.log('Selected:', point.lat, point.lng)
  }}
/>`,
    props: [
      { name: 'onSelect', type: '(point: LatLng) => void', defaultVal: 'Required', description: 'Called with { lat, lng } whenever the map is clicked.' },
      { name: 'cursor', type: 'string', defaultVal: "'crosshair'", description: 'CSS cursor shown while active.' },
      { name: 'showMarker', type: 'boolean', defaultVal: 'true', description: 'Displays a marker at the selected coordinate.' },
      { name: 'markerOptions', type: 'google.maps.MarkerOptions', defaultVal: '—', description: 'Optional Google Maps marker styling overrides.' },
    ],
  },
  {
    id: 'shapelayer',
    name: 'ShapeLayer',
    tagline: 'Declaratively display saved AnyShape[] overlays',
    description:
      'Renders persisted Point, Path, Polygon, Rectangle, and Circle shapes on the map without writing imperative Google Maps overlay boilerplate.',
    code: `<ShapeLayer
  shapes={savedShapes}
  onShapeClick={(shape, index) => {
    console.log('Clicked shape #' + index, shape)
  }}
/>`,
    props: [
      { name: 'shapes', type: 'AnyShape[]', defaultVal: 'Required', description: 'Array of shapes to render on the map.' },
      { name: 'clickable', type: 'boolean', defaultVal: 'false', description: 'Make overlays clickable (auto-enabled when onShapeClick is set).' },
      { name: 'onShapeClick', type: '(shape: AnyShape, index: number) => void', defaultVal: '—', description: 'Callback fired when a rendered shape is clicked.' },
      { name: 'style', type: 'ShapeLayerStyle', defaultVal: '—', description: 'Optional strokeColor, fillColor, opacity, and weight overrides.' },
    ],
  },
  {
    id: 'mapprovider',
    name: 'MapProvider',
    tagline: 'Context wrapper sharing the Google Map instance',
    description:
      'Required root provider that connects all drawing tools and ShapeLayer to your google.maps.Map instance.',
    code: `<MapProvider map={mapInstance} mode={mode} onModeChange={setMode}>
  <ShapeLayer shapes={shapes} />
  {mode === 'polygon' && <PolygonTool editable onComplete={handleComplete} />}
</MapProvider>`,
    props: [
      { name: 'map', type: 'google.maps.Map', defaultVal: 'Required', description: 'The initialized Google Maps instance.' },
      { name: 'mode', type: 'DrawingMode', defaultVal: "'none'", description: 'Optional active mode exposed via useMapContext().' },
      { name: 'onModeChange', type: '(mode: DrawingMode) => void', defaultVal: '—', description: 'Callback triggered when setMode() is called from context.' },
      { name: 'children', type: 'ReactNode', defaultVal: 'Required', description: 'Tools and ShapeLayer components.' },
    ],
  },
]

export const GEOFENCE_CODE = `import {
  isPointInShape,
  isPointInPolygon,
  isPointInCircle,
  isPointInRectangle,
  getShapeBounds,
  fitMapToShapes,
  circleToPolygon,
  computeCentroid,
  hasSelfIntersection,
} from 'react-map-draw'

// Works uniformly on PolygonShape, RectangleShape, or CircleShape
const inside = isPointInShape({ lat: 22.31, lng: 73.18 }, anyAreaShape)

// Convert a circle into a 64-vertex polygon ring for PostGIS / GeoJSON
const ring = circleToPolygon(circle.center, circle.radiusMeters, 64)

// Zoom & pan the map to frame saved shapes
fitMapToShapes(map, savedShapes, 48)
const bounds = getShapeBounds(polygonShape)`

export const GEOJSON_CODE = `import {
  shapeToGeoJSON,
  shapesToGeoJSON,
  geoJSONToShape,
  geoJSONToShapes,
  geoJSONToLatLngs,
} from 'react-map-draw'

// 1. Export shapes to a standard GeoJSON FeatureCollection
const featureCollection = shapesToGeoJSON(shapes)
await fetch('/api/zones', {
  method: 'POST',
  body: JSON.stringify(featureCollection),
})

// 2. Restore typed AnyShape[] (preserving Circle radius & Rectangle bounds)
const loadedGeoJSON = await fetch('/api/zones').then((r) => r.json())
const restoredShapes = geoJSONToShapes(loadedGeoJSON)`

export const UNITS_HOOKS_CODE = `import {
  convertDistance,
  convertArea,
  formatDistance,
  formatArea,
  isMapsLoaded,
  isGeometryLoaded,
  useUndoRedo,
  useMapContext,
} from 'react-map-draw'

// Unit conversions
formatDistance(2450, 'kilometers')   // "2.45 km"
formatArea(15000, 'hectares')        // "1.50 ha"
convertDistance(1000, 'miles')       // 0.621371
convertArea(4046.86, 'acres')        // ~1.00

// Runtime guards
if (isMapsLoaded() && isGeometryLoaded()) {
  // safe to mount tools or call geometry functions
}

// Generic Undo/Redo hook (supports Ctrl+Z / Ctrl+Shift+Z)
const { state, push, undo, redo, canUndo, canRedo, reset } = useUndoRedo([])`

export const TYPES_CODE = `export type LatLng = { lat: number; lng: number }

export type Units = 'meters' | 'kilometers' | 'feet' | 'miles'
export type AreaUnits = 'sqm' | 'sqft' | 'hectares' | 'acres'

export type ShapeType = 'point' | 'path' | 'polygon' | 'rectangle' | 'circle'
export type DrawingMode = ShapeType | 'none'

export type PointShape = { type: 'point'; position: LatLng }
export type PathShape = { type: 'path'; positions: LatLng[]; lengthMeters: number }
export type PolygonShape = {
  type: 'polygon'
  positions: LatLng[]
  areaSqMeters: number
  perimeterMeters: number
}
export type RectangleShape = {
  type: 'rectangle'
  bounds: { north: number; south: number; east: number; west: number }
  areaSqMeters: number
}
export type CircleShape = {
  type: 'circle'
  center: LatLng
  radiusMeters: number
  areaSqMeters: number
}

export type AreaShape = PolygonShape | RectangleShape | CircleShape
export type AnyShape = PointShape | PathShape | AreaShape`

export type ComparisonItem = {
  aspect: string
  legacy: string
  modern: string
}

export type FaqItem = {
  question: string
  answer: string
}

export const WHY_REPLACE_ITEMS: ComparisonItem[] = [
  {
    aspect: 'API & Lifecycle',
    legacy: 'Deprecated imperative google.maps.drawing.DrawingManager requiring manual event listeners and overlay cleanup.',
    modern: 'Declarative React components (<PolygonTool />, <RectangleTool />, <CircleTool />, <PathTool />, <PointTool />) with automatic mount/unmount cleanup.',
  },
  {
    aspect: 'State & Storage',
    legacy: 'Imperative Google Maps overlay instances tied to map references and difficult to persist directly.',
    modern: 'Plain serializable { lat, lng } discriminated-union objects (AnyShape) ready for React state, Redux, Zustand, or PostgreSQL/JSON.',
  },
  {
    aspect: 'GeoJSON & Spatial Math',
    legacy: 'Requires custom glue code to export rectangles/circles to GeoJSON or run point-in-shape geofence checks.',
    modern: 'Built-in shapesToGeoJSON / geoJSONToShapes round-trip plus isPointInShape, circleToPolygon, fitMapToShapes, and unit formatters.',
  },
  {
    aspect: 'UX & Safety Guards',
    legacy: 'No built-in self-intersection prevention, keyboard undo, or runtime geometry library checks.',
    modern: 'Self-intersection detection on polygons, Ctrl+Z / Backspace / Right-click / Escape shortcuts, and isMapsLoaded() / isGeometryLoaded() guards.',
  },
]

export const VIS_GL_CODE = `import { Map, useMap } from '@vis.gl/react-google-maps'
import { MapProvider, ShapeLayer, CircleTool, isPointInShape } from 'react-map-draw'

function ZoneEditor({ shapes, onAdd }) {
  const map = useMap()
  if (!map) return null

  return (
    <MapProvider map={map}>
      <ShapeLayer shapes={shapes} />
      <CircleTool editable onComplete={onAdd} />
    </MapProvider>
  )
}`

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why use react-map-draw instead of Google Maps DrawingManager?',
    answer:
      'Google deprecated the native Drawing library in the Google Maps JavaScript API. react-map-draw replaces DrawingManager with declarative React components (PolygonTool, RectangleTool, CircleTool, PathTool, PointTool), TypeScript discriminated-union shapes, self-intersection protection, built-in Undo/Cancel shortcuts, GeoJSON export/import, and geofencing helpers.',
  },
  {
    question: 'Does react-map-draw work with @react-google-maps/api and @vis.gl/react-google-maps?',
    answer:
      'Yes. MapProvider accepts any google.maps.Map instance, so it integrates cleanly with @react-google-maps/api (via onLoad), @vis.gl/react-google-maps (via useMap()), or a vanilla google.maps.Map container with libraries=geometry loaded.',
  },
  {
    question: 'Does react-map-draw have any runtime dependencies or support React 19?',
    answer:
      'react-map-draw has zero runtime dependencies and declares React 18 and React 19 as peer dependencies, shipping tree-shakeable ESM, CJS, and strict TypeScript declarations.',
  },
  {
    question: 'How does GeoJSON export and import handle circles and rectangles?',
    answer:
      'shapeToGeoJSON and shapesToGeoJSON serialize every shape to standard GeoJSON Geometry and FeatureCollection objects while preserving shape metadata so geoJSONToShape and geoJSONToShapes can restore typed CircleShape (center + radiusMeters) and RectangleShape (bounds) instances cleanly.',
  },
  {
    question: 'Can I check if a coordinate or driver location is inside a drawn zone?',
    answer:
      'Yes. Call isPointInShape(point, shape) for any PolygonShape, RectangleShape, or CircleShape—or use isPointInPolygon, isPointInRectangle, and isPointInCircle directly.',
  },
]
