import { vi } from 'vitest'

function MockLatLng(this: any, lat: number, lng: number) {
  return { lat: () => lat, lng: () => lng }
}

function MockLatLngBounds(this: any, sw: { lat: number; lng: number }, ne: { lat: number; lng: number }) {
  return {
    getNorthEast: () => new (MockLatLng as any)(ne.lat, ne.lng),
    getSouthWest: () => new (MockLatLng as any)(sw.lat, sw.lng),
  }
}

const mockLatLng = (lat: number, lng: number) => ({ lat: () => lat, lng: () => lng })
const mockMVCArray = (items: unknown[] = []) => ({
  addListener: vi.fn(() => ({ remove: vi.fn() })),
  forEach: (cb: (item: unknown, i: number) => void) => items.forEach(cb),
  getLength: () => items.length,
  getAt: (i: number) => items[i],
})

function MockMarker(this: any) {
  return {
    setMap: vi.fn(),
    setPosition: vi.fn(),
    setIcon: vi.fn(),
    setLabel: vi.fn(),
    addListener: vi.fn(),
  }
}
function MockPolyline(this: any) { return { setMap: vi.fn(), setPath: vi.fn(), setOptions: vi.fn(), getPath: vi.fn(() => mockMVCArray()), addListener: vi.fn() } }
function MockPolygon(this: any) { return { setMap: vi.fn(), setOptions: vi.fn(), getPath: vi.fn(() => mockMVCArray()), addListener: vi.fn() } }
function MockCircle(this: any) { return { setMap: vi.fn(), setRadius: vi.fn(), setOptions: vi.fn(), getRadius: vi.fn(() => 100), getCenter: vi.fn(() => mockLatLng(0, 0)), addListener: vi.fn() } }
function MockRectangle(this: any) { return { setMap: vi.fn(), setBounds: vi.fn(), setOptions: vi.fn(), getBounds: vi.fn(() => new (MockLatLngBounds as any)({ lat: 0, lng: 0 }, { lat: 1, lng: 1 })), addListener: vi.fn() } }

if (typeof (globalThis as any).window === 'undefined') {
  ;(globalThis as any).window = globalThis
}

;(globalThis as any).google = {
  maps: {
    LatLng: vi.fn(MockLatLng as any),
    LatLngBounds: vi.fn(MockLatLngBounds as any),
    Marker: vi.fn(MockMarker as any),
    Polyline: vi.fn(MockPolyline as any),
    Polygon: vi.fn(MockPolygon as any),
    Circle: vi.fn(MockCircle as any),
    Rectangle: vi.fn(MockRectangle as any),
    SymbolPath: { CIRCLE: 0 },
    event: { addListener: vi.fn(() => ({ remove: vi.fn() })), removeListener: vi.fn(), clearInstanceListeners: vi.fn() },
    geometry: {
      spherical: {
        computeDistanceBetween: vi.fn(() => 1000),
        computeArea: vi.fn(() => 5000),
        computeLength: vi.fn(() => 2000),
        computeHeading: vi.fn(() => 45),
      },
      poly: { containsLocation: vi.fn(() => true) },
    },
  },
} as unknown as typeof google
