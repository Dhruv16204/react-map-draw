# 🚀 Getting Started with react-map-draw

This guide walks you through setting up, running, and testing the package — from scratch.

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running Tests](#running-tests)
- [Building the Package](#building-the-package)
- [Try It in a Real App (Example)](#try-it-in-a-real-app)
- [Publishing to npm](#publishing-to-npm)

---

## Prerequisites

Before you start, make sure you have:

1. **Node.js** (v18 or above) — [Download here](https://nodejs.org)
2. **npm** (comes with Node.js)
3. **A Google Maps API Key** — [Get one here](https://console.cloud.google.com/apis/credentials)
   - Enable "Maps JavaScript API"
   - Enable "Geometry Library" (needed for area/distance calculations)

To check if Node is installed:

```bash
node --version   # Should show v18.x or higher
npm --version    # Should show 9.x or higher
```

---

## Installation

### If you've just cloned the repo:

```bash
# Navigate to the project folder
cd Google-maps-package

# Install all dependencies
npm install
```

That's it! All dev dependencies will be installed.

### If you want to use this package in YOUR project:

```bash
npm install react-map-draw
```

---

## Running Tests

The package has 40 unit tests covering geometry calculations, geofencing helpers, bounds/circle approximation, unit conversions, and GeoJSON round-trips.

```bash
# Run all tests once
npm test

# Run tests in watch mode (re-runs when you edit files)
npm run test:watch

# Run tests with code coverage report
npm run test:coverage
```

**Expected output:**

```
 ✓ src/tests/units.test.ts (11 tests)
 ✓ src/tests/geojson.test.ts (9 tests)
 ✓ src/tests/geometry.test.ts (20 tests)

 Test Files  3 passed (3)
      Tests  40 passed (40)
```

---

## Building the Package

This compiles TypeScript into JavaScript bundles (CJS + ESM) and generates type declarations.

```bash
# Build for production
npm run build

# Build and watch for changes (useful during development)
npm run build:watch

# Type-check without building
npm run type-check
```

**After building, the `dist/` folder will contain:**

| File | What it is |
|------|-----------|
| `dist/index.js` | ESM bundle (for `import` syntax) |
| `dist/index.cjs` | CommonJS bundle (for `require` syntax) |
| `dist/index.d.ts` | TypeScript type declarations |
| `dist/index.d.cts` | CTS type declarations |
| `*.map` files | Source maps for debugging |

---

## Try It in a Real App

Here's how to create a quick React app to test the package locally:

### Step 1: Create a new React app (in a separate folder)

```bash
# Go to a different directory (NOT inside this package)
cd ..
npx create-vite@latest my-map-app --template react-ts
cd my-map-app
npm install
```

### Step 2: Install Google Maps + link your package

```bash
# Install Google Maps React wrapper
npm install @react-google-maps/api

# Link your local package (from the my-map-app folder)
npm install ../Google-maps-package
```

### Step 3: Create the example component

Replace `src/App.tsx` with:

```tsx
import { useState } from 'react'
import { GoogleMap, LoadScript } from '@react-google-maps/api'
import {
  MapProvider,
  PolygonTool,
  CircleTool,
  RectangleTool,
  PathTool,
  PointTool,
  isPointInShape,
  formatArea,
  formatDistance,
} from 'react-map-draw'
import type { PolygonShape, CircleShape, RectangleShape, PathShape, LatLng } from 'react-map-draw'

const API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY' // <-- Replace this!

const containerStyle = { width: '100%', height: '600px' }
const center = { lat: 22.3072, lng: 73.1812 } // Vadodara, India

type Tool = 'polygon' | 'rectangle' | 'circle' | 'path' | 'point' | 'none'

function App() {
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [activeTool, setActiveTool] = useState<Tool>('none')
  const [info, setInfo] = useState<string>('')

  return (
    <div style={{ padding: 20 }}>
      <h1>🗺️ react-map-draw Demo</h1>

      {/* Tool Selector Buttons */}
      <div style={{ marginBottom: 16, display: 'flex', gap: 8 }}>
        {(['polygon', 'rectangle', 'circle', 'path', 'point'] as Tool[]).map((tool) => (
          <button
            key={tool}
            onClick={() => setActiveTool(tool)}
            style={{
              padding: '8px 16px',
              background: activeTool === tool ? '#2563EB' : '#e5e7eb',
              color: activeTool === tool ? 'white' : 'black',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {tool}
          </button>
        ))}
      </div>

      {/* Info Display */}
      {info && (
        <div style={{
          padding: 12, marginBottom: 12,
          background: '#f0f9ff', border: '1px solid #bae6fd',
          borderRadius: 8, fontFamily: 'monospace',
        }}>
          {info}
        </div>
      )}

      {/* The Map */}
      <LoadScript googleMapsApiKey={API_KEY} libraries={['geometry']}>
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={center}
          zoom={13}
          onLoad={(m) => setMap(m)}
        >
          {map && (
            <MapProvider map={map}>
              {activeTool === 'polygon' && (
                <PolygonTool
                  editable
                  onComplete={(shape: PolygonShape) => {
                    const inside = isPointInShape(center, shape)
                    setInfo(
                      `✅ Polygon complete! Area: ${formatArea(shape.areaSqMeters, 'sqm')} | ` +
                      `Perimeter: ${formatDistance(shape.perimeterMeters, 'meters')} | ` +
                      `Center inside: ${inside}`
                    )
                  }}
                  onChange={(positions: LatLng[]) => {
                    setInfo(`Drawing polygon... ${positions.length} vertices so far`)
                  }}
                />
              )}

              {activeTool === 'rectangle' && (
                <RectangleTool
                  editable
                  onComplete={(shape: RectangleShape) => {
                    setInfo(`✅ Rectangle complete! Area: ${formatArea(shape.areaSqMeters, 'sqm')}`)
                  }}
                />
              )}

              {activeTool === 'circle' && (
                <CircleTool
                  editable
                  onComplete={(shape: CircleShape) => {
                    setInfo(
                      `✅ Circle complete! Radius: ${formatDistance(shape.radiusMeters, 'meters')} | ` +
                      `Area: ${formatArea(shape.areaSqMeters, 'sqm')}`
                    )
                  }}
                />
              )}

              {activeTool === 'path' && (
                <PathTool
                  editable
                  onComplete={(shape: PathShape) => {
                    setInfo(`📏 Path length: ${formatDistance(shape.lengthMeters, 'kilometers')}`)
                  }}
                />
              )}

              {activeTool === 'point' && (
                <PointTool
                  onSelect={(point: LatLng) => {
                    setInfo(`📍 Point selected: ${point.lat.toFixed(6)}, ${point.lng.toFixed(6)}`)
                  }}
                />
              )}
            </MapProvider>
          )}
        </GoogleMap>
      </LoadScript>
    </div>
  )
}

export default App
```

### Step 4: Run it

```bash
npm run dev
```

Open `http://localhost:5173` in your browser. You'll see a Google Map with tool buttons!

**How to use each tool:**

| Tool | How to Use |
|------|-----------|
| **Polygon** | Click to add vertices, click the green start dot or **double-click** to finish |
| **Rectangle** | First click = first corner, second click = opposite corner |
| **Circle** | First click = center, second click = radius |
| **Path** | Click to add vertices, **double-click** to finish (geodesic length) |
| **Point** | Click anywhere to place a marker and read coordinates |

---

## Publishing to npm

When you're ready to publish:

```bash
# 1. Make sure everything passes
npm run type-check  # Zero TypeScript errors
npm test            # All 40 tests pass
npm run build       # Builds dist/ folder

# 2. Login to npm (if not already)
npm login

# 3. Publish!
npm publish
```

The `prepublishOnly` script automatically runs type-check → test → build before publishing, so you're always safe.

---

## Quick Command Reference

| Command | What it does |
|---------|-------------|
| `npm install` | Install dependencies |
| `npm test` | Run all tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage |
| `npm run build` | Build the package |
| `npm run build:watch` | Build + watch for changes |
| `npm run type-check` | Check TypeScript types |
| `npm run lint` | Run ESLint |
