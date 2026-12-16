import { describe, it, expect } from 'vitest'
import {
  shapeToGeoJSON,
  shapesToGeoJSON,
  geoJSONToLatLngs,
  geoJSONToShape,
  geoJSONToShapes,
} from '../utils/geojson'
import type { CircleShape, PathShape, PointShape, PolygonShape, RectangleShape } from '../types'

const polygon: PolygonShape = {
  type: 'polygon',
  positions: [{ lat: 0, lng: 0 }, { lat: 1, lng: 0 }, { lat: 1, lng: 1 }],
  areaSqMeters: 5000,
  perimeterMeters: 3000,
}
const path: PathShape = { type: 'path', positions: [{ lat: 0, lng: 0 }, { lat: 1, lng: 1 }], lengthMeters: 1000 }
const point: PointShape = { type: 'point', position: { lat: 22.3, lng: 73.1 } }
const circle: CircleShape = {
  type: 'circle',
  center: { lat: 22.3, lng: 73.1 },
  radiusMeters: 450,
  areaSqMeters: Math.PI * 450 * 450,
}
const rectangle: RectangleShape = {
  type: 'rectangle',
  bounds: { north: 23, south: 22, east: 74, west: 73 },
  areaSqMeters: 12000,
}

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

describe('geoJSONToShape / geoJSONToShapes', () => {
  it('round-trips point, path, polygon, rectangle, and circle', () => {
    const all = [point, path, polygon, rectangle, circle]
    const parsed = geoJSONToShapes(shapesToGeoJSON(all))
    expect(parsed).toEqual(all)
  })

  it('parses a plain external Polygon feature without shapeType property', () => {
    const parsed = geoJSONToShape({
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [[[73, 22], [74, 22], [74, 23], [73, 22]]],
      },
      properties: {},
    })
    expect(parsed.type).toBe('polygon')
    if (parsed.type === 'polygon') {
      expect(parsed.positions).toHaveLength(3)
    }
  })
})
