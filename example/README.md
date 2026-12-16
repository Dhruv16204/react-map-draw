# Example / Testing Playground

A minimal Vite React playground that tests the drawing tools, `<ShapeLayer />`, geometry helpers, geofencing, and GeoJSON round-trips of `react-map-draw`.

## Quick Start

```bash
# 1. From the root package, build it first
cd ..
npm run build

# 2. Come back to the example folder
cd example

# 3. Set up your Google Maps API key
cp .env.example .env
# Edit .env and add your real API key

# 4. Install dependencies
npm install

# 5. Run the dev server
npm run dev
```

Open **http://localhost:5173** to launch the playground.

## What You Can Test

| Feature | How to test |
|---------|-------------|
| **Top Toolbar** | Switch between `Pan`, `Polygon`, `Rectangle`, `Circle`, `Path`, `Point`, or click `+ New` to save and draw another shape |
| **PolygonTool** | Click vertices → click start point or double-click to close → drag vertices to edit |
| **RectangleTool** | Click two opposite corners → drag edges/corners to resize |
| **CircleTool** | Click center → move to size radius → click to finish → drag/resize |
| **PathTool** | Click vertices for a geodesic path → double-click to finish |
| **PointTool** | Click anywhere on the map to place a marker and read coordinates |
| **ShapeLayer & Fit view** | Completed shapes stay rendered via `<ShapeLayer />`; click `Fit view` in the `Shapes` section to zoom to all shapes |
| **Geofence Check** | Draw any Polygon, Rectangle, or Circle → click `Pick point on map` or enter Lat/Lng (`isPointInShape`) |
| **Unit conversion** | Toggle `m / km / ft / mi` and `m² / ft² / ha / ac` in the `Inspector` tab |
| **GeoJSON export** | Open the `GeoJSON` tab in the sidebar to inspect or `Copy JSON` for the `FeatureCollection` |
| **Map style** | Switch between `Map`, `Dark`, and `Satellite` in the top-right control |

## Docs

- [Getting Started](./GETTING_STARTED.md)
- [API Reference](./API_REFERENCE.md)
- [Code Walkthrough](./CODE_WALKTHROUGH.md)
