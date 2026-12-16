import { useEffect } from 'react'
import { useMapContext } from '../context/MapContext'
import type { AnyShape } from '../types'
import { toGoogleLatLng } from '../utils/geometry'
import { useLatestRef } from '../tools/drawingHelpers'

export type ShapeLayerStyle = {
  strokeColor?: string
  fillColor?: string
  strokeOpacity?: number
  fillOpacity?: number
  strokeWeight?: number
}

type ShapeLayerProps = {
  shapes: AnyShape[]
  clickable?: boolean
  onShapeClick?: (shape: AnyShape, index: number) => void
  style?: ShapeLayerStyle
}

const DEFAULT_COLORS: Record<AnyShape['type'], string> = {
  point: '#2563EB',
  path: '#16A34A',
  polygon: '#2563EB',
  rectangle: '#7C3AED',
  circle: '#DC2626',
}

/**
 * Renders saved shapes (`AnyShape[]`) on the map inside `<MapProvider>`.
 */
export function ShapeLayer({
  shapes,
  clickable = false,
  onShapeClick,
  style,
}: ShapeLayerProps) {
  const { map } = useMapContext()
  const onShapeClickRef = useLatestRef(onShapeClick)
  const hasClickHandler = !!onShapeClick

  useEffect(() => {
    if (shapes.length === 0) return

    const isClickable = clickable || hasClickHandler
    const overlays: Array<{ setMap: (m: google.maps.Map | null) => void }> = []
    const listeners: google.maps.MapsEventListener[] = []

    shapes.forEach((shape, index) => {
      const color = style?.strokeColor ?? DEFAULT_COLORS[shape.type]
      const fillColor = style?.fillColor ?? color
      const strokeOpacity = style?.strokeOpacity ?? 0.85
      const fillOpacity = style?.fillOpacity ?? 0.14
      const strokeWeight = style?.strokeWeight ?? 2

      let overlay:
        | google.maps.Marker
        | google.maps.Polyline
        | google.maps.Polygon
        | google.maps.Rectangle
        | google.maps.Circle

      switch (shape.type) {
        case 'point':
          overlay = new google.maps.Marker({
            position: toGoogleLatLng(shape.position),
            map,
            clickable: isClickable,
          })
          break
        case 'path':
          overlay = new google.maps.Polyline({
            path: shape.positions.map(toGoogleLatLng),
            map,
            strokeColor: color,
            strokeWeight: style?.strokeWeight ?? 3,
            strokeOpacity,
            geodesic: true,
            clickable: isClickable,
          })
          break
        case 'polygon':
          overlay = new google.maps.Polygon({
            paths: shape.positions.map(toGoogleLatLng),
            map,
            strokeColor: color,
            fillColor,
            strokeOpacity,
            fillOpacity,
            strokeWeight,
            geodesic: true,
            clickable: isClickable,
          })
          break
        case 'rectangle':
          overlay = new google.maps.Rectangle({
            bounds: shape.bounds,
            map,
            strokeColor: color,
            fillColor,
            strokeOpacity,
            fillOpacity,
            strokeWeight,
            clickable: isClickable,
          })
          break
        case 'circle':
          overlay = new google.maps.Circle({
            center: toGoogleLatLng(shape.center),
            radius: shape.radiusMeters,
            map,
            strokeColor: color,
            fillColor,
            strokeOpacity,
            fillOpacity,
            strokeWeight,
            clickable: isClickable,
          })
          break
      }

      if (onShapeClickRef.current) {
        listeners.push(
          overlay.addListener('click', () => {
            onShapeClickRef.current?.(shape, index)
          })
        )
      }
      overlays.push(overlay)
    })

    return () => {
      listeners.forEach((l) => google.maps.event.removeListener(l))
      overlays.forEach((o) => o.setMap(null))
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, shapes, clickable, hasClickHandler, style])

  return null
}
