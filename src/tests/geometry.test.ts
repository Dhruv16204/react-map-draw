import { describe, it, expect, vi } from 'vitest'
import {
  computeDistance,
  computePolygonArea,
  computeCircleArea,
  computeCentroid,
  circleToPolygon,
  getShapeBounds,
  hasSelfIntersection,
  isPointInPolygon,
  isPointInCircle,
  isPointInRectangle,
  isPointInShape,
  toGoogleLatLng,
  fromGoogleLatLng,
} from '../utils/geometry'
import { MapToolsError } from '../types'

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

describe('computeCentroid', () => {
  it('averages lat/lng positions', () => {
    expect(computeCentroid([{ lat: 0, lng: 0 }, { lat: 2, lng: 4 }])).toEqual({ lat: 1, lng: 2 })
  })
  it('throws MapToolsError on empty array', () => {
    expect(() => computeCentroid([])).toThrow(MapToolsError)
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

describe('isPointInCircle', () => {
  it('returns true when distance <= radiusMeters', () => {
    vi.mocked(google.maps.geometry.spherical.computeDistanceBetween).mockReturnValue(250)
    expect(isPointInCircle({ lat: 0, lng: 0 }, { lat: 0, lng: 0.002 }, 500)).toBe(true)
  })
  it('returns false when distance > radiusMeters', () => {
    vi.mocked(google.maps.geometry.spherical.computeDistanceBetween).mockReturnValue(750)
    expect(isPointInCircle({ lat: 0, lng: 0 }, { lat: 0, lng: 0.008 }, 500)).toBe(false)
  })
})

describe('isPointInRectangle', () => {
  const bounds = { north: 23, south: 22, east: 74, west: 73 }
  it('returns true for point inside bounds', () => {
    expect(isPointInRectangle({ lat: 22.5, lng: 73.5 }, bounds)).toBe(true)
  })
  it('returns false for point outside bounds', () => {
    expect(isPointInRectangle({ lat: 24, lng: 73.5 }, bounds)).toBe(false)
  })
  it('handles antimeridian wrapping', () => {
    const wrapped = { north: 10, south: -10, east: -170, west: 170 }
    expect(isPointInRectangle({ lat: 0, lng: 175 }, wrapped)).toBe(true)
    expect(isPointInRectangle({ lat: 0, lng: 0 }, wrapped)).toBe(false)
  })
})

describe('isPointInShape', () => {
  it('supports circle, rectangle, and polygon shapes', () => {
    vi.mocked(google.maps.geometry.spherical.computeDistanceBetween).mockReturnValue(100)
    expect(
      isPointInShape(
        { lat: 22.3, lng: 73.1 },
        { type: 'circle', center: { lat: 22.3, lng: 73.1 }, radiusMeters: 500, areaSqMeters: 0 }
      )
    ).toBe(true)

    expect(
      isPointInShape(
        { lat: 22.5, lng: 73.5 },
        { type: 'rectangle', bounds: { north: 23, south: 22, east: 74, west: 73 }, areaSqMeters: 0 }
      )
    ).toBe(true)

    vi.mocked(google.maps.geometry.poly.containsLocation).mockReturnValue(false)
    expect(
      isPointInShape(
        { lat: 0, lng: 0 },
        {
          type: 'polygon',
          positions: [{ lat: 1, lng: 1 }, { lat: 2, lng: 1 }, { lat: 2, lng: 2 }],
          areaSqMeters: 0,
          perimeterMeters: 0,
        }
      )
    ).toBe(false)
  })
})

describe('circleToPolygon', () => {
  it('returns the requested number of vertices around the center', () => {
    const ring = circleToPolygon({ lat: 22.3, lng: 73.1 }, 1000, 32)
    expect(ring).toHaveLength(32)
    expect(ring[0]!.lat).toBeGreaterThan(22.3)
  })
  it('throws on invalid step count', () => {
    expect(() => circleToPolygon({ lat: 0, lng: 0 }, 100, 2)).toThrow(MapToolsError)
  })
})

describe('getShapeBounds', () => {
  it('computes bounds for polygon and point shapes', () => {
    expect(
      getShapeBounds({ type: 'point', position: { lat: 22.3, lng: 73.1 } })
    ).toEqual({ north: 22.3, south: 22.3, east: 73.1, west: 73.1 })

    expect(
      getShapeBounds({
        type: 'polygon',
        positions: [{ lat: 22, lng: 73 }, { lat: 23, lng: 74 }, { lat: 22.5, lng: 73.2 }],
        areaSqMeters: 0,
        perimeterMeters: 0,
      })
    ).toEqual({ north: 23, south: 22, east: 74, west: 73 })
  })
})
