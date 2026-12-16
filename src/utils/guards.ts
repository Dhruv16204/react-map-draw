import { MapToolsError } from '../types'

export function assertMapsLoaded(): void {
  if (typeof window === 'undefined' || !window.google?.maps) {
    throw new MapToolsError(
      'MAPS_NOT_LOADED',
      '[react-map-draw] Google Maps JavaScript API is not loaded. ' +
        'Make sure you load the script before mounting any tool.'
    )
  }
}

export function assertGeometryLoaded(): void {
  assertMapsLoaded()
  if (!window.google.maps.geometry) {
    throw new MapToolsError(
      'GEOMETRY_NOT_LOADED',
      '[react-map-draw] Google Maps geometry library is not loaded. ' +
        'Add &libraries=geometry to your Maps script URL.\n' +
        'Example: https://maps.googleapis.com/maps/api/js?key=YOUR_KEY&libraries=geometry'
    )
  }
}

export function isMapsLoaded(): boolean {
  return typeof window !== 'undefined' && !!window.google?.maps
}

export function isGeometryLoaded(): boolean {
  return isMapsLoaded() && !!window.google.maps.geometry
}
