import { MapToolsError } from '../types'
import type { AnyShape, AreaShape, LatLng, RectangleShape } from '../types'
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
  if (positions.length === 0) {
    throw new MapToolsError('INVALID_SHAPE', 'Cannot compute centroid of an empty position list.')
  }
  const lat = positions.reduce((s, p) => s + p.lat, 0) / positions.length
  const lng = positions.reduce((s, p) => s + p.lng, 0) / positions.length
  return { lat, lng }
}

export function isPointInPolygon(point: LatLng, polygonPositions: LatLng[]): boolean {
  assertGeometryLoaded()
  const poly = new google.maps.Polygon({ paths: polygonPositions.map(toGoogleLatLng) })
  return google.maps.geometry.poly.containsLocation(toGoogleLatLng(point), poly)
}

export function isPointInCircle(
  point: LatLng,
  center: LatLng,
  radiusMeters: number
): boolean {
  return computeDistance(point, center) <= radiusMeters
}

export function isPointInRectangle(
  point: LatLng,
  bounds: RectangleShape['bounds']
): boolean {
  const inLat = point.lat >= bounds.south && point.lat <= bounds.north
  if (!inLat) return false
  // Handle antimeridian wrap when west > east
  if (bounds.west <= bounds.east) {
    return point.lng >= bounds.west && point.lng <= bounds.east
  }
  return point.lng >= bounds.west || point.lng <= bounds.east
}

/**
 * Checks whether a coordinate falls inside any area shape (polygon, rectangle, or circle).
 */
export function isPointInShape(point: LatLng, shape: AreaShape): boolean {
  switch (shape.type) {
    case 'polygon':
      return isPointInPolygon(point, shape.positions)
    case 'rectangle':
      return isPointInRectangle(point, shape.bounds)
    case 'circle':
      return isPointInCircle(point, shape.center, shape.radiusMeters)
  }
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

const EARTH_RADIUS_METERS = 6378137

/**
 * Approximates a circle as a geodesic polygon ring of `steps` vertices (useful for GeoJSON/PostGIS).
 */
export function circleToPolygon(
  center: LatLng,
  radiusMeters: number,
  steps = 64
): LatLng[] {
  if (steps < 3 || radiusMeters < 0) {
    throw new MapToolsError('INVALID_SHAPE', 'circleToPolygon requires steps >= 3 and radiusMeters >= 0.')
  }
  const lat1 = (center.lat * Math.PI) / 180
  const lng1 = (center.lng * Math.PI) / 180
  const d = radiusMeters / EARTH_RADIUS_METERS
  const sinLat1 = Math.sin(lat1)
  const cosLat1 = Math.cos(lat1)
  const sinD = Math.sin(d)
  const cosD = Math.cos(d)

  const positions: LatLng[] = []
  for (let i = 0; i < steps; i++) {
    const bearing = (i / steps) * 2 * Math.PI
    const lat2 = Math.asin(sinLat1 * cosD + cosLat1 * sinD * Math.cos(bearing))
    const lng2 =
      lng1 +
      Math.atan2(
        Math.sin(bearing) * sinD * cosLat1,
        cosD - sinLat1 * Math.sin(lat2)
      )
    const normalizedLng = (((lng2 * 180) / Math.PI + 540) % 360) - 180
    positions.push({
      lat: (lat2 * 180) / Math.PI,
      lng: normalizedLng,
    })
  }
  return positions
}

function boundsFromPositions(positions: LatLng[]): RectangleShape['bounds'] {
  if (positions.length === 0) {
    throw new MapToolsError('INVALID_SHAPE', 'Cannot compute bounds of an empty position list.')
  }
  let north = -Infinity
  let south = Infinity
  let east = -Infinity
  let west = Infinity
  for (const p of positions) {
    if (p.lat > north) north = p.lat
    if (p.lat < south) south = p.lat
    if (p.lng > east) east = p.lng
    if (p.lng < west) west = p.lng
  }
  return { north, south, east, west }
}

/**
 * Returns the bounding box `{ north, south, east, west }` for any shape.
 */
export function getShapeBounds(shape: AnyShape): RectangleShape['bounds'] {
  switch (shape.type) {
    case 'point':
      return {
        north: shape.position.lat,
        south: shape.position.lat,
        east: shape.position.lng,
        west: shape.position.lng,
      }
    case 'path':
    case 'polygon':
      return boundsFromPositions(shape.positions)
    case 'rectangle':
      return { ...shape.bounds }
    case 'circle':
      return boundsFromPositions(circleToPolygon(shape.center, shape.radiusMeters, 16))
  }
}

/**
 * Pans/zooms a Google Map so all provided shapes fit comfortably inside the viewport.
 */
export function fitMapToShapes(
  map: google.maps.Map,
  shapes: AnyShape[],
  padding: number | google.maps.Padding = 48
): void {
  if (shapes.length === 0) return
  if (shapes.length === 1 && shapes[0]!.type === 'point') {
    map.panTo(toGoogleLatLng(shapes[0]!.position))
    return
  }
  const gBounds = new google.maps.LatLngBounds()
  for (const shape of shapes) {
    const b = getShapeBounds(shape)
    gBounds.extend(toGoogleLatLng({ lat: b.south, lng: b.west }))
    gBounds.extend(toGoogleLatLng({ lat: b.north, lng: b.east }))
  }
  map.fitBounds(gBounds, padding)
}
