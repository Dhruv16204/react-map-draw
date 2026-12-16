import { MapToolsError } from '../types'
import type { AnyShape, LatLng, RectangleShape } from '../types'
import {
  computeCircleArea,
  computePathLength,
  computePolygonArea,
  computePolygonPerimeter,
  computeRectangleArea,
  toGoogleLatLng,
} from './geometry'
import { isGeometryLoaded } from './guards'

export type GeoJSONFeature = {
  type: 'Feature'
  geometry:
    | { type: 'Point'; coordinates: [number, number] }
    | { type: 'MultiPoint'; coordinates: [number, number][] }
    | { type: 'LineString'; coordinates: [number, number][] }
    | { type: 'Polygon'; coordinates: [number, number][][] }
  properties: Record<string, unknown>
}

export type GeoJSONFeatureCollection = {
  type: 'FeatureCollection'
  features: GeoJSONFeature[]
}

function latLngToCoord(p: LatLng): [number, number] {
  return [p.lng, p.lat]
}

function coordToLatLng(c: [number, number]): LatLng {
  return { lat: c[1], lng: c[0] }
}

function stripClosingCoord(ring: [number, number][]): LatLng[] {
  if (ring.length === 0) return []
  const first = ring[0]!
  const last = ring[ring.length - 1]!
  const isClosed = ring.length > 1 && first[0] === last[0] && first[1] === last[1]
  const openRing = isClosed ? ring.slice(0, -1) : ring
  return openRing.map(coordToLatLng)
}

function extractRectBounds(
  positions: LatLng[],
  props: Record<string, unknown>
): RectangleShape['bounds'] {
  if (
    typeof props.north === 'number' &&
    typeof props.south === 'number' &&
    typeof props.east === 'number' &&
    typeof props.west === 'number'
  ) {
    return { north: props.north, south: props.south, east: props.east, west: props.west }
  }
  const lats = positions.map((p) => p.lat)
  const lngs = positions.map((p) => p.lng)
  return {
    north: Math.max(...lats),
    south: Math.min(...lats),
    east: Math.max(...lngs),
    west: Math.min(...lngs),
  }
}

export function shapeToGeoJSON(shape: AnyShape): GeoJSONFeature {
  switch (shape.type) {
    case 'point':
      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: latLngToCoord(shape.position) },
        properties: { shapeType: 'point' },
      }
    case 'path':
      return {
        type: 'Feature',
        geometry: { type: 'LineString', coordinates: shape.positions.map(latLngToCoord) },
        properties: { shapeType: 'path', lengthMeters: shape.lengthMeters },
      }
    case 'polygon': {
      const first = shape.positions[0]
      const ring = first
        ? [...shape.positions.map(latLngToCoord), latLngToCoord(first)]
        : []
      return {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [ring],
        },
        properties: {
          shapeType: 'polygon',
          areaSqMeters: shape.areaSqMeters,
          perimeterMeters: shape.perimeterMeters,
        },
      }
    }
    case 'rectangle': {
      const { north, south, east, west } = shape.bounds
      const coords: [number, number][] = [
        [west, north],
        [east, north],
        [east, south],
        [west, south],
        [west, north],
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
    case 'Point':
      return [coordToLatLng(geometry.coordinates)]
    case 'MultiPoint':
      return geometry.coordinates.map(coordToLatLng)
    case 'LineString':
      return geometry.coordinates.map(coordToLatLng)
    case 'Polygon':
      return stripClosingCoord(geometry.coordinates[0] ?? [])
  }
}

/**
 * Converts a GeoJSON Feature back into a typed `AnyShape` (preserving circle/rectangle metadata).
 */
export function geoJSONToShape(feature: GeoJSONFeature): AnyShape {
  const { geometry, properties } = feature
  const props = properties ?? {}

  switch (geometry.type) {
    case 'Point': {
      const point = coordToLatLng(geometry.coordinates)
      if (props.shapeType === 'circle' && typeof props.radiusMeters === 'number') {
        const radiusMeters = props.radiusMeters
        return {
          type: 'circle',
          center: point,
          radiusMeters,
          areaSqMeters:
            typeof props.areaSqMeters === 'number'
              ? props.areaSqMeters
              : computeCircleArea(radiusMeters),
        }
      }
      return { type: 'point', position: point }
    }
    case 'LineString': {
      const positions = geometry.coordinates.map(coordToLatLng)
      const lengthMeters =
        typeof props.lengthMeters === 'number'
          ? props.lengthMeters
          : isGeometryLoaded()
            ? computePathLength(positions)
            : 0
      return { type: 'path', positions, lengthMeters }
    }
    case 'Polygon': {
      const positions = stripClosingCoord(geometry.coordinates[0] ?? [])
      if (props.shapeType === 'rectangle') {
        const bounds = extractRectBounds(positions, props)
        let areaSqMeters = typeof props.areaSqMeters === 'number' ? props.areaSqMeters : 0
        if (typeof props.areaSqMeters !== 'number' && isGeometryLoaded()) {
          const gBounds = new google.maps.LatLngBounds(
            toGoogleLatLng({ lat: bounds.south, lng: bounds.west }),
            toGoogleLatLng({ lat: bounds.north, lng: bounds.east })
          )
          areaSqMeters = computeRectangleArea(gBounds)
        }
        return { type: 'rectangle', bounds, areaSqMeters }
      }
      const areaSqMeters =
        typeof props.areaSqMeters === 'number'
          ? props.areaSqMeters
          : isGeometryLoaded()
            ? computePolygonArea(positions)
            : 0
      const perimeterMeters =
        typeof props.perimeterMeters === 'number'
          ? props.perimeterMeters
          : isGeometryLoaded()
            ? computePolygonPerimeter(positions)
            : 0
      return { type: 'polygon', positions, areaSqMeters, perimeterMeters }
    }
    case 'MultiPoint':
      throw new MapToolsError(
        'INVALID_SHAPE',
        'GeoJSON MultiPoint geometry is not supported by geoJSONToShape.'
      )
  }
}

/**
 * Converts a GeoJSON FeatureCollection into an array of typed `AnyShape` values.
 */
export function geoJSONToShapes(collection: GeoJSONFeatureCollection): AnyShape[] {
  return collection.features.map(geoJSONToShape)
}
