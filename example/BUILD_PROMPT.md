# react-google-map-tools — Full Build Prompt

Paste this entire file into Claude Code (or any AI IDE) and say:
"Build this entire npm package exactly as specified."

---

## Project Goal

Build a production-ready npm package called `react-google-map-tools`.
It is a React toolkit for Google Maps — drawing, geometry, measurement, and geofencing.
It replaces the deprecated Google Maps DrawingManager.

**Zero runtime dependencies. Only peer deps (React + google.maps global).**

---

## Exact folder structure to create

```
react-google-map-tools/
├── package.json
├── tsconfig.json
├── tsup.config.ts
├── vitest.config.ts
├── .eslintrc.cjs
├── .gitignore
└── src/
    ├── index.ts
    ├── context/
    │   └── MapContext.tsx
    ├── hooks/
    │   └── useUndoRedo.ts
    ├── tools/
    │   ├── PointTool.tsx
    │   ├── MultiPointTool.tsx
    │   ├── DistanceTool.tsx
    │   ├── PathTool.tsx
    │   ├── PolygonTool.tsx
    │   ├── RectangleTool.tsx
    │   ├── CircleTool.tsx
    │   └── GeofenceTool.tsx
    ├── utils/
    │   ├── index.ts
    │   ├── guards.ts
    │   ├── units.ts
    │   ├── geometry.ts
    │   └── geojson.ts
    ├── types/
    │   └── index.ts
    └── tests/
        ├── setup.ts
        ├── geometry.test.ts
        ├── units.test.ts
        └── geojson.test.ts
```

---

## FILE: package.json

```json
{
  "name": "react-google-map-tools",
  "version": "0.1.0",
  "description": "A production-ready React toolkit for Google Maps drawing, geometry, measurement, and geofencing",
  "type": "module",
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js",
      "require": "./dist/index.cjs"
    }
  },
  "files": ["dist"],
  "scripts": {
    "build": "tsup",
    "build:watch": "tsup --watch",
    "type-check": "tsc --noEmit",
    "lint": "eslint src --ext .ts,.tsx",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "prepublishOnly": "npm run type-check && npm run test && npm run build"
  },
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-dom": ">=18.0.0"
  },
  "devDependencies": {
    "@types/google.maps": "^3.55.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@typescript-eslint/eslint-plugin": "^7.0.0",
    "@typescript-eslint/parser": "^7.0.0",
    "@vitejs/plugin-react": "^4.3.0",
    "@vitest/coverage-v8": "^1.6.0",
    "eslint": "^8.57.0",
    "eslint-plugin-react": "^7.34.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "jsdom": "^24.1.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "tsup": "^8.1.0",
    "typescript": "^5.4.0",
    "vitest": "^1.6.0"
  },
  "keywords": ["react", "google-maps", "drawing", "polygon", "geometry", "geofencing", "measurement", "maps"],
  "license": "MIT"
}
```

---

## FILE: tsup.config.ts

```ts
import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  treeshake: true,
  minify: false,
  external: ['react', 'react-dom'],
})
```

---

## FILE: tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "exactOptionalPropertyTypes": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "dist",
    "rootDir": "src",
    "skipLibCheck": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "example"]
}
```

---

## FILE: vitest.config.ts

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/tests/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      exclude: ['src/tests/**', 'src/index.ts'],
    },
  },
})
```

---

## FILE: .eslintrc.cjs

```js
module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint', 'react', 'react-hooks'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
  ],
  parserOptions: {
    ecmaVersion: 2020,
  },
  settings: { react: { version: 'detect' } },
  rules: {
    'react/react-in-jsx-scope': 'off',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'no-console': ['warn', { allow: ['warn', 'error'] }],
  },
}
```

---

## FILE: .gitignore

```
node_modules
dist
coverage
*.tsbuildinfo
.env
.env.local
```

---

## FILE: src/types/index.ts

```ts
export type LatLng = {
  lat: number
  lng: number
}

export type Units = 'meters' | 'kilometers' | 'feet' | 'miles'
export type AreaUnits = 'sqm' | 'sqft' | 'hectares' | 'acres'

export type ShapeType = 'point' | 'multipoint' | 'path' | 'polygon' | 'rectangle' | 'circle'
export type DrawingMode = ShapeType | 'none'

export type PointShape = {
  type: 'point'
  position: LatLng
}

export type MultiPointShape = {
  type: 'multipoint'
  positions: LatLng[]
}

export type PathShape = {
  type: 'path'
  positions: LatLng[]
  lengthMeters: number
}

export type PolygonShape = {
  type: 'polygon'
  positions: LatLng[]
  areaSqMeters: number
  perimeterMeters: number
}

export type RectangleShape = {
  type: 'rectangle'
  bounds: {
    north: number
    south: number
    east: number
    west: number
  }
  areaSqMeters: number
}

export type CircleShape = {
  type: 'circle'
  center: LatLng
  radiusMeters: number
  areaSqMeters: number
}

export type AnyShape =
  | PointShape
  | MultiPointShape
  | PathShape
  | PolygonShape
  | RectangleShape
  | CircleShape

export type MapToolsErrorCode =
  | 'MAPS_NOT_LOADED'
  | 'GEOMETRY_NOT_LOADED'
  | 'SELF_INTERSECTION'
  | 'INVALID_SHAPE'

export class MapToolsError extends Error {
  constructor(
    public readonly code: MapToolsErrorCode,
    message: string
  ) {
    super(message)
    this.name = 'MapToolsError'
  }
}
```

---

## FILE: src/utils/guards.ts

```ts
import { MapToolsError } from '../types'

export function assertMapsLoaded(): void {
  if (typeof window === 'undefined' || !window.google?.maps) {
    throw new MapToolsError(
      'MAPS_NOT_LOADED',
      '[react-google-map-tools] Google Maps JavaScript API is not loaded. ' +
        'Make sure you load the script before mounting any tool.'
    )
  }
}

export function assertGeometryLoaded(): void {
  assertMapsLoaded()
  if (!window.google.maps.geometry) {
    throw new MapToolsError(
      'GEOMETRY_NOT_LOADED',
      '[react-google-map-tools] Google Maps geometry library is not loaded. ' +
        'Add &libraries=geometry to your Maps script URL.\n' +
        'Example: https://maps.googleapis.com/maps/api/js?key=YOUR_KEY&libraries=geometry'
    )
  }
}

export function isMapsLoaded(): boolean {
  return typeof window !== 'undefined' && !!window.google?.maps
}

export function isGeometryLoaded(): boolean {
  return isMapsLoaded() && !!window.google.maps.geometry
}
```

---

## FILE: src/utils/units.ts

```ts
import type { Units, AreaUnits } from '../types'

const DISTANCE_FACTORS: Record<Units, number> = {
  meters: 1,
  kilometers: 0.001,
  feet: 3.28084,
  miles: 0.000621371,
}

const AREA_FACTORS: Record<AreaUnits, number> = {
  sqm: 1,
  sqft: 10.7639,
  hectares: 0.0001,
  acres: 0.000247105,
}

export function convertDistance(meters: number, to: Units): number {
  return meters * DISTANCE_FACTORS[to]
}

export function convertArea(sqMeters: number, to: AreaUnits): number {
  return sqMeters * AREA_FACTORS[to]
}

export function formatDistance(meters: number, unit: Units, decimals = 2): string {
  const value = convertDistance(meters, unit)
  const labels: Record<Units, string> = {
    meters: 'm', kilometers: 'km', feet: 'ft', miles: 'mi',
  }
  return `${value.toFixed(decimals)} ${labels[unit]}`
}

export function formatArea(sqMeters: number, unit: AreaUnits, decimals = 2): string {
  const value = convertArea(sqMeters, unit)
  const labels: Record<AreaUnits, string> = {
    sqm: 'm²', sqft: 'ft²', hectares: 'ha', acres: 'ac',
  }
  return `${value.toFixed(decimals)} ${labels[unit]}`
}
```

---

## FILE: src/utils/geometry.ts

```ts
import type { LatLng } from '../types'
import { assertGeometryLoaded } from './guards'

export function toGoogleLatLng(point: LatLng): google.maps.LatLng {
  return new google.maps.LatLng(point.lat, point.lng)
}

export function fromGoogleLatLng(point: google.maps.LatLng): LatLng {
  return { lat: point.lat(), lng: point.lng() }
}

export function computeDistance(a: LatLng, b: LatLng): number {
  assertGeometryLoaded()
  return google.maps.geometry.spherical.computeDistanceBetween(
    toGoogleLatLng(a),
    toGoogleLatLng(b)
  )
}

export function computePathLength(positions: LatLng[]): number {
  assertGeometryLoaded()
  return google.maps.geometry.spherical.computeLength(positions.map(toGoogleLatLng))
}

export function computePolygonArea(positions: LatLng[]): number {
  assertGeometryLoaded()
  return Math.abs(google.maps.geometry.spherical.computeArea(positions.map(toGoogleLatLng)))
}

export function computePolygonPerimeter(positions: LatLng[]): number {
  if (positions.length < 2) return 0
  return computePathLength([...positions, positions[0]!])
}

export function computeCircleArea(radiusMeters: number): number {
  return Math.PI * radiusMeters * radiusMeters
}

export function computeCentroid(positions: LatLng[]): LatLng {
  const lat = positions.reduce((s, p) => s + p.lat, 0) / positions.length
  const lng = positions.reduce((s, p) => s + p.lng, 0) / positions.length
  return { lat, lng }
}

export function isPointInPolygon(point: LatLng, polygonPositions: LatLng[]): boolean {
  assertGeometryLoaded()
  const poly = new google.maps.Polygon({ paths: polygonPositions.map(toGoogleLatLng) })
  return google.maps.geometry.poly.containsLocation(toGoogleLatLng(point), poly)
}

export function hasSelfIntersection(positions: LatLng[]): boolean {
  if (positions.length < 4) return false

  function direction(a: LatLng, b: LatLng, c: LatLng): number {
    return (c.lng - a.lng) * (b.lat - a.lat) - (b.lng - a.lng) * (c.lat - a.lat)
  }

  function segmentsIntersect(p1: LatLng, p2: LatLng, p3: LatLng, p4: LatLng): boolean {
    const d1 = direction(p3, p4, p1)
    const d2 = direction(p3, p4, p2)
    const d3 = direction(p1, p2, p3)
    const d4 = direction(p1, p2, p4)
    return (
      ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
      ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))
    )
  }

  const n = positions.length
  for (let i = 0; i < n; i++) {
    const a = positions[i]!
    const b = positions[(i + 1) % n]!
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue
      const c = positions[j]!
      const d = positions[(j + 1) % n]!
      if (segmentsIntersect(a, b, c, d)) return true
    }
  }
  return false
}

export function computeRectangleArea(bounds: google.maps.LatLngBounds): number {
  assertGeometryLoaded()
  const ne = bounds.getNorthEast()
  const sw = bounds.getSouthWest()
  const nw = new google.maps.LatLng(ne.lat(), sw.lng())
  const width = google.maps.geometry.spherical.computeDistanceBetween(nw, ne)
  const height = google.maps.geometry.spherical.computeDistanceBetween(nw, sw)
  return width * height
}
```

---

## FILE: src/utils/geojson.ts

```ts
import type { LatLng, AnyShape } from '../types'

type GeoJSONFeature = {
  type: 'Feature'
  geometry:
    | { type: 'Point'; coordinates: [number, number] }
    | { type: 'MultiPoint'; coordinates: [number, number][] }
    | { type: 'LineString'; coordinates: [number, number][] }
    | { type: 'Polygon'; coordinates: [number, number][][] }
  properties: Record<string, unknown>
}

type GeoJSONFeatureCollection = {
  type: 'FeatureCollection'
  features: GeoJSONFeature[]
}

function latLngToCoord(p: LatLng): [number, number] {
  return [p.lng, p.lat]
}

function coordToLatLng(c: [number, number]): LatLng {
  return { lat: c[1], lng: c[0] }
}

export function shapeToGeoJSON(shape: AnyShape): GeoJSONFeature {
  switch (shape.type) {
    case 'point':
      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: latLngToCoord(shape.position) },
        properties: { shapeType: 'point' },
      }
    case 'multipoint':
      return {
        type: 'Feature',
        geometry: { type: 'MultiPoint', coordinates: shape.positions.map(latLngToCoord) },
        properties: { shapeType: 'multipoint' },
      }
    case 'path':
      return {
        type: 'Feature',
        geometry: { type: 'LineString', coordinates: shape.positions.map(latLngToCoord) },
        properties: { shapeType: 'path', lengthMeters: shape.lengthMeters },
      }
    case 'polygon':
      return {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [[...shape.positions.map(latLngToCoord), latLngToCoord(shape.positions[0]!)]],
        },
        properties: {
          shapeType: 'polygon',
          areaSqMeters: shape.areaSqMeters,
          perimeterMeters: shape.perimeterMeters,
        },
      }
    case 'rectangle': {
      const { north, south, east, west } = shape.bounds
      const coords: [number, number][] = [
        [west, north], [east, north], [east, south], [west, south], [west, north],
      ]
      return {
        type: 'Feature',
        geometry: { type: 'Polygon', coordinates: [coords] },
        properties: { shapeType: 'rectangle', areaSqMeters: shape.areaSqMeters, ...shape.bounds },
      }
    }
    case 'circle':
      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: latLngToCoord(shape.center) },
        properties: {
          shapeType: 'circle',
          radiusMeters: shape.radiusMeters,
          areaSqMeters: shape.areaSqMeters,
        },
      }
  }
}

export function shapesToGeoJSON(shapes: AnyShape[]): GeoJSONFeatureCollection {
  return { type: 'FeatureCollection', features: shapes.map(shapeToGeoJSON) }
}

export function geoJSONToLatLngs(feature: GeoJSONFeature): LatLng[] {
  const { geometry } = feature
  switch (geometry.type) {
    case 'Point': return [coordToLatLng(geometry.coordinates)]
    case 'MultiPoint': return geometry.coordinates.map(coordToLatLng)
    case 'LineString': return geometry.coordinates.map(coordToLatLng)
    case 'Polygon': {
      const ring = geometry.coordinates[0] ?? []
      return ring.slice(0, -1).map(coordToLatLng)
    }
  }
}
```

---

## FILE: src/utils/index.ts

```ts
export * from './guards'
export * from './units'
export * from './geometry'
export * from './geojson'
```

---

## FILE: src/context/MapContext.tsx

```tsx
import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { DrawingMode } from '../types'
import { assertMapsLoaded } from '../utils/guards'

type MapContextValue = {
  map: google.maps.Map
  mode: DrawingMode
  setMode: (mode: DrawingMode) => void
}

const MapContext = createContext<MapContextValue | null>(null)

type MapProviderProps = {
  map: google.maps.Map
  mode?: DrawingMode
  onModeChange?: (mode: DrawingMode) => void
  children: ReactNode
}

export function MapProvider({ map, mode = 'none', onModeChange, children }: MapProviderProps) {
  assertMapsLoaded()
  const value = useMemo<MapContextValue>(
    () => ({ map, mode, setMode: (m) => onModeChange?.(m) }),
    [map, mode, onModeChange]
  )
  return <MapContext.Provider value={value}>{children}</MapContext.Provider>
}

export function useMapContext(): MapContextValue {
  const ctx = useContext(MapContext)
  if (!ctx) {
    throw new Error(
      '[react-google-map-tools] useMapContext must be used inside a <MapProvider>. ' +
        'Wrap your tool components with <MapProvider map={map}>.'
    )
  }
  return ctx
}
```

---

## FILE: src/hooks/useUndoRedo.ts

```ts
import { useState, useCallback, useEffect } from 'react'

type UseUndoRedoOptions = {
  enableKeyboard?: boolean
}

type UseUndoRedoReturn<T> = {
  state: T
  push: (next: T) => void
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
  reset: (initial: T) => void
}

export function useUndoRedo<T>(
  initial: T,
  { enableKeyboard = true }: UseUndoRedoOptions = {}
): UseUndoRedoReturn<T> {
  const [history, setHistory] = useState<T[]>([initial])
  const [cursor, setCursor] = useState(0)

  const push = useCallback((next: T) => {
    setHistory((h) => [...h.slice(0, cursor + 1), next])
    setCursor((c) => c + 1)
  }, [cursor])

  const undo = useCallback(() => setCursor((c) => Math.max(0, c - 1)), [])
  const redo = useCallback(() => {
    setHistory((h) => {
      setCursor((c) => Math.min(c + 1, h.length - 1))
      return h
    })
  }, [])

  const reset = useCallback((next: T) => {
    setHistory([next])
    setCursor(0)
  }, [])

  useEffect(() => {
    if (!enableKeyboard) return
    function handleKeyDown(e: KeyboardEvent) {
      const isUndo = (e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey
      const isRedo = (e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey
      if (isUndo) { e.preventDefault(); undo() }
      else if (isRedo) { e.preventDefault(); redo() }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [enableKeyboard, undo, redo])

  return {
    state: history[cursor] ?? initial,
    push, undo, redo, reset,
    canUndo: cursor > 0,
    canRedo: cursor < history.length - 1,
  }
}
```

---

## FILE: src/tools/PointTool.tsx

```tsx
import { useEffect } from 'react'
import { useMapContext } from '../context/MapContext'
import type { LatLng } from '../types'
import { fromGoogleLatLng } from '../utils/geometry'

type PointToolProps = {
  onSelect: (point: LatLng) => void
  cursor?: string
}

export function PointTool({ onSelect, cursor = 'crosshair' }: PointToolProps) {
  const { map } = useMapContext()

  useEffect(() => {
    map.setOptions({ draggableCursor: cursor })
    const listener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return
      onSelect(fromGoogleLatLng(e.latLng))
    })
    return () => {
      map.setOptions({ draggableCursor: '' })
      google.maps.event.removeListener(listener)
    }
  }, [map, cursor, onSelect])

  return null
}
```

---

## FILE: src/tools/MultiPointTool.tsx

```tsx
import { useEffect, useRef } from 'react'
import { useMapContext } from '../context/MapContext'
import type { LatLng } from '../types'
import { fromGoogleLatLng, toGoogleLatLng } from '../utils/geometry'

type MultiPointToolProps = {
  onChange: (points: LatLng[]) => void
  initialPoints?: LatLng[]
  markerOptions?: google.maps.MarkerOptions
}

export function MultiPointTool({ onChange, initialPoints = [], markerOptions }: MultiPointToolProps) {
  const { map } = useMapContext()
  const markersRef = useRef<google.maps.Marker[]>([])
  const pointsRef = useRef<LatLng[]>([...initialPoints])

  function buildMarker(position: LatLng, index: number): google.maps.Marker {
    const marker = new google.maps.Marker({
      position: toGoogleLatLng(position),
      map,
      cursor: 'pointer',
      ...markerOptions,
    })
    marker.addListener('click', () => {
      marker.setMap(null)
      google.maps.event.clearInstanceListeners(marker)
      markersRef.current.splice(index, 1)
      pointsRef.current.splice(index, 1)
      // Re-bind click listeners with updated indices
      markersRef.current.forEach((m, i) => {
        google.maps.event.clearInstanceListeners(m)
        m.addListener('click', () => {
          m.setMap(null)
          markersRef.current.splice(i, 1)
          pointsRef.current.splice(i, 1)
          onChange([...pointsRef.current])
        })
      })
      onChange([...pointsRef.current])
    })
    return marker
  }

  useEffect(() => {
    map.setOptions({ draggableCursor: 'crosshair' })
    initialPoints.forEach((p, i) => markersRef.current.push(buildMarker(p, i)))

    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return
      const point = fromGoogleLatLng(e.latLng)
      const index = pointsRef.current.length
      pointsRef.current.push(point)
      markersRef.current.push(buildMarker(point, index))
      onChange([...pointsRef.current])
    })

    return () => {
      map.setOptions({ draggableCursor: '' })
      google.maps.event.removeListener(clickListener)
      markersRef.current.forEach((m) => { m.setMap(null); google.maps.event.clearInstanceListeners(m) })
      markersRef.current = []
      pointsRef.current = []
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  return null
}
```

---

## FILE: src/tools/DistanceTool.tsx

```tsx
import { useEffect, useRef } from 'react'
import { useMapContext } from '../context/MapContext'
import type { LatLng, Units } from '../types'
import { fromGoogleLatLng, toGoogleLatLng, computeDistance } from '../utils/geometry'
import { convertDistance } from '../utils/units'

type DistanceToolProps = {
  onMeasure?: (distanceMeters: number, converted: number, unit: Units) => void
  units?: Units
  strokeColor?: string
}

export function DistanceTool({ onMeasure, units = 'meters', strokeColor = '#D97706' }: DistanceToolProps) {
  const { map } = useMapContext()
  const firstPointRef = useRef<LatLng | null>(null)
  const lineRef = useRef<google.maps.Polyline | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])

  useEffect(() => {
    map.setOptions({ draggableCursor: 'crosshair' })

    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return

      const marker = new google.maps.Marker({
        position: e.latLng, map,
        icon: { path: google.maps.SymbolPath.CIRCLE, scale: 6, fillColor: strokeColor, fillOpacity: 1, strokeWeight: 2, strokeColor: '#ffffff' },
      })
      markersRef.current.push(marker)

      if (!firstPointRef.current) {
        firstPointRef.current = fromGoogleLatLng(e.latLng)
      } else {
        const second = fromGoogleLatLng(e.latLng)
        const distanceMeters = computeDistance(firstPointRef.current, second)
        onMeasure?.(distanceMeters, convertDistance(distanceMeters, units), units)
        lineRef.current = new google.maps.Polyline({
          path: [toGoogleLatLng(firstPointRef.current), toGoogleLatLng(second)],
          map, strokeColor, strokeWeight: 2, strokeOpacity: 0.9, geodesic: true,
        })
        firstPointRef.current = null
      }
    })

    return () => {
      map.setOptions({ draggableCursor: '' })
      google.maps.event.removeListener(clickListener)
      lineRef.current?.setMap(null)
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current = []
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, units])

  return null
}
```

---

## FILE: src/tools/PathTool.tsx

```tsx
import { useEffect, useRef, useCallback } from 'react'
import { useMapContext } from '../context/MapContext'
import type { LatLng, PathShape } from '../types'
import { fromGoogleLatLng, toGoogleLatLng, computePathLength } from '../utils/geometry'

type PathToolProps = {
  onComplete?: (shape: PathShape) => void
  onChange?: (positions: LatLng[], lengthMeters: number) => void
  editable?: boolean
  initialPositions?: LatLng[]
  strokeColor?: string
  strokeWeight?: number
  strokeOpacity?: number
}

export function PathTool({
  onComplete, onChange, editable = false, initialPositions,
  strokeColor = '#16A34A', strokeWeight = 3, strokeOpacity = 0.9,
}: PathToolProps) {
  const { map } = useMapContext()
  const verticesRef = useRef<LatLng[]>(initialPositions ?? [])
  const polylineRef = useRef<google.maps.Polyline | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])
  const isCompleteRef = useRef(!!initialPositions?.length)

  const getPositions = useCallback((): LatLng[] => {
    const path = polylineRef.current?.getPath()
    if (!path) return []
    const out: LatLng[] = []
    path.forEach((ll) => out.push(fromGoogleLatLng(ll)))
    return out
  }, [])

  useEffect(() => {
    map.setOptions({ draggableCursor: 'crosshair' })

    if (initialPositions?.length) {
      const polyline = new google.maps.Polyline({
        path: initialPositions.map(toGoogleLatLng), map,
        strokeColor, strokeWeight, strokeOpacity, editable, geodesic: true,
      })
      polylineRef.current = polyline
      if (editable) {
        const notify = () => { const p = getPositions(); onChange?.(p, computePathLength(p)) }
        polyline.getPath().addListener('set_at', notify)
        polyline.getPath().addListener('insert_at', notify)
        polyline.getPath().addListener('remove_at', notify)
      }
      return () => { polyline.setMap(null); map.setOptions({ draggableCursor: '' }) }
    }

    const polyline = new google.maps.Polyline({ map, strokeColor, strokeWeight, strokeOpacity, geodesic: true })
    polylineRef.current = polyline

    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || isCompleteRef.current) return
      const point = fromGoogleLatLng(e.latLng)
      verticesRef.current.push(point)
      polyline.setPath(verticesRef.current.map(toGoogleLatLng))
      const marker = new google.maps.Marker({
        position: e.latLng, map,
        icon: { path: google.maps.SymbolPath.CIRCLE, scale: 4, fillColor: strokeColor, fillOpacity: 1, strokeWeight: 2, strokeColor: '#ffffff' },
      })
      markersRef.current.push(marker)
      const len = verticesRef.current.length > 1 ? computePathLength(verticesRef.current) : 0
      onChange?.([...verticesRef.current], len)
    })

    const dblClickListener = map.addListener('dblclick', (e: google.maps.MapMouseEvent) => {
      if (isCompleteRef.current) return
      e.stop?.()
      verticesRef.current.pop()
      markersRef.current[markersRef.current.length - 1]?.setMap(null)
      markersRef.current.pop()
      const positions = [...verticesRef.current]
      if (positions.length < 2) return
      isCompleteRef.current = true
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current = []
      if (editable) {
        polyline.setOptions({ editable: true })
        const notify = () => { const p = getPositions(); onChange?.(p, computePathLength(p)) }
        polyline.getPath().addListener('set_at', notify)
        polyline.getPath().addListener('insert_at', notify)
        polyline.getPath().addListener('remove_at', notify)
      }
      onComplete?.({ type: 'path', positions, lengthMeters: computePathLength(positions) })
    })

    return () => {
      map.setOptions({ draggableCursor: '' })
      google.maps.event.removeListener(clickListener)
      google.maps.event.removeListener(dblClickListener)
      polyline.setMap(null)
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current = []
      verticesRef.current = []
      isCompleteRef.current = false
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  return null
}
```

---

## FILE: src/tools/PolygonTool.tsx

```tsx
import { useEffect, useRef, useCallback } from 'react'
import { useMapContext } from '../context/MapContext'
import type { LatLng, PolygonShape } from '../types'
import { MapToolsError } from '../types'
import {
  fromGoogleLatLng, toGoogleLatLng,
  computePolygonArea, computePolygonPerimeter, hasSelfIntersection,
} from '../utils/geometry'

type PolygonToolProps = {
  onComplete?: (shape: PolygonShape) => void
  onChange?: (positions: LatLng[]) => void
  onSelfIntersection?: () => void
  minVertices?: number
  editable?: boolean
  initialPositions?: LatLng[]
  strokeColor?: string
  fillColor?: string
  strokeOpacity?: number
  fillOpacity?: number
  strokeWeight?: number
}

export function PolygonTool({
  onComplete, onChange, onSelfIntersection, minVertices = 3,
  editable = false, initialPositions,
  strokeColor = '#2563EB', fillColor = '#2563EB',
  strokeOpacity = 1, fillOpacity = 0.2, strokeWeight = 2,
}: PolygonToolProps) {
  const { map } = useMapContext()
  const verticesRef = useRef<LatLng[]>(initialPositions ?? [])
  const polygonRef = useRef<google.maps.Polygon | null>(null)
  const previewLineRef = useRef<google.maps.Polyline | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])
  const isCompleteRef = useRef(!!initialPositions?.length)

  const getPositions = useCallback((): LatLng[] => {
    const path = polygonRef.current?.getPath()
    if (!path) return []
    const out: LatLng[] = []
    path.forEach((ll) => out.push(fromGoogleLatLng(ll)))
    return out
  }, [])

  useEffect(() => {
    map.setOptions({ draggableCursor: 'crosshair' })

    if (initialPositions?.length) {
      const polygon = new google.maps.Polygon({
        paths: initialPositions.map(toGoogleLatLng), map,
        strokeColor, fillColor, strokeOpacity, fillOpacity, strokeWeight, editable, geodesic: true,
      })
      polygonRef.current = polygon
      if (editable) {
        const notify = () => onChange?.(getPositions())
        polygon.getPath().addListener('set_at', notify)
        polygon.getPath().addListener('insert_at', notify)
        polygon.getPath().addListener('remove_at', notify)
      }
      return () => { polygon.setMap(null); map.setOptions({ draggableCursor: '' }) }
    }

    const previewLine = new google.maps.Polyline({
      map, strokeColor, strokeOpacity: 0.8, strokeWeight: 2, geodesic: true,
    })
    previewLineRef.current = previewLine

    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || isCompleteRef.current) return
      const point = fromGoogleLatLng(e.latLng)
      verticesRef.current.push(point)
      previewLine.setPath(verticesRef.current.map(toGoogleLatLng))
      const marker = new google.maps.Marker({
        position: e.latLng, map,
        icon: { path: google.maps.SymbolPath.CIRCLE, scale: 5, fillColor: strokeColor, fillOpacity: 1, strokeWeight: 2, strokeColor: '#ffffff' },
      })
      markersRef.current.push(marker)
      onChange?.([...verticesRef.current])
    })

    const dblClickListener = map.addListener('dblclick', (e: google.maps.MapMouseEvent) => {
      if (isCompleteRef.current) return
      e.stop?.()
      verticesRef.current.pop()
      markersRef.current[markersRef.current.length - 1]?.setMap(null)
      markersRef.current.pop()
      const positions = [...verticesRef.current]
      if (positions.length < minVertices) return
      isCompleteRef.current = true
      previewLine.setMap(null)
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current = []

      if (hasSelfIntersection(positions)) {
        onSelfIntersection?.()
        throw new MapToolsError('SELF_INTERSECTION', 'Polygon has self-intersecting edges.')
      }

      const polygon = new google.maps.Polygon({
        paths: positions.map(toGoogleLatLng), map,
        strokeColor, fillColor, strokeOpacity, fillOpacity, strokeWeight, editable, geodesic: true,
      })
      polygonRef.current = polygon

      if (editable) {
        const notify = () => onChange?.(getPositions())
        polygon.getPath().addListener('set_at', notify)
        polygon.getPath().addListener('insert_at', notify)
        polygon.getPath().addListener('remove_at', notify)
      }

      onComplete?.({
        type: 'polygon', positions,
        areaSqMeters: computePolygonArea(positions),
        perimeterMeters: computePolygonPerimeter(positions),
      })
    })

    return () => {
      map.setOptions({ draggableCursor: '' })
      google.maps.event.removeListener(clickListener)
      google.maps.event.removeListener(dblClickListener)
      previewLine.setMap(null)
      polygonRef.current?.setMap(null)
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current = []
      verticesRef.current = []
      isCompleteRef.current = false
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  return null
}
```

---

## FILE: src/tools/RectangleTool.tsx

```tsx
import { useEffect, useRef } from 'react'
import { useMapContext } from '../context/MapContext'
import type { LatLng, RectangleShape } from '../types'
import { fromGoogleLatLng, computeRectangleArea } from '../utils/geometry'

type RectangleToolProps = {
  onComplete?: (shape: RectangleShape) => void
  onChange?: (bounds: google.maps.LatLngBounds) => void
  editable?: boolean
  strokeColor?: string
  fillColor?: string
  strokeOpacity?: number
  fillOpacity?: number
  strokeWeight?: number
}

export function RectangleTool({
  onComplete, onChange, editable = false,
  strokeColor = '#7C3AED', fillColor = '#7C3AED',
  strokeOpacity = 0.9, fillOpacity = 0.15, strokeWeight = 2,
}: RectangleToolProps) {
  const { map } = useMapContext()
  const rectRef = useRef<google.maps.Rectangle | null>(null)
  const firstCornerRef = useRef<LatLng | null>(null)
  const phaseRef = useRef<'idle' | 'corner-set'>('idle')

  useEffect(() => {
    map.setOptions({ draggableCursor: 'crosshair' })

    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return
      if (phaseRef.current === 'idle') {
        firstCornerRef.current = fromGoogleLatLng(e.latLng)
        phaseRef.current = 'corner-set'
        rectRef.current = new google.maps.Rectangle({
          bounds: new google.maps.LatLngBounds(e.latLng, e.latLng),
          map, strokeColor, fillColor, strokeOpacity, fillOpacity, strokeWeight,
        })
      } else if (phaseRef.current === 'corner-set' && firstCornerRef.current) {
        const second = fromGoogleLatLng(e.latLng)
        const first = firstCornerRef.current
        const bounds = new google.maps.LatLngBounds(
          { lat: Math.min(first.lat, second.lat), lng: Math.min(first.lng, second.lng) },
          { lat: Math.max(first.lat, second.lat), lng: Math.max(first.lng, second.lng) }
        )
        rectRef.current?.setBounds(bounds)
        rectRef.current?.setOptions({ editable })
        if (editable) rectRef.current?.addListener('bounds_changed', () => { const b = rectRef.current?.getBounds(); if (b) onChange?.(b) })
        const ne = bounds.getNorthEast()
        const sw = bounds.getSouthWest()
        onComplete?.({
          type: 'rectangle',
          bounds: { north: ne.lat(), south: sw.lat(), east: ne.lng(), west: sw.lng() },
          areaSqMeters: computeRectangleArea(bounds),
        })
        phaseRef.current = 'idle'
        firstCornerRef.current = null
      }
    })

    const moveListener = map.addListener('mousemove', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || phaseRef.current !== 'corner-set' || !firstCornerRef.current) return
      const first = firstCornerRef.current
      const second = fromGoogleLatLng(e.latLng)
      const bounds = new google.maps.LatLngBounds(
        { lat: Math.min(first.lat, second.lat), lng: Math.min(first.lng, second.lng) },
        { lat: Math.max(first.lat, second.lat), lng: Math.max(first.lng, second.lng) }
      )
      rectRef.current?.setBounds(bounds)
      onChange?.(bounds)
    })

    return () => {
      map.setOptions({ draggableCursor: '' })
      google.maps.event.removeListener(clickListener)
      google.maps.event.removeListener(moveListener)
      rectRef.current?.setMap(null)
      rectRef.current = null
      firstCornerRef.current = null
      phaseRef.current = 'idle'
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  return null
}
```

---

## FILE: src/tools/CircleTool.tsx

```tsx
import { useEffect, useRef } from 'react'
import { useMapContext } from '../context/MapContext'
import type { LatLng, CircleShape } from '../types'
import { fromGoogleLatLng, toGoogleLatLng, computeCircleArea, computeDistance } from '../utils/geometry'

type CircleToolProps = {
  onComplete?: (shape: CircleShape) => void
  onChange?: (center: LatLng, radiusMeters: number) => void
  editable?: boolean
  initialCenter?: LatLng
  initialRadius?: number
  strokeColor?: string
  fillColor?: string
  strokeOpacity?: number
  fillOpacity?: number
  strokeWeight?: number
}

export function CircleTool({
  onComplete, onChange, editable = false, initialCenter, initialRadius,
  strokeColor = '#DC2626', fillColor = '#DC2626',
  strokeOpacity = 0.9, fillOpacity = 0.15, strokeWeight = 2,
}: CircleToolProps) {
  const { map } = useMapContext()
  const circleRef = useRef<google.maps.Circle | null>(null)
  const centerRef = useRef<LatLng | null>(initialCenter ?? null)
  const phaseRef = useRef<'idle' | 'center-set'>(initialCenter ? 'center-set' : 'idle')

  useEffect(() => {
    map.setOptions({ draggableCursor: 'crosshair' })

    if (initialCenter && initialRadius != null) {
      const circle = new google.maps.Circle({
        center: toGoogleLatLng(initialCenter), radius: initialRadius, map,
        strokeColor, fillColor, strokeOpacity, fillOpacity, strokeWeight, editable,
      })
      circleRef.current = circle
      if (editable) {
        const notify = () => onChange?.(fromGoogleLatLng(circle.getCenter()!), circle.getRadius())
        circle.addListener('radius_changed', notify)
        circle.addListener('center_changed', notify)
      }
      return () => { circle.setMap(null); map.setOptions({ draggableCursor: '' }) }
    }

    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return
      if (phaseRef.current === 'idle') {
        centerRef.current = fromGoogleLatLng(e.latLng)
        phaseRef.current = 'center-set'
        circleRef.current = new google.maps.Circle({
          center: e.latLng, radius: 1, map,
          strokeColor, fillColor, strokeOpacity, fillOpacity, strokeWeight,
        })
      } else if (phaseRef.current === 'center-set' && centerRef.current) {
        const radiusMeters = computeDistance(centerRef.current, fromGoogleLatLng(e.latLng))
        circleRef.current!.setRadius(radiusMeters)
        circleRef.current!.setOptions({ editable })
        if (editable) circleRef.current!.addListener('radius_changed', () => onChange?.(fromGoogleLatLng(circleRef.current!.getCenter()!), circleRef.current!.getRadius()))
        onComplete?.({ type: 'circle', center: centerRef.current, radiusMeters, areaSqMeters: computeCircleArea(radiusMeters) })
        phaseRef.current = 'idle'
        centerRef.current = null
      }
    })

    const moveListener = map.addListener('mousemove', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || phaseRef.current !== 'center-set' || !centerRef.current) return
      const r = computeDistance(centerRef.current, fromGoogleLatLng(e.latLng))
      circleRef.current?.setRadius(Math.max(r, 1))
      onChange?.(centerRef.current, r)
    })

    return () => {
      map.setOptions({ draggableCursor: '' })
      google.maps.event.removeListener(clickListener)
      google.maps.event.removeListener(moveListener)
      circleRef.current?.setMap(null)
      circleRef.current = null
      centerRef.current = null
      phaseRef.current = 'idle'
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  return null
}
```

---

## FILE: src/tools/GeofenceTool.tsx

```tsx
import { useEffect, useRef, useCallback } from 'react'
import { useMapContext } from '../context/MapContext'
import type { LatLng, PolygonShape } from '../types'
import {
  fromGoogleLatLng, toGoogleLatLng,
  computePolygonArea, computePolygonPerimeter, isPointInPolygon,
} from '../utils/geometry'

export type GeofenceHelpers = {
  containsPoint: (point: LatLng) => boolean
  positions: LatLng[]
}

type GeofenceToolProps = {
  onComplete?: (shape: PolygonShape, helpers: GeofenceHelpers) => void
  onChange?: (positions: LatLng[]) => void
  editable?: boolean
  strokeColor?: string
  fillColor?: string
  strokeOpacity?: number
  fillOpacity?: number
  strokeWeight?: number
}

export function GeofenceTool({
  onComplete, onChange, editable = false,
  strokeColor = '#DC2626', fillColor = '#DC2626',
  strokeOpacity = 0.9, fillOpacity = 0.1, strokeWeight = 2,
}: GeofenceToolProps) {
  const { map } = useMapContext()
  const verticesRef = useRef<LatLng[]>([])
  const polygonRef = useRef<google.maps.Polygon | null>(null)
  const previewLineRef = useRef<google.maps.Polyline | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])
  const isCompleteRef = useRef(false)

  const getPositions = useCallback((): LatLng[] => {
    const path = polygonRef.current?.getPath()
    if (!path) return []
    const out: LatLng[] = []
    path.forEach((ll) => out.push(fromGoogleLatLng(ll)))
    return out
  }, [])

  useEffect(() => {
    map.setOptions({ draggableCursor: 'crosshair' })
    const previewLine = new google.maps.Polyline({ map, strokeColor, strokeWeight, strokeOpacity: 0.6, geodesic: true })
    previewLineRef.current = previewLine

    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || isCompleteRef.current) return
      const point = fromGoogleLatLng(e.latLng)
      verticesRef.current.push(point)
      previewLine.setPath(verticesRef.current.map(toGoogleLatLng))
      const marker = new google.maps.Marker({
        position: e.latLng, map,
        icon: { path: google.maps.SymbolPath.CIRCLE, scale: 4, fillColor: strokeColor, fillOpacity: 1, strokeWeight: 2, strokeColor: '#ffffff' },
      })
      markersRef.current.push(marker)
      onChange?.([...verticesRef.current])
    })

    const dblClickListener = map.addListener('dblclick', (e: google.maps.MapMouseEvent) => {
      if (isCompleteRef.current) return
      e.stop?.()
      verticesRef.current.pop()
      markersRef.current[markersRef.current.length - 1]?.setMap(null)
      markersRef.current.pop()
      const positions = [...verticesRef.current]
      if (positions.length < 3) return
      isCompleteRef.current = true
      previewLine.setMap(null)
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current = []

      const polygon = new google.maps.Polygon({
        paths: positions.map(toGoogleLatLng), map,
        strokeColor, fillColor, strokeOpacity, fillOpacity, strokeWeight, editable, geodesic: true,
      })
      polygonRef.current = polygon
      if (editable) {
        const notify = () => onChange?.(getPositions())
        polygon.getPath().addListener('set_at', notify)
        polygon.getPath().addListener('insert_at', notify)
        polygon.getPath().addListener('remove_at', notify)
      }

      const helpers: GeofenceHelpers = {
        containsPoint: (point) => isPointInPolygon(point, getPositions()),
        positions,
      }
      onComplete?.({ type: 'polygon', positions, areaSqMeters: computePolygonArea(positions), perimeterMeters: computePolygonPerimeter(positions) }, helpers)
    })

    return () => {
      map.setOptions({ draggableCursor: '' })
      google.maps.event.removeListener(clickListener)
      google.maps.event.removeListener(dblClickListener)
      previewLine.setMap(null)
      polygonRef.current?.setMap(null)
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current = []
      verticesRef.current = []
      isCompleteRef.current = false
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  return null
}
```

---

## FILE: src/index.ts

```ts
// Context
export { MapProvider, useMapContext } from './context/MapContext'

// Tools
export { PointTool } from './tools/PointTool'
export { MultiPointTool } from './tools/MultiPointTool'
export { DistanceTool } from './tools/DistanceTool'
export { PathTool } from './tools/PathTool'
export { PolygonTool } from './tools/PolygonTool'
export { RectangleTool } from './tools/RectangleTool'
export { CircleTool } from './tools/CircleTool'
export { GeofenceTool } from './tools/GeofenceTool'
export type { GeofenceHelpers } from './tools/GeofenceTool'

// Hooks
export { useUndoRedo } from './hooks/useUndoRedo'

// Utils
export { convertDistance, convertArea, formatDistance, formatArea } from './utils/units'
export {
  computeDistance, computePathLength, computePolygonArea, computePolygonPerimeter,
  computeCircleArea, computeCentroid, isPointInPolygon, hasSelfIntersection,
  toGoogleLatLng, fromGoogleLatLng,
} from './utils/geometry'
export { shapeToGeoJSON, shapesToGeoJSON, geoJSONToLatLngs } from './utils/geojson'
export { isMapsLoaded, isGeometryLoaded } from './utils/guards'

// Types
export type {
  LatLng, Units, AreaUnits, ShapeType, DrawingMode,
  PointShape, MultiPointShape, PathShape, PolygonShape,
  RectangleShape, CircleShape, AnyShape, MapToolsErrorCode,
} from './types'
export { MapToolsError } from './types'
```

---

## FILE: src/tests/setup.ts

```ts
import { vi } from 'vitest'

const mockLatLng = (lat: number, lng: number) => ({ lat: () => lat, lng: () => lng })
const mockLatLngBounds = (sw: { lat: number; lng: number }, ne: { lat: number; lng: number }) => ({
  getNorthEast: () => mockLatLng(ne.lat, ne.lng),
  getSouthWest: () => mockLatLng(sw.lat, sw.lng),
})
const mockMVCArray = (items: unknown[] = []) => ({
  addListener: vi.fn(() => ({ remove: vi.fn() })),
  forEach: (cb: (item: unknown, i: number) => void) => items.forEach(cb),
  getLength: () => items.length,
  getAt: (i: number) => items[i],
})

global.google = {
  maps: {
    LatLng: vi.fn().mockImplementation(mockLatLng),
    LatLngBounds: vi.fn().mockImplementation(mockLatLngBounds),
    Marker: vi.fn().mockImplementation(() => ({ setMap: vi.fn(), addListener: vi.fn() })),
    Polyline: vi.fn().mockImplementation(() => ({ setMap: vi.fn(), setPath: vi.fn(), setOptions: vi.fn(), getPath: vi.fn(() => mockMVCArray()), addListener: vi.fn() })),
    Polygon: vi.fn().mockImplementation(() => ({ setMap: vi.fn(), setOptions: vi.fn(), getPath: vi.fn(() => mockMVCArray()), addListener: vi.fn() })),
    Circle: vi.fn().mockImplementation(() => ({ setMap: vi.fn(), setRadius: vi.fn(), setOptions: vi.fn(), getRadius: vi.fn(() => 100), getCenter: vi.fn(() => mockLatLng(0, 0)), addListener: vi.fn() })),
    Rectangle: vi.fn().mockImplementation(() => ({ setMap: vi.fn(), setBounds: vi.fn(), setOptions: vi.fn(), getBounds: vi.fn(() => mockLatLngBounds({ lat: 0, lng: 0 }, { lat: 1, lng: 1 })), addListener: vi.fn() })),
    SymbolPath: { CIRCLE: 0 },
    event: { addListener: vi.fn(() => ({ remove: vi.fn() })), removeListener: vi.fn(), clearInstanceListeners: vi.fn() },
    geometry: {
      spherical: {
        computeDistanceBetween: vi.fn(() => 1000),
        computeArea: vi.fn(() => 5000),
        computeLength: vi.fn(() => 2000),
        computeHeading: vi.fn(() => 45),
      },
      poly: { containsLocation: vi.fn(() => true) },
    },
  },
} as unknown as typeof google
```

---

## FILE: src/tests/geometry.test.ts

```ts
import { describe, it, expect, vi } from 'vitest'
import {
  computeDistance, computePolygonArea, computeCircleArea,
  hasSelfIntersection, isPointInPolygon, toGoogleLatLng, fromGoogleLatLng,
} from '../utils/geometry'

describe('toGoogleLatLng / fromGoogleLatLng', () => {
  it('converts plain LatLng to google.maps.LatLng', () => {
    toGoogleLatLng({ lat: 22.3, lng: 73.1 })
    expect(google.maps.LatLng).toHaveBeenCalledWith(22.3, 73.1)
  })
  it('converts google.maps.LatLng to plain object', () => {
    const mock = { lat: () => 22.3, lng: () => 73.1 } as google.maps.LatLng
    expect(fromGoogleLatLng(mock)).toEqual({ lat: 22.3, lng: 73.1 })
  })
})

describe('computeDistance', () => {
  it('returns mocked distance', () => {
    vi.mocked(google.maps.geometry.spherical.computeDistanceBetween).mockReturnValue(500)
    expect(computeDistance({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBe(500)
  })
})

describe('computePolygonArea', () => {
  it('returns absolute area', () => {
    vi.mocked(google.maps.geometry.spherical.computeArea).mockReturnValue(-1200)
    expect(computePolygonArea([{ lat: 0, lng: 0 }, { lat: 1, lng: 0 }, { lat: 1, lng: 1 }])).toBe(1200)
  })
})

describe('computeCircleArea', () => {
  it('computes π * r²', () => {
    expect(computeCircleArea(100)).toBeCloseTo(Math.PI * 10000, 1)
  })
})

describe('hasSelfIntersection', () => {
  it('returns false for a simple rectangle', () => {
    expect(hasSelfIntersection([{ lat: 0, lng: 0 }, { lat: 1, lng: 0 }, { lat: 1, lng: 1 }, { lat: 0, lng: 1 }])).toBe(false)
  })
  it('returns true for a bowtie polygon', () => {
    expect(hasSelfIntersection([{ lat: 0, lng: 0 }, { lat: 1, lng: 1 }, { lat: 1, lng: 0 }, { lat: 0, lng: 1 }])).toBe(true)
  })
  it('returns false for a triangle', () => {
    expect(hasSelfIntersection([{ lat: 0, lng: 0 }, { lat: 1, lng: 0 }, { lat: 0.5, lng: 1 }])).toBe(false)
  })
})

describe('isPointInPolygon', () => {
  it('delegates to google.maps.geometry.poly.containsLocation', () => {
    vi.mocked(google.maps.geometry.poly.containsLocation).mockReturnValue(true)
    expect(isPointInPolygon({ lat: 0.5, lng: 0.5 }, [{ lat: 0, lng: 0 }, { lat: 1, lng: 0 }, { lat: 1, lng: 1 }])).toBe(true)
  })
})
```

---

## FILE: src/tests/units.test.ts

```ts
import { describe, it, expect } from 'vitest'
import { convertDistance, convertArea, formatDistance, formatArea } from '../utils/units'

describe('convertDistance', () => {
  it('meters → meters', () => expect(convertDistance(1000, 'meters')).toBe(1000))
  it('meters → km', () => expect(convertDistance(1000, 'kilometers')).toBeCloseTo(1))
  it('meters → miles', () => expect(convertDistance(1609.34, 'miles')).toBeCloseTo(1, 0))
  it('meters → feet', () => expect(convertDistance(1, 'feet')).toBeCloseTo(3.28084, 3))
})

describe('convertArea', () => {
  it('sqm → sqm', () => expect(convertArea(100, 'sqm')).toBe(100))
  it('sqm → hectares', () => expect(convertArea(10000, 'hectares')).toBeCloseTo(1))
  it('sqm → acres', () => expect(convertArea(4047, 'acres')).toBeCloseTo(1, 0))
})

describe('formatDistance', () => {
  it('formats meters', () => expect(formatDistance(100, 'meters')).toBe('100.00 m'))
  it('formats km', () => expect(formatDistance(2000, 'kilometers')).toBe('2.00 km'))
})

describe('formatArea', () => {
  it('formats sqm', () => expect(formatArea(500, 'sqm')).toBe('500.00 m²'))
  it('formats hectares', () => expect(formatArea(10000, 'hectares')).toBe('1.00 ha'))
})
```

---

## FILE: src/tests/geojson.test.ts

```ts
import { describe, it, expect } from 'vitest'
import { shapeToGeoJSON, shapesToGeoJSON, geoJSONToLatLngs } from '../utils/geojson'
import type { PolygonShape, PathShape, PointShape } from '../types'

const polygon: PolygonShape = {
  type: 'polygon',
  positions: [{ lat: 0, lng: 0 }, { lat: 1, lng: 0 }, { lat: 1, lng: 1 }],
  areaSqMeters: 5000, perimeterMeters: 3000,
}
const path: PathShape = { type: 'path', positions: [{ lat: 0, lng: 0 }, { lat: 1, lng: 1 }], lengthMeters: 1000 }
const point: PointShape = { type: 'point', position: { lat: 22.3, lng: 73.1 } }

describe('shapeToGeoJSON', () => {
  it('converts polygon to GeoJSON Feature', () => {
    const f = shapeToGeoJSON(polygon)
    expect(f.type).toBe('Feature')
    expect(f.geometry.type).toBe('Polygon')
  })
  it('closes the polygon ring', () => {
    const f = shapeToGeoJSON(polygon)
    if (f.geometry.type !== 'Polygon') return
    const ring = f.geometry.coordinates[0]!
    expect(ring[0]).toEqual(ring[ring.length - 1])
  })
  it('converts path to LineString', () => expect(shapeToGeoJSON(path).geometry.type).toBe('LineString'))
  it('converts point with [lng, lat] order', () => {
    const f = shapeToGeoJSON(point)
    if (f.geometry.type !== 'Point') return
    expect(f.geometry.coordinates).toEqual([73.1, 22.3])
  })
})

describe('shapesToGeoJSON', () => {
  it('returns FeatureCollection', () => {
    const fc = shapesToGeoJSON([polygon, path, point])
    expect(fc.type).toBe('FeatureCollection')
    expect(fc.features).toHaveLength(3)
  })
})

describe('geoJSONToLatLngs', () => {
  it('parses polygon dropping closing coord', () => {
    const latLngs = geoJSONToLatLngs(shapeToGeoJSON(polygon))
    expect(latLngs).toHaveLength(polygon.positions.length)
  })
  it('parses linestring', () => {
    expect(geoJSONToLatLngs(shapeToGeoJSON(path))).toHaveLength(2)
  })
})
```

---

## Commands to run after creating all files

```bash
npm install
npm test        # should show 27 tests passing
npm run build   # should produce dist/ with cjs + esm + types
```

## Expected test output
```
Test Files  3 passed (3)
Tests  27 passed (27)
```

## Expected build output
```
CJS dist/index.cjs     ~34 KB  ✓
ESM dist/index.js      ~33 KB  ✓
DTS dist/index.d.ts    ~12 KB  ✓
```

---

## How users will use this package

```tsx
import { MapProvider, PolygonTool, useUndoRedo } from 'react-google-map-tools'

function MyMap() {
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const { push, undo, canUndo } = useUndoRedo([])

  return (
    <LoadScript googleMapsApiKey="YOUR_KEY" libraries={["geometry"]}>
      <GoogleMap onLoad={setMap} mapContainerStyle={{ width: '100%', height: '500px' }}>
        {map && (
          <MapProvider map={map}>
            <PolygonTool
              editable
              onComplete={(shape) => {
                push(shape.positions)
                console.log('Area:', shape.areaSqMeters, 'm²')
              }}
            />
          </MapProvider>
        )}
      </GoogleMap>
    </LoadScript>
  )
}
```
