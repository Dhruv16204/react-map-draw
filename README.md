<div align="center">

# react-map-draw

**A lightweight, zero-dependency React toolkit for Google Maps drawing, geometry, and geofencing.**

A clean, TypeScript-first replacement for the deprecated Google Maps `DrawingManager`.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18%20%7C%2019-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-16A34A?style=flat-square)](./package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-0F172A?style=flat-square)](./LICENSE)

</div>

---

## Highlights

- **5 Focused Drawing Tools**: `PolygonTool`, `RectangleTool`, `CircleTool`, `PathTool`, `PointTool`
- **Saved Shape Layer**: `<ShapeLayer />` renders any `AnyShape[]` array on the map with optional click handlers
- **Smooth Drawing UX**: Live dashed cursor previews, translucent polygon fill preview, clickable snap-to-close start vertex, self-intersection protection, and `Right-click` / `Backspace` / `Escape` shortcuts
- **Universal Geofencing**: `isPointInShape`, `isPointInPolygon`, `isPointInCircle`, `isPointInRectangle`
- **Bounds & Spatial Helpers**: `getShapeBounds`, `fitMapToShapes`, `circleToPolygon`, `computeCentroid`, `hasSelfIntersection`
- **GeoJSON Round-Trip**: `shapeToGeoJSON`, `shapesToGeoJSON`, `geoJSONToShape`, `geoJSONToShapes`, `geoJSONToLatLngs`
- **Unit Conversion**: `convertDistance`, `convertArea`, `formatDistance`, `formatArea` (`m`, `km`, `ft`, `mi`, `m²`, `ft²`, `ha`, `ac`)
- **Zero Runtime Dependencies**: Dual ESM + CJS bundle with strict `.d.ts` declarations

---

## Installation

```bash
npm install react-map-draw
```

Ensure the Google Maps JavaScript API is loaded with the **`geometry`** library:

```
https://maps.googleapis.com/maps/api/js?key=YOUR_KEY&libraries=geometry
```

---

## Quick Start

```tsx
import { useState } from 'react'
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
        mapContainerStyle={{ width: '100%', height: '520px' }}
        center={CENTER}
        zoom={13}
        onLoad={setMap}
      >
        {map && (
          <MapProvider map={map}>
            <ShapeLayer
              shapes={shapes}
              onShapeClick={(shape, idx) => console.log('Selected shape', idx, shape)}
            />

            <PolygonTool
              editable
              onComplete={(shape) => {
                setShapes((prev) => [...prev, shape])
                console.log('Area:', formatArea(shape.areaSqMeters, 'hectares'))
                console.log('Center inside?', isPointInShape(CENTER, shape))
                fitMapToShapes(map, [shape])
              }}
              onSelfIntersection={() => console.warn('Polygon edges cannot cross')}
            />
          </MapProvider>
        )}
      </GoogleMap>
    </LoadScript>
  )
}
```

---

## Components

| Component | Purpose | Key Props |
|-----------|---------|-----------|
| `MapProvider` | Required root wrapper sharing `google.maps.Map` | `map`, `mode?`, `onModeChange?` |
| `ShapeLayer` | Renders saved `AnyShape[]` overlays | `shapes`, `clickable?`, `onShapeClick?`, `style?` |
| `PolygonTool` | Draw & edit closed polygons | `onComplete?`, `onChange?`, `onSelfIntersection?`, `editable?`, `initialPositions?`, `minVertices?`, `closeThresholdMeters?` |
| `RectangleTool` | Draw & edit two-corner rectangles | `onComplete?`, `onChange?`, `editable?`, `multiple?`, `initialBounds?` |
| `CircleTool` | Draw & edit center + radius circles | `onComplete?`, `onChange?`, `editable?`, `multiple?`, `initialCenter?`, `initialRadius?` |
| `PathTool` | Draw & edit straight-line geodesic polylines | `onComplete?`, `onChange?`, `editable?`, `initialPositions?` |
| `PointTool` | Pick a single coordinate with an optional marker | `onSelect`, `cursor?`, `showMarker?`, `markerOptions?` |

All shape tools accept standard Google Maps styling props: `strokeColor`, `fillColor`, `strokeOpacity`, `fillOpacity`, and `strokeWeight`.

### Shortcuts While Drawing

| Action | Shortcut |
|--------|----------|
| Undo last vertex (`PolygonTool`, `PathTool`) or reset draft (`RectangleTool`, `CircleTool`) | **`Right-click`**, **`Backspace`**, or **`Ctrl+Z` / `Cmd+Z`** |
| Cancel current draft | **`Escape`** |

---

## Utilities & Hooks

### Geometry & Geofencing

```ts
import {
  computeDistance,
  computePathLength,
  computePolygonArea,
  computePolygonPerimeter,
  computeCircleArea,
  computeRectangleArea,
  computeCentroid,
  circleToPolygon,
  getShapeBounds,
  fitMapToShapes,
  isPointInPolygon,
  isPointInCircle,
  isPointInRectangle,
  isPointInShape,
  hasSelfIntersection,
  toGoogleLatLng,
  fromGoogleLatLng,
} from 'react-map-draw'
```

* `isPointInShape(point, shape)` checks containment for any `PolygonShape`, `RectangleShape`, or `CircleShape`.
* `circleToPolygon(center, radiusMeters, steps = 64)` converts a circle into a geodesic polygon ring for GeoJSON/PostGIS backends.
* `getShapeBounds(shape)` and `fitMapToShapes(map, shapes, padding?)` compute bounding boxes and fit the map viewport.

### GeoJSON Round-Trip

```ts
import {
  shapeToGeoJSON,
  shapesToGeoJSON,
  geoJSONToShape,
  geoJSONToShapes,
  geoJSONToLatLngs,
} from 'react-map-draw'

const featureCollection = shapesToGeoJSON(shapes)
const restoredShapes = geoJSONToShapes(featureCollection)
```

### Units, Guards & Hooks

```ts
import {
  convertDistance,
  convertArea,
  formatDistance,
  formatArea,
  isMapsLoaded,
  isGeometryLoaded,
  useUndoRedo,
  useMapContext,
} from 'react-map-draw'
```

* Distance units (`Units`): `'meters' | 'kilometers' | 'feet' | 'miles'`
* Area units (`AreaUnits`): `'sqm' | 'sqft' | 'hectares' | 'acres'`

---

## Example Playground

A minimal interactive playground is included in [`example/`](./example) to test every tool, `<ShapeLayer />`, `fitMapToShapes`, geofence checking (`isPointInShape`), unit conversions, map styles (`Map` / `Dark` / `Satellite`), and GeoJSON export.

```bash
# 1. Build the library at the repo root
npm install
npm run build

# 2. Configure & run the example app
cd example
cp .env.example .env
# Add your Google Maps API key to example/.env

npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### Additional Repo Docs

- [`example/GETTING_STARTED.md`](./example/GETTING_STARTED.md) — step-by-step setup & tutorial
- [`example/API_REFERENCE.md`](./example/API_REFERENCE.md) — full prop, utility, and type reference
- [`example/CODE_WALKTHROUGH.md`](./example/CODE_WALKTHROUGH.md) — architecture & file-by-file breakdown
- [`example/README.md`](./example/README.md) — playground feature checklist

---

## Development

```bash
npm run type-check   # TypeScript strict type checking
npm run lint         # ESLint across src/
npm test             # Run Vitest unit tests (40 tests)
npm run build        # Build ESM + CJS + .d.ts bundles into dist/
```

---

## License

[MIT](./LICENSE)
