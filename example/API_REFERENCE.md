# 📚 API Reference — react-map-draw

Complete reference of every component, hook, utility, and type exported by the package.

---

## Table of Contents

- [Components (Tools)](#components-tools)
  - [MapProvider](#mapprovider)
  - [ShapeLayer](#shapelayer)
  - [PolygonTool](#polygontool)
  - [RectangleTool](#rectangletool)
  - [CircleTool](#circletool)
  - [PathTool](#pathtool)
  - [PointTool](#pointtool)
- [Hooks](#hooks)
  - [useUndoRedo](#useundoredo)
  - [useMapContext](#usemapcontext)
- [Utility Functions](#utility-functions)
  - [Geometry & Geofencing](#geometry--geofencing)
  - [Unit Conversion](#unit-conversion)
  - [GeoJSON](#geojson)
  - [Guards](#guards)
- [Types](#types)

---

## Components (Tools)

### MapProvider

**The root wrapper** — every tool must be inside a `<MapProvider>`.

```tsx
<MapProvider map={googleMapInstance} mode="polygon" onModeChange={setMode}>
  {/* Tools go here */}
</MapProvider>
```

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `map` | `google.maps.Map` | ✅ | — | The Google Map instance |
| `mode` | `DrawingMode` | ❌ | `'none'` | Current active drawing mode |
| `onModeChange` | `(mode: DrawingMode) => void` | ❌ | — | Called when mode changes |
| `children` | `ReactNode` | ✅ | — | Child tool components |

---

### ShapeLayer

Render saved `AnyShape[]` arrays on the map inside `<MapProvider>` without writing imperative Google Maps overlay code.

```tsx
<ShapeLayer
  shapes={savedShapes}
  onShapeClick={(shape, index) => console.log('Clicked:', shape.type, index)}
/>
```

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `shapes` | `AnyShape[]` | ✅ | — | Shapes to render on the map |
| `clickable` | `boolean` | ❌ | `false` | Make overlays clickable (auto-enabled when `onShapeClick` is provided) |
| `onShapeClick` | `(shape: AnyShape, index: number) => void` | ❌ | — | Called when a rendered shape is clicked |
| `style` | `ShapeLayerStyle` | ❌ | — | Optional stroke/fill overrides |

---

### PolygonTool

Draw a closed polygon with live edge/fill preview, snap-to-close start vertex, self-intersection protection, and `Backspace` / right-click / `Escape` shortcuts.

```tsx
<PolygonTool
  editable
  strokeColor="#2563EB"
  fillColor="#2563EB"
  fillOpacity={0.2}
  onComplete={(shape) => {
    console.log('Area:', shape.areaSqMeters, 'm²')
    console.log('Perimeter:', shape.perimeterMeters, 'm')
  }}
  onSelfIntersection={() => alert('Polygon edges cannot cross!')}
/>
```

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `onComplete` | `(shape: PolygonShape) => void` | ❌ | — | Called when polygon is closed |
| `onChange` | `(positions: LatLng[]) => void` | ❌ | — | Called on vertex add/undo/edit |
| `onSelfIntersection` | `() => void` | ❌ | — | Called if polygon edges cross |
| `minVertices` | `number` | ❌ | `3` | Minimum vertices to close |
| `editable` | `boolean` | ❌ | `false` | Allow dragging vertices after completion |
| `initialPositions` | `LatLng[]` | ❌ | — | Pre-draw a polygon |
| `closeThresholdMeters` | `number` | ❌ | `50` | Snap-to-close radius around first vertex |
| `strokeColor` | `string` | ❌ | `'#2563EB'` | Border color |
| `fillColor` | `string` | ❌ | `'#2563EB'` | Fill color |
| `strokeOpacity` | `number` | ❌ | `1` | Border opacity |
| `fillOpacity` | `number` | ❌ | `0.2` | Fill opacity |
| `strokeWeight` | `number` | ❌ | `2` | Border thickness |

---

### RectangleTool

Draw a rectangle with two clicks (opposite corners) and live preview on mouse move.

```tsx
<RectangleTool
  editable
  onComplete={(shape) => {
    console.log('Bounds:', shape.bounds)
    console.log('Area:', shape.areaSqMeters)
  }}
/>
```

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `onComplete` | `(shape: RectangleShape) => void` | ❌ | — | Called after 2nd corner click |
| `onChange` | `(bounds: google.maps.LatLngBounds) => void` | ❌ | — | Called during mouse move / edit |
| `editable` | `boolean` | ❌ | `false` | Allow resizing after creation |
| `multiple` | `boolean` | ❌ | `false` | Keep drawing new rectangles after completion |
| `initialBounds` | `RectangleShape['bounds']` | ❌ | — | Pre-draw a rectangle |
| `strokeColor` | `string` | ❌ | `'#7C3AED'` | Border color |
| `fillColor` | `string` | ❌ | `'#7C3AED'` | Fill color |
| `strokeOpacity` | `number` | ❌ | `0.9` | Border opacity |
| `fillOpacity` | `number` | ❌ | `0.15` | Fill opacity |
| `strokeWeight` | `number` | ❌ | `2` | Border thickness |

---

### CircleTool

Draw a circle — first click sets center, second click sets radius. Live preview on mouse move.

```tsx
<CircleTool
  editable
  strokeColor="#DC2626"
  onComplete={(shape) => {
    console.log('Center:', shape.center)
    console.log('Radius:', shape.radiusMeters, 'm')
    console.log('Area:', shape.areaSqMeters, 'm²')
  }}
/>
```

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `onComplete` | `(shape: CircleShape) => void` | ❌ | — | Called after radius click |
| `onChange` | `(center: LatLng, radiusMeters: number) => void` | ❌ | — | Called during mouse move / edit |
| `editable` | `boolean` | ❌ | `false` | Allow resize/move after creation |
| `multiple` | `boolean` | ❌ | `false` | Keep drawing new circles after completion |
| `initialCenter` | `LatLng` | ❌ | — | Pre-set center |
| `initialRadius` | `number` | ❌ | — | Pre-set radius in meters |
| `strokeColor` | `string` | ❌ | `'#DC2626'` | Border color |
| `fillColor` | `string` | ❌ | `'#DC2626'` | Fill color |
| `strokeOpacity` | `number` | ❌ | `0.9` | Border opacity |
| `fillOpacity` | `number` | ❌ | `0.15` | Fill opacity |
| `strokeWeight` | `number` | ❌ | `2` | Border thickness |

---

### PathTool

Draw a multi-point **geodesic (straight-line)** polyline. Click to add vertices, **double-click to finish**. Note: segments are geodesic straight lines between vertices rather than road-snapped driving routes.

```tsx
<PathTool
  editable
  strokeColor="#16A34A"
  onComplete={(shape) => {
    console.log('Length:', shape.lengthMeters, 'meters')
    console.log('Points:', shape.positions)
  }}
  onChange={(positions, lengthMeters) => {
    console.log('Drawing...', positions.length, 'points')
  }}
/>
```

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `onComplete` | `(shape: PathShape) => void` | ❌ | — | Called when path is finished |
| `onChange` | `(positions: LatLng[], lengthMeters: number) => void` | ❌ | — | Called on vertex add/undo/edit |
| `editable` | `boolean` | ❌ | `false` | Allow dragging vertices after completion |
| `initialPositions` | `LatLng[]` | ❌ | — | Pre-draw a path |
| `strokeColor` | `string` | ❌ | `'#16A34A'` | Line color |
| `strokeWeight` | `number` | ❌ | `3` | Line thickness |
| `strokeOpacity` | `number` | ❌ | `0.9` | Line opacity (0–1) |

---

### PointTool

Pick a single coordinate on the map with a visible marker.

```tsx
<PointTool
  onSelect={(point) => console.log(point.lat, point.lng)}
  cursor="crosshair"
/>
```

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `onSelect` | `(point: LatLng) => void` | ✅ | — | Called with coordinates on click |
| `cursor` | `string` | ❌ | `'crosshair'` | CSS cursor while tool is active |
| `showMarker` | `boolean` | ❌ | `true` | Render a marker at the selected point |
| `markerOptions` | `google.maps.MarkerOptions` | ❌ | — | Custom marker options |

---

## Hooks

### useUndoRedo

A generic undo/redo hook with keyboard shortcuts (`Ctrl+Z` / `Ctrl+Shift+Z`).

```tsx
const { state, push, undo, redo, canUndo, canRedo, reset } = useUndoRedo<LatLng[]>([])
```

| Return | Type | Description |
|--------|------|-------------|
| `state` | `T` | Current state value |
| `push` | `(next: T) => void` | Push a new state |
| `undo` | `() => void` | Go back one step |
| `redo` | `() => void` | Go forward one step |
| `canUndo` | `boolean` | Is undo possible? |
| `canRedo` | `boolean` | Is redo possible? |
| `reset` | `(initial: T) => void` | Reset history completely |

---

### useMapContext

Access `MapProvider` values from any child component. Must be used inside `<MapProvider>`.

```tsx
const { map, mode, setMode } = useMapContext()
```

---

## Utility Functions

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

| Function | What it does | Returns |
|----------|-------------|---------|
| `computeDistance(a, b)` | Spherical distance between two points | `number` (meters) |
| `computePathLength(positions)` | Total geodesic length of a polyline | `number` (meters) |
| `computePolygonArea(positions)` | Area enclosed by a polygon | `number` (sq meters) |
| `computePolygonPerimeter(positions)` | Perimeter of a polygon | `number` (meters) |
| `computeCircleArea(radiusMeters)` | Area of a circle | `number` (sq meters) |
| `computeRectangleArea(bounds)` | Geodesic area of a `LatLngBounds` | `number` (sq meters) |
| `computeCentroid(positions)` | Mean center of points | `LatLng` |
| `circleToPolygon(center, radiusMeters, steps?)` | Approximate a circle as a polygon ring | `LatLng[]` |
| `getShapeBounds(shape)` | Bounding box `{ north, south, east, west }` for any shape | `RectangleShape['bounds']` |
| `fitMapToShapes(map, shapes, padding?)` | Pan/zoom map to fit all shapes | `void` |
| `isPointInPolygon(point, polygon)` | Geofence check for a polygon | `boolean` |
| `isPointInCircle(point, center, radiusMeters)` | Geofence check for a circle | `boolean` |
| `isPointInRectangle(point, bounds)` | Geofence check for a rectangle | `boolean` |
| `isPointInShape(point, shape)` | Geofence check for any `AreaShape` | `boolean` |
| `hasSelfIntersection(positions)` | Do polygon edges cross? | `boolean` |
| `toGoogleLatLng(point)` | Convert `{ lat, lng }` → `google.maps.LatLng` | `google.maps.LatLng` |
| `fromGoogleLatLng(gLatLng)` | Convert `google.maps.LatLng` → `{ lat, lng }` | `LatLng` |

> ⚠️ Most geometry functions require the Google Maps **geometry library** (`&libraries=geometry`).

---

### Unit Conversion

```ts
import { convertDistance, convertArea, formatDistance, formatArea } from 'react-map-draw'
```

| Function | Signature | Example |
|----------|-----------|---------|
| `convertDistance` | `(meters, to: Units) → number` | `convertDistance(1000, 'kilometers')` → `1` |
| `convertArea` | `(sqMeters, to: AreaUnits) → number` | `convertArea(10000, 'hectares')` → `1` |
| `formatDistance` | `(meters, unit, decimals?) → string` | `formatDistance(2000, 'kilometers')` → `"2.00 km"` |
| `formatArea` | `(sqMeters, unit, decimals?) → string` | `formatArea(10000, 'hectares')` → `"1.00 ha"` |

**Supported units:**
- Distance (`Units`): `'meters' | 'kilometers' | 'feet' | 'miles'`
- Area (`AreaUnits`): `'sqm' | 'sqft' | 'hectares' | 'acres'`

---

### GeoJSON

```ts
import {
  shapeToGeoJSON,
  shapesToGeoJSON,
  geoJSONToLatLngs,
  geoJSONToShape,
  geoJSONToShapes,
} from 'react-map-draw'
```

| Function | What it does |
|----------|-------------|
| `shapeToGeoJSON(shape)` | Convert one shape → GeoJSON Feature |
| `shapesToGeoJSON(shapes)` | Convert many shapes → GeoJSON FeatureCollection |
| `geoJSONToLatLngs(feature)` | Extract `LatLng[]` from a GeoJSON Feature |
| `geoJSONToShape(feature)` | Parse a GeoJSON Feature back into a typed `AnyShape` |
| `geoJSONToShapes(collection)` | Parse a GeoJSON FeatureCollection back into `AnyShape[]` |

---

### Guards

```ts
import { isMapsLoaded, isGeometryLoaded } from 'react-map-draw'
```

| Function | Returns | Use case |
|----------|---------|----------|
| `isMapsLoaded()` | `boolean` | Check before rendering any tool |
| `isGeometryLoaded()` | `boolean` | Check before calling geometry functions |

---

## Types

```ts
import type {
  LatLng,
  Units,
  AreaUnits,
  ShapeType,          // 'point' | 'path' | 'polygon' | 'rectangle' | 'circle'
  DrawingMode,        // ShapeType | 'none'
  PointShape,
  PathShape,
  PolygonShape,
  RectangleShape,
  CircleShape,
  AreaShape,          // PolygonShape | RectangleShape | CircleShape
  AnyShape,           // PointShape | PathShape | AreaShape
  ShapeLayerStyle,
  GeoJSONFeature,
  GeoJSONFeatureCollection,
  MapToolsErrorCode,
} from 'react-map-draw'

import { MapToolsError } from 'react-map-draw'
```
