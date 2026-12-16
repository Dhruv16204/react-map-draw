import { useEffect, useRef } from 'react'
import { useMapContext } from '../context/MapContext'
import type { LatLng, RectangleShape } from '../types'
import { fromGoogleLatLng, computeRectangleArea } from '../utils/geometry'
import { attachDrawingShortcuts, createVertexMarker, useLatestRef } from './drawingHelpers'

type RectangleToolProps = {
  onComplete?: (shape: RectangleShape) => void
  onChange?: (bounds: google.maps.LatLngBounds) => void
  editable?: boolean
  multiple?: boolean
  initialBounds?: RectangleShape['bounds']
  strokeColor?: string
  fillColor?: string
  strokeOpacity?: number
  fillOpacity?: number
  strokeWeight?: number
}

function buildBounds(a: LatLng, b: LatLng): google.maps.LatLngBounds {
  return new google.maps.LatLngBounds(
    { lat: Math.min(a.lat, b.lat), lng: Math.min(a.lng, b.lng) },
    { lat: Math.max(a.lat, b.lat), lng: Math.max(a.lng, b.lng) }
  )
}

export function RectangleTool({
  onComplete,
  onChange,
  editable = false,
  multiple = false,
  initialBounds,
  strokeColor = '#7C3AED',
  fillColor = '#7C3AED',
  strokeOpacity = 0.9,
  fillOpacity = 0.15,
  strokeWeight = 2,
}: RectangleToolProps) {
  const { map } = useMapContext()
  const rectRef = useRef<google.maps.Rectangle | null>(null)
  const completedRectsRef = useRef<google.maps.Rectangle[]>([])
  const editListenersRef = useRef<google.maps.MapsEventListener[]>([])
  const cornerMarkerRef = useRef<google.maps.Marker | null>(null)
  const firstCornerRef = useRef<LatLng | null>(null)
  const phaseRef = useRef<'idle' | 'corner-set'>('idle')
  const isCompleteRef = useRef(!!initialBounds)

  const onCompleteRef = useLatestRef(onComplete)
  const onChangeRef = useLatestRef(onChange)
  const editableRef = useLatestRef(editable)
  const multipleRef = useLatestRef(multiple)

  useEffect(() => {
    map.setOptions({ draggableCursor: isCompleteRef.current ? '' : 'crosshair' })

    if (initialBounds) {
      const rect = new google.maps.Rectangle({
        bounds: initialBounds,
        map,
        strokeColor,
        fillColor,
        strokeOpacity,
        fillOpacity,
        strokeWeight,
        editable: editableRef.current,
      })
      rectRef.current = rect
      if (editableRef.current) {
        const listener = rect.addListener('bounds_changed', () => {
          const b = rect.getBounds()
          if (b) onChangeRef.current?.(b)
        })
        editListenersRef.current.push(listener)
      }
      return () => {
        editListenersRef.current.forEach((l) => google.maps.event.removeListener(l))
        editListenersRef.current = []
        rect.setMap(null)
        rectRef.current = null
        map.setOptions({ draggableCursor: '' })
      }
    }

    function clearDraft() {
      if (isCompleteRef.current || phaseRef.current !== 'corner-set') return
      rectRef.current?.setMap(null)
      rectRef.current = null
      cornerMarkerRef.current?.setMap(null)
      cornerMarkerRef.current = null
      firstCornerRef.current = null
      phaseRef.current = 'idle'
    }

    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || isCompleteRef.current) return

      if (phaseRef.current === 'idle') {
        firstCornerRef.current = fromGoogleLatLng(e.latLng)
        phaseRef.current = 'corner-set'
        cornerMarkerRef.current = createVertexMarker(map, e.latLng, strokeColor, { isStart: true })
        rectRef.current = new google.maps.Rectangle({
          bounds: new google.maps.LatLngBounds(e.latLng, e.latLng),
          map,
          strokeColor,
          fillColor,
          strokeOpacity,
          fillOpacity,
          strokeWeight,
          clickable: false,
        })
      } else if (phaseRef.current === 'corner-set' && firstCornerRef.current) {
        const second = fromGoogleLatLng(e.latLng)
        const bounds = buildBounds(firstCornerRef.current, second)
        const rect = rectRef.current
        if (rect) {
          rect.setBounds(bounds)
          rect.setOptions({ editable: editableRef.current, clickable: true })
          completedRectsRef.current.push(rect)
          if (editableRef.current) {
            const listener = rect.addListener('bounds_changed', () => {
              const b = rect.getBounds()
              if (b) onChangeRef.current?.(b)
            })
            editListenersRef.current.push(listener)
          }
        }

        cornerMarkerRef.current?.setMap(null)
        cornerMarkerRef.current = null

        rectRef.current = null
        phaseRef.current = 'idle'
        firstCornerRef.current = null

        if (!multipleRef.current) {
          isCompleteRef.current = true
          map.setOptions({ draggableCursor: '' })
        }

        const ne = bounds.getNorthEast()
        const sw = bounds.getSouthWest()
        onCompleteRef.current?.({
          type: 'rectangle',
          bounds: { north: ne.lat(), south: sw.lat(), east: ne.lng(), west: sw.lng() },
          areaSqMeters: computeRectangleArea(bounds),
        })
      }
    })

    const moveListener = map.addListener('mousemove', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || isCompleteRef.current || phaseRef.current !== 'corner-set' || !firstCornerRef.current) return
      const bounds = buildBounds(firstCornerRef.current, fromGoogleLatLng(e.latLng))
      rectRef.current?.setBounds(bounds)
      onChangeRef.current?.(bounds)
    })

    const cleanupShortcuts = attachDrawingShortcuts({
      map,
      onUndo: clearDraft,
      onCancel: clearDraft,
    })

    return () => {
      map.setOptions({ draggableCursor: '' })
      google.maps.event.removeListener(clickListener)
      google.maps.event.removeListener(moveListener)
      cleanupShortcuts()
      editListenersRef.current.forEach((l) => google.maps.event.removeListener(l))
      editListenersRef.current = []
      rectRef.current?.setMap(null)
      rectRef.current = null
      completedRectsRef.current.forEach((r) => r.setMap(null))
      completedRectsRef.current = []
      cornerMarkerRef.current?.setMap(null)
      cornerMarkerRef.current = null
      firstCornerRef.current = null
      phaseRef.current = 'idle'
      isCompleteRef.current = false
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, strokeColor, fillColor, strokeOpacity, fillOpacity, strokeWeight])

  return null
}
