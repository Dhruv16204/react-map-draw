import { useEffect, useRef } from 'react'
import type { LatLng } from '../types'
import { fromGoogleLatLng, toGoogleLatLng } from '../utils/geometry'

/**
 * Keeps a ref synced to the latest value via `useEffect` (React 19 / react-hooks/refs safe).
 */
export function useLatestRef<T>(value: T): { readonly current: T } {
  const ref = useRef(value)
  useEffect(() => {
    ref.current = value
  }, [value])
  return ref
}

type VertexIconOptions = {
  scale?: number
  fillColor?: string
  strokeColor?: string
  strokeWeight?: number
}

/**
 * Creates a crisp circular symbol icon for drawing vertices and anchors.
 */
export function createVertexIcon(
  color: string,
  options: VertexIconOptions = {}
): google.maps.Symbol {
  return {
    path: google.maps.SymbolPath.CIRCLE,
    scale: options.scale ?? 5,
    fillColor: options.fillColor ?? color,
    fillOpacity: 1,
    strokeColor: options.strokeColor ?? '#ffffff',
    strokeWeight: options.strokeWeight ?? 2,
  }
}

type VertexMarkerOptions = {
  isStart?: boolean
  clickable?: boolean
  title?: string
  scale?: number
}

/**
 * Places a vertex marker on the map. Non-start markers default to `clickable: false`
 * so rapid clicking near existing vertices is never swallowed by the marker overlay.
 */
export function createVertexMarker(
  map: google.maps.Map,
  position: LatLng | google.maps.LatLng,
  color: string,
  options: VertexMarkerOptions = {}
): google.maps.Marker {
  const pos = position instanceof google.maps.LatLng ? position : toGoogleLatLng(position)
  const isStart = options.isStart ?? false
  const markerOptions: google.maps.MarkerOptions = {
    position: pos,
    map,
    clickable: options.clickable ?? false,
    icon: createVertexIcon(color, {
      scale: options.scale ?? (isStart ? 7 : 5),
      fillColor: isStart ? '#ffffff' : color,
      strokeColor: isStart ? color : '#ffffff',
      strokeWeight: isStart ? 3 : 2,
    }),
  }
  if (options.title !== undefined) {
    markerOptions.title = options.title
  }
  if (options.clickable) {
    markerOptions.cursor = 'pointer'
  }
  return new google.maps.Marker(markerOptions)
}

/**
 * Creates a non-clickable dashed polyline for live cursor rubber-band previews.
 */
export function createDashedPreviewLine(
  map: google.maps.Map,
  strokeColor: string,
  strokeWeight = 2
): google.maps.Polyline {
  return new google.maps.Polyline({
    map,
    strokeColor,
    strokeOpacity: 0,
    strokeWeight,
    geodesic: true,
    clickable: false,
    icons: [
      {
        icon: {
          path: 'M 0,-1 0,1',
          strokeOpacity: 0.85,
          strokeWeight,
          scale: 3,
        },
        offset: '0',
        repeat: '12px',
      },
    ],
  })
}

/**
 * Temporarily disables map double-click zoom while a drawing tool is active,
 * restoring the original setting on cleanup.
 */
export function suppressDoubleClickZoom(map: google.maps.Map): () => void {
  const previous = map.get('disableDoubleClickZoom') as boolean | undefined
  map.setOptions({ disableDoubleClickZoom: true })
  return () => {
    map.setOptions({ disableDoubleClickZoom: previous ?? false })
  }
}

/**
 * Binds `set_at`, `insert_at`, and `remove_at` on a Google Maps MVCArray path
 * and returns a cleanup function.
 */
export function bindEditablePathListeners(
  path: google.maps.MVCArray<google.maps.LatLng>,
  onEdit: () => void
): () => void {
  const listeners = [
    path.addListener('set_at', onEdit),
    path.addListener('insert_at', onEdit),
    path.addListener('remove_at', onEdit),
  ]
  return () => {
    listeners.forEach((l) => google.maps.event.removeListener(l))
  }
}

/**
 * Extracts plain `{ lat, lng }` coordinates from a Google Maps MVCArray path.
 */
export function readPathLatLngs(
  path: google.maps.MVCArray<google.maps.LatLng> | null | undefined
): LatLng[] {
  if (!path) return []
  const out: LatLng[] = []
  path.forEach((ll) => out.push(fromGoogleLatLng(ll)))
  return out
}

function isEditableElementFocused(): boolean {
  if (typeof document === 'undefined') return false
  const tag = document.activeElement?.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
}

type DrawingShortcutOptions = {
  map: google.maps.Map
  onUndo?: () => void
  onCancel?: () => void
}

/**
 * Attaches right-click / Backspace to undo the last point and Escape to cancel drawing.
 */
export function attachDrawingShortcuts({
  map,
  onUndo,
  onCancel,
}: DrawingShortcutOptions): () => void {
  const rightClickListener = onUndo
    ? map.addListener('rightclick', () => {
        onUndo()
      })
    : null

  function handleKeyDown(e: KeyboardEvent) {
    if (isEditableElementFocused()) return
    if (e.key === 'Escape' && onCancel) {
      e.preventDefault()
      onCancel()
    } else if ((e.key === 'Backspace' || ((e.ctrlKey || e.metaKey) && e.key === 'z')) && onUndo) {
      e.preventDefault()
      onUndo()
    }
  }

  window.addEventListener('keydown', handleKeyDown)
  return () => {
    if (rightClickListener) {
      google.maps.event.removeListener(rightClickListener)
    }
    window.removeEventListener('keydown', handleKeyDown)
  }
}

/**
 * Computes an adaptive close threshold in meters from the current map zoom so
 * clicking near the first vertex feels consistent whether zoomed out or zoomed in.
 */
export function getAdaptiveCloseThreshold(
  map: google.maps.Map,
  fallbackMeters: number
): number {
  const zoom = map.getZoom()
  if (zoom == null) return fallbackMeters
  // ~156543 m/px at zoom 0, scale to ~18px target radius
  const metersPerPixel = 156543.03392 * Math.cos(((map.getCenter()?.lat() ?? 0) * Math.PI) / 180) / Math.pow(2, zoom)
  return Math.max(metersPerPixel * 18, Math.min(fallbackMeters, 15))
}
