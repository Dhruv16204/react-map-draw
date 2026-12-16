export type LatLng = { lat: number; lng: number }
export type Units = 'meters' | 'kilometers' | 'feet' | 'miles'
export type AreaUnits = 'sqm' | 'sqft' | 'hectares' | 'acres'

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
export type AnyShape = PointShape | PathShape | AreaShape

// Viewport <-> LatLng projection (~3.2 km x 2.0 km window around Vadodara)
export const VIEW_WIDTH = 680
export const VIEW_HEIGHT = 420
const ORIGIN_LAT = 22.316
const ORIGIN_LNG = 73.165
const LAT_SPAN = 0.018
const LNG_SPAN = 0.031

export function svgToLatLng(x: number, y: number): LatLng {
  return {
    lat: Number((ORIGIN_LAT - (y / VIEW_HEIGHT) * LAT_SPAN).toFixed(6)),
    lng: Number((ORIGIN_LNG + (x / VIEW_WIDTH) * LNG_SPAN).toFixed(6)),
  }
}

export function latLngToSvg(p: LatLng): { x: number; y: number } {
  return {
    x: ((p.lng - ORIGIN_LNG) / LNG_SPAN) * VIEW_WIDTH,
    y: ((ORIGIN_LAT - p.lat) / LAT_SPAN) * VIEW_HEIGHT,
  }
}

const R = 6378137

export function computeDistance(a: LatLng, b: LatLng): number {
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const lat1 = (a.lat * Math.PI) / 180
  const lat2 = (b.lat * Math.PI) / 180
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function computePathLength(positions: LatLng[]): number {
  let total = 0
  for (let i = 1; i < positions.length; i++) {
    total += computeDistance(positions[i - 1]!, positions[i]!)
  }
  return total
}

export function computePolygonPerimeter(positions: LatLng[]): number {
  if (positions.length < 2) return 0
  return computePathLength([...positions, positions[0]!])
}

export function computePolygonArea(positions: LatLng[]): number {
  if (positions.length < 3) return 0
  let total = 0
  for (let i = 0; i < positions.length; i++) {
    const p1 = positions[i]!
    const p2 = positions[(i + 1) % positions.length]!
    const lat1 = (p1.lat * Math.PI) / 180
    const lat2 = (p2.lat * Math.PI) / 180
    const dLng = ((p2.lng - p1.lng) * Math.PI) / 180
    total += dLng * (2 + Math.sin(lat1) + Math.sin(lat2))
  }
  return Math.abs((total * R * R) / 2)
}

export function computeCircleArea(radiusMeters: number): number {
  return Math.PI * radiusMeters * radiusMeters
}

export function computeRectangleArea(bounds: RectangleShape['bounds']): number {
  const nw = { lat: bounds.north, lng: bounds.west }
  const ne = { lat: bounds.north, lng: bounds.east }
  const sw = { lat: bounds.south, lng: bounds.west }
  return computeDistance(nw, ne) * computeDistance(nw, sw)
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

export function isPointInShape(point: LatLng, shape: AreaShape): boolean {
  switch (shape.type) {
    case 'circle':
      return computeDistance(point, shape.center) <= shape.radiusMeters
    case 'rectangle':
      return (
        point.lat >= shape.bounds.south &&
        point.lat <= shape.bounds.north &&
        point.lng >= shape.bounds.west &&
        point.lng <= shape.bounds.east
      )
    case 'polygon': {
      let inside = false
      const pts = shape.positions
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i]!.lng
        const yi = pts[i]!.lat
        const xj = pts[j]!.lng
        const yj = pts[j]!.lat
        const intersect =
          yi > point.lat !== yj > point.lat &&
          point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi
        if (intersect) inside = !inside
      }
      return inside
    }
  }
}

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

export function formatDistance(meters: number, unit: Units): string {
  const labels: Record<Units, string> = { meters: 'm', kilometers: 'km', feet: 'ft', miles: 'mi' }
  return `${(meters * DISTANCE_FACTORS[unit]).toFixed(2)} ${labels[unit]}`
}

export function formatArea(sqMeters: number, unit: AreaUnits): string {
  const labels: Record<AreaUnits, string> = { sqm: 'm²', sqft: 'ft²', hectares: 'ha', acres: 'ac' }
  return `${(sqMeters * AREA_FACTORS[unit]).toFixed(2)} ${labels[unit]}`
}

export function shapesToGeoJSON(shapes: AnyShape[]) {
  return {
    type: 'FeatureCollection',
    features: shapes.map((shape) => {
      switch (shape.type) {
        case 'point':
          return {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [shape.position.lng, shape.position.lat] },
            properties: { shapeType: 'point' },
          }
        case 'path':
          return {
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: shape.positions.map((p) => [p.lng, p.lat]),
            },
            properties: { shapeType: 'path', lengthMeters: Math.round(shape.lengthMeters) },
          }
        case 'polygon':
          return {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: [
                [...shape.positions, shape.positions[0]!].map((p) => [p.lng, p.lat]),
              ],
            },
            properties: {
              shapeType: 'polygon',
              areaSqMeters: Math.round(shape.areaSqMeters),
              perimeterMeters: Math.round(shape.perimeterMeters),
            },
          }
        case 'rectangle': {
          const { north, south, east, west } = shape.bounds
          return {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: [[[west, north], [east, north], [east, south], [west, south], [west, north]]],
            },
            properties: {
              shapeType: 'rectangle',
              areaSqMeters: Math.round(shape.areaSqMeters),
              ...shape.bounds,
            },
          }
        }
        case 'circle':
          return {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [shape.center.lng, shape.center.lat] },
            properties: {
              shapeType: 'circle',
              radiusMeters: Math.round(shape.radiusMeters),
              areaSqMeters: Math.round(shape.areaSqMeters),
            },
          }
      }
    }),
  }
}
