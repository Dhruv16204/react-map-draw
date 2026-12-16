# 🧠 Code Walkthrough — Understanding Every File

This guide explains what each file does, why it exists, and how the code works — line by line where it matters. Perfect for learning.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Config Files](#config-files)
- [Types — The Foundation](#types--the-foundation)
- [Utils — Pure Helper Functions](#utils--pure-helper-functions)
- [Context — Sharing the Map](#context--sharing-the-map)
- [Hooks — Reusable State Logic](#hooks--reusable-state-logic)
- [Tools — The Drawing Components](#tools--the-drawing-components)
- [Tests — Verifying Correctness](#tests--verifying-correctness)
- [Index — The Public API](#index--the-public-api)

---

## Project Overview

This package follows a clean layered architecture:

```
Types (data shapes)
  ↓
Utils (pure functions — no React)
  ↓
Context (React state sharing)
  ↓
Hooks (reusable React logic)
  ↓
Tools (React components that render nothing — they just control the map)
  ↓
index.ts (barrel export — the public API)
```

**Key design decision:** Every tool component returns `null` — they don't render any HTML. Instead, they use `useEffect` to attach Google Maps event listeners and manipulate the map directly. When the component unmounts, the cleanup function removes everything.

---

## Config Files

### `package.json`

The project manifest. Key things to understand:

```json
"type": "module"           // Uses ES modules (import/export), not CommonJS (require)
"main": "./dist/index.cjs" // Entry point for require() users (Node, older bundlers)
"module": "./dist/index.js" // Entry point for import users (modern bundlers)
"types": "./dist/index.d.ts" // TypeScript type definitions
"files": ["dist", "README.md"] // Published files included in the npm package
```

The `exports` field is the modern way to define entry points — it tells bundlers exactly which file to use based on how the package is imported.

### `tsconfig.json`

TypeScript compiler configuration:

```json
"strict": true                      // All strict type checks ON
"exactOptionalPropertyTypes": true  // Optional props must be T | undefined, not just T
"noUncheckedIndexedAccess": true    // array[i] returns T | undefined (prevents bugs!)
"moduleResolution": "bundler"       // Modern resolution that works with tsup
"jsx": "react-jsx"                  // Automatic JSX transform (no need to import React)
```

### `tsup.config.ts`

The build tool configuration:

```ts
entry: ['src/index.ts'],     // Single entry point
format: ['cjs', 'esm'],      // Output BOTH formats (supports all users)
dts: true,                    // Generate .d.ts type declaration files
external: ['react', 'react-dom'], // Don't bundle React (it's a peer dependency)
```

**Why tsup?** It's a zero-config TypeScript bundler built on esbuild. Much faster than Webpack/Rollup for library builds.

### `vitest.config.ts`

Test runner configuration:

```ts
environment: 'jsdom',                     // Simulates a browser (needed for DOM APIs)
globals: true,                            // describe/it/expect available without importing
setupFiles: ['./src/tests/setup.ts'],     // Mock Google Maps before every test
```

### `.eslintrc.cjs`

Linting rules. Notable:

```js
'react/react-in-jsx-scope': 'off'  // Not needed with React 17+ automatic JSX
```

---

## Types — The Foundation

### `src/types/index.ts`

This is the **data dictionary** of the entire package. Every shape, unit, and error is defined here.

#### LatLng — The basic building block

```ts
export type LatLng = {
  lat: number  // Latitude (-90 to 90)
  lng: number  // Longitude (-180 to 180)
}
```

This is a plain JavaScript object, NOT a `google.maps.LatLng` class. This is intentional — our types are framework-agnostic. The `toGoogleLatLng()` / `fromGoogleLatLng()` utils convert between the two.

#### Shape Types — Discriminated Unions

Each shape has a `type` field that uniquely identifies it:

```ts
type PointShape   = { type: 'point', position: LatLng }
type PathShape    = { type: 'path', positions: LatLng[], lengthMeters: number }
type PolygonShape = { type: 'polygon', positions: LatLng[], areaSqMeters: number, perimeterMeters: number }
// ... etc
```

The `AnyShape` union type lets you handle any shape with a `switch` on `shape.type`:

```ts
function handleShape(shape: AnyShape) {
  switch (shape.type) {
    case 'polygon': console.log(shape.areaSqMeters); break  // TypeScript knows it's PolygonShape!
    case 'circle':  console.log(shape.radiusMeters); break   // TypeScript knows it's CircleShape!
  }
}
```

This pattern is called a **discriminated union** — it's one of TypeScript's most powerful features.

#### MapToolsError — Custom error class

```ts
export class MapToolsError extends Error {
  constructor(public readonly code: MapToolsErrorCode, message: string) {
    super(message)
    this.name = 'MapToolsError'
  }
}
```

This extends the built-in `Error` class and adds a `code` property. This lets consumers catch errors by type:

```ts
try { /* draw polygon */ }
catch (e) {
  if (e instanceof MapToolsError && e.code === 'SELF_INTERSECTION') {
    alert('Your polygon edges are crossing!')
  }
}
```

---

## Utils — Pure Helper Functions

### `src/utils/guards.ts`

**Purpose:** Runtime safety checks. These functions verify that Google Maps is loaded before you try to use it.

```ts
export function assertMapsLoaded(): void {
  if (typeof window === 'undefined' || !window.google?.maps) {
    throw new MapToolsError('MAPS_NOT_LOADED', '...')
  }
}
```

**How it works:**
1. `typeof window === 'undefined'` — Checks if running on server (SSR). No window = no Google Maps.
2. `!window.google?.maps` — Optional chaining. If `google` or `google.maps` doesn't exist, throw.

The `assert*` functions throw, the `is*` functions return booleans — use `is*` for conditional rendering, `assert*` inside functions that require the library.

### `src/utils/units.ts`

**Purpose:** Convert between measurement units.

```ts
const DISTANCE_FACTORS: Record<Units, number> = {
  meters: 1,          // Base unit (multiply by 1 = no change)
  kilometers: 0.001,  // 1 meter = 0.001 km
  feet: 3.28084,      // 1 meter = 3.28084 feet
  miles: 0.000621371, // 1 meter = 0.000621371 miles
}
```

**How it works:** Everything is stored in meters internally. To convert, just multiply by the factor:

```ts
export function convertDistance(meters: number, to: Units): number {
  return meters * DISTANCE_FACTORS[to]  // 1000 * 0.001 = 1 km
}
```

The `format*` functions add labels: `formatDistance(2000, 'kilometers')` → `"2.00 km"`

### `src/utils/geometry.ts`

**Purpose:** Geometric calculations using Google Maps' Geometry library.

#### Coordinate conversion

```ts
export function toGoogleLatLng(point: LatLng): google.maps.LatLng {
  return new google.maps.LatLng(point.lat, point.lng)
}

export function fromGoogleLatLng(point: google.maps.LatLng): LatLng {
  return { lat: point.lat(), lng: point.lng() }
}
```

**Why?** Google Maps uses class instances with getter methods (`.lat()`, `.lng()`). Our code uses plain objects (`{ lat, lng }`). These bridge the gap.

#### Self-intersection detection

```ts
export function hasSelfIntersection(positions: LatLng[]): boolean {
```

This is the most complex function. It checks if any two non-adjacent edges of a polygon cross each other (which creates an invalid "bowtie" shape).

**Algorithm:**
1. For each edge (segment `i` to `i+1`):
2. Check against every other non-adjacent edge (segment `j` to `j+1`):
3. Use the **cross-product direction test** to determine if two segments intersect
4. Skip adjacent segments (they share a vertex, so they always "touch")

```
Valid polygon:        Self-intersecting:
  1---2                1---2
  |   |                 \ /
  |   |                  X    ← edges cross!
  4---3                 / \
                       4---3
```

#### computeRectangleArea

```ts
export function computeRectangleArea(bounds: google.maps.LatLngBounds): number {
  const ne = bounds.getNorthEast()
  const sw = bounds.getSouthWest()
  const nw = new google.maps.LatLng(ne.lat(), sw.lng())  // Construct NW corner
  const width = computeDistanceBetween(nw, ne)   // Top edge length
  const height = computeDistanceBetween(nw, sw)  // Left edge length
  return width * height
}
```

**Why not just `(north - south) * (east - west)`?** Because latitude/longitude degrees don't correspond to equal distances everywhere on Earth. At the equator, 1° longitude ≈ 111 km, but near the poles it approaches 0. Google's `computeDistanceBetween` accounts for Earth's curvature.

### `src/utils/geojson.ts`

**Purpose:** Convert shapes to/from [GeoJSON](https://geojson.org/) — a standard format for geographic data used by databases (PostGIS), APIs, and mapping tools.

**Key detail — coordinate order:**

```ts
function latLngToCoord(p: LatLng): [number, number] {
  return [p.lng, p.lat]  // GeoJSON uses [longitude, latitude] — the OPPOSITE of Google Maps!
}
```

GeoJSON coordinates are `[lng, lat]` (like `[x, y]`), but Google Maps uses `{lat, lng}`. This is a common source of bugs — this function handles it.

**Polygon ring closing:**

```ts
// GeoJSON polygons require the first point to be repeated at the end
coordinates: [[...positions.map(latLngToCoord), latLngToCoord(positions[0]!)]]
```

GeoJSON spec says polygon rings must be "closed" — the last coordinate must equal the first. Our internal representation doesn't store the duplicate, so we add it during conversion.

### `src/utils/index.ts`

A **barrel export** — re-exports everything from all utility files through a single import path:

```ts
export * from './guards'
export * from './units'
export * from './geometry'
export * from './geojson'
```

This lets other files do `import { computeDistance } from '../utils'` instead of `from '../utils/geometry'`.

---

## Context — Sharing the Map

### `src/context/MapContext.tsx`

**Purpose:** Share the Google Map instance with all tool components using React Context.

**The problem it solves:** Every tool needs access to the `google.maps.Map` object to add click listeners, draw shapes, etc. Without context, you'd need to pass `map` as a prop to every single tool — messy.

```tsx
const MapContext = createContext<MapContextValue | null>(null)
```

Context is initialized as `null`. The `useMapContext` hook checks for this:

```tsx
export function useMapContext(): MapContextValue {
  const ctx = useContext(MapContext)
  if (!ctx) {
    throw new Error('useMapContext must be used inside a <MapProvider>')
  }
  return ctx
}
```

If someone forgets to wrap tools in `<MapProvider>`, they get a clear error message instead of a confusing `Cannot read property 'addListener' of null`.

**useMemo optimization:**

```tsx
const value = useMemo(
  () => ({ map, mode, setMode: (m) => onModeChange?.(m) }),
  [map, mode, onModeChange]
)
```

`useMemo` ensures the context value object is only recreated when `map`, `mode`, or `onModeChange` actually change. Without this, every render would create a new object, causing ALL consumers to re-render.

---

## Hooks — Reusable State Logic

### `src/hooks/useUndoRedo.ts`

**Purpose:** A generic undo/redo history manager with keyboard shortcuts.

**How it works internally:**

```
history: [stateA, stateB, stateC, stateD]
cursor:                    ^  (pointing at stateC)
```

- `push(stateE)` → Slices off everything after cursor, adds new state: `[stateA, stateB, stateC, stateE]`, cursor moves to 3
- `undo()` → Moves cursor back: cursor goes from 2 to 1 (now showing stateB)
- `redo()` → Moves cursor forward: cursor goes from 1 to 2 (back to stateC)
- `reset(stateX)` → Replaces entire history: `[stateX]`, cursor = 0

**The push function in detail:**

```ts
const push = useCallback((next: T) => {
  setHistory((h) => [...h.slice(0, cursor + 1), next])  // Cut off any "future" states
  setCursor((c) => c + 1)                                // Move forward
}, [cursor])
```

If you undo twice then push a new state, the "undone" states are discarded — just like Ctrl+Z in any text editor.

**Keyboard shortcuts:**

```ts
const isUndo = (e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey   // Ctrl+Z (or Cmd+Z on Mac)
const isRedo = (e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey    // Ctrl+Shift+Z
```

`e.metaKey` is the ⌘ key on Mac. Supporting both `ctrlKey` and `metaKey` makes the shortcuts work cross-platform.

---

## Tools — The Drawing Components

All tools follow the same pattern:

```tsx
function SomeTool(props) {
  const { map } = useMapContext()  // 1. Get the map from context

  useEffect(() => {
    // 2. Setup: Change cursor, add listeners, create overlays
    map.setOptions({ draggableCursor: 'crosshair' })
    const listener = map.addListener('click', (e) => { /* handle click */ })

    // 3. Cleanup: Remove everything when component unmounts
    return () => {
      map.setOptions({ draggableCursor: '' })
      google.maps.event.removeListener(listener)
    }
  }, [map])

  return null  // 4. Renders nothing — all logic is imperative via Google Maps API
}
```

### `PointTool.tsx` — Single coordinate picker

Click → move marker + emit `{ lat, lng }` coordinates via `onSelect`.

### `PathTool.tsx` — Multi-point geodesic polyline

Uses `isCompleteRef` to track whether drawing is finished, plus a dashed rubber-band preview line on `mousemove`, `Backspace`/right-click undo, and `Escape` cancel:

```
Drawing mode:  click → add vertex, mousemove → live dashed preview
Complete:      double-click → finish, restore cursor, enable editing
```

### `PolygonTool.tsx` — Closed polygon with validation

Same drawing mechanics as `PathTool`, plus:
1. Live translucent fill + dashed closing line back to the first vertex
2. Highlighted clickable start vertex (`closeThresholdMeters`) and `double-click` closing
3. Computes area and perimeter
4. Checks `hasSelfIntersection(positions)` before completing (flashes red and keeps draft intact if edges cross)

### `ShapeLayer.tsx` — Rendering saved shapes

Renders an array of `AnyShape` values (`point`, `path`, `polygon`, `rectangle`, `circle`) imperatively onto the map inside `<MapProvider>`, with optional `clickable` and `onShapeClick` handlers, and cleans up overlays on unmount or prop updates.

### `drawingHelpers.ts` — Shared drawing UX

Internal helper module used across the tools for non-blocking vertex markers, dashed rubber-band preview polylines, double-click zoom suppression, editable MVCArray path listeners, and keyboard/right-click undo & cancel shortcuts.

### `RectangleTool.tsx` — Two-corner rectangle with live preview

Uses a **two-phase state machine** (`idle` → `corner-set`) with a corner anchor dot and `clickable: false` during preview so clicking back inside the bounds still finishes cleanly. Supports `initialBounds` for editing saved rectangles and completes once by default (or continuously with `multiple={true}`).

### `CircleTool.tsx` — Center + radius with live preview

Similar two-phase pattern to `RectangleTool`, with a center anchor dot and dashed radius guide line while sizing. Radius is computed via `computeDistance(center, cursor)`. Supports `initialCenter`/`initialRadius` and completes once by default (or continuously with `multiple={true}`).

### Geofencing & Bounds (`isPointInShape`, `getShapeBounds`, `fitMapToShapes`, `circleToPolygon`)

Instead of maintaining a separate geofence drawing component, any `PolygonShape`, `RectangleShape`, or `CircleShape` produced by the drawing tools can be checked directly with `isPointInShape(point, shape)` in `src/utils/geometry.ts`. `getShapeBounds` and `fitMapToShapes` compute bounding boxes and frame the map around saved shapes, while `circleToPolygon` converts circles into geodesic polygon rings for GeoJSON/PostGIS backends.

---

## Tests — Verifying Correctness

### `src/tests/setup.ts`

**Purpose:** Mock the entire `google.maps` API so tests run without a real Google Maps script.

```ts
(globalThis as any).google = {
  maps: {
    LatLng: vi.fn(MockLatLng as any),
    geometry: {
      spherical: {
        computeDistanceBetween: vi.fn(() => 1000),  // Always returns 1000 meters
        // ...
      }
    }
  }
}
```

**Why mock?** Unit tests should be fast and not require network access. Mocking the Google Maps API lets us test our logic without loading the actual Maps JavaScript.

**Why `function` instead of arrow functions?** Vitest 4.x requires mock implementations to be proper `function` declarations (not arrow `=>` functions) when they're used as constructors with `new`. Arrow functions can't be called with `new` in JavaScript.

### `src/tests/geometry.test.ts`

Tests geometry calculations:

- **Conversion round-trips:** `{lat, lng}` → `google.maps.LatLng` → `{lat, lng}`
- **Mocked computations:** Set mock return values, verify our wrapper functions pass them through correctly
- **Pure algorithms:** `hasSelfIntersection` is pure math — tested with known shapes (rectangle = no intersection, bowtie = intersection)

### `src/tests/units.test.ts`

Tests unit conversion math:

```ts
it('meters → km', () => expect(convertDistance(1000, 'kilometers')).toBeCloseTo(1))
```

`toBeCloseTo` handles floating-point precision issues (e.g., `0.1 + 0.2 !== 0.3` in JavaScript).

### `src/tests/geojson.test.ts`

Tests GeoJSON serialization:

- Polygon ring is properly closed (first coord = last coord)
- Coordinate order is `[lng, lat]` (GeoJSON standard)
- Round-trip: `shape` → GeoJSON → `AnyShape` (`geoJSONToShape` / `geoJSONToShapes`) and `geoJSONToLatLngs` preserve coordinates and shape metadata

---

## Index — The Public API

### `src/index.ts`

This is the **barrel export** file. It defines what users can import from the package.

```ts
// Context
export { MapProvider, useMapContext } from './context/MapContext'

// Components & Tools
export { ShapeLayer } from './components/ShapeLayer'
export { PointTool } from './tools/PointTool'
// ... all tools

// Utils
export { convertDistance, computeDistance, ... } from './utils/...'

// Types
export type { LatLng, PolygonShape, ... } from './types'
export { MapToolsError } from './types'  // Class export (value, not just type)
```

**Why separate `export type` vs `export`?** TypeScript types only exist at compile time — they're erased from the JavaScript output. `export type` ensures the type is only used for type-checking and doesn't generate any runtime code. Classes like `MapToolsError` need `export` (not `export type`) because they exist at runtime.

---

## Architecture Decisions Summary

| Decision | Why |
|----------|-----|
| Tools return `null` | They control the map imperatively, not through React DOM |
| `useRef` for Google Maps objects | Avoid unnecessary re-renders and effect re-runs |
| Plain `{lat, lng}` not `google.maps.LatLng` | Serializable, no vendor lock-in, works with JSON |
| Custom error class with codes | Consumers can catch specific error types programmatically |
| Discriminated unions for shapes | Type-safe switch/case handling of different shape types |
| Zero runtime deps | Smaller bundle, no version conflicts for consumers |
| Barrel exports | Clean public API, consumers import from one place |
