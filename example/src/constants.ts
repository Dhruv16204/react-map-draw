import type { AreaUnits, Units } from 'react-map-draw'

export type ToolType = 'point' | 'path' | 'polygon' | 'rectangle' | 'circle' | 'none'
export type MapTheme = 'light' | 'dark' | 'satellite'

export const MAP_CENTER = { lat: 22.3072, lng: 73.1812 }
export const MAP_STYLE = { width: '100%', height: '100%' }
export const LIBRARIES: ('geometry')[] = ['geometry']

export const DARK_MAP_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#1f2430' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1f2430' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8a94a6' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2b3140' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#9ca3af' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#111827' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#475569' }] },
]

export const TOOLS: {
  id: Exclude<ToolType, 'none'>
  name: string
  hint: string
}[] = [
    {
      id: 'polygon',
      name: 'Polygon',
      hint: 'Click to place vertices. Click start point or double-click to close. Backspace or right-click to undo.',
    },
    {
      id: 'rectangle',
      name: 'Rectangle',
      hint: 'Click first corner, then click opposite corner. Esc to cancel.',
    },
    {
      id: 'circle',
      name: 'Circle',
      hint: 'Click center point, then click to set radius. Esc to cancel.',
    },
    {
      id: 'path',
      name: 'Path',
      hint: 'Click to add geodesic segments. Double-click to finish. Backspace or right-click to undo.',
    },
    {
      id: 'point',
      name: 'Point',
      hint: 'Click anywhere on the map to place a marker.',
    },
  ]

export const DISTANCE_UNITS: { value: Units; label: string }[] = [
  { value: 'meters', label: 'm' },
  { value: 'kilometers', label: 'km' },
  { value: 'feet', label: 'ft' },
  { value: 'miles', label: 'mi' },
]

export const AREA_UNITS: { value: AreaUnits; label: string }[] = [
  { value: 'sqm', label: 'm²' },
  { value: 'sqft', label: 'ft²' },
  { value: 'hectares', label: 'ha' },
  { value: 'acres', label: 'ac' },
]
