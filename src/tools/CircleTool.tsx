import { useEffect, useRef } from 'react'
import { useMapContext } from '../context/MapContext'
import type { LatLng, CircleShape } from '../types'
import { fromGoogleLatLng, toGoogleLatLng, computeCircleArea, computeDistance } from '../utils/geometry'
import { attachDrawingShortcuts, createDashedPreviewLine, createVertexMarker, useLatestRef } from './drawingHelpers'

type CircleToolProps = {
  onComplete?: (shape: CircleShape) => void
  onChange?: (center: LatLng, radiusMeters: number) => void
  editable?: boolean
  multiple?: boolean
  initialCenter?: LatLng
  initialRadius?: number
  strokeColor?: string
  fillColor?: string
  strokeOpacity?: number
  fillOpacity?: number
  strokeWeight?: number
}

export function CircleTool({
  onComplete,
  onChange,
  editable = false,
  multiple = false,
  initialCenter,
  initialRadius,
  strokeColor = '#DC2626',
  fillColor = '#DC2626',
  strokeOpacity = 0.9,
  fillOpacity = 0.15,
  strokeWeight = 2,
}: CircleToolProps) {
  const { map } = useMapContext()
  const circleRef = useRef<google.maps.Circle | null>(null)
  const completedCirclesRef = useRef<google.maps.Circle[]>([])
  const editListenersRef = useRef<google.maps.MapsEventListener[]>([])
  const centerMarkerRef = useRef<google.maps.Marker | null>(null)
  const radiusLineRef = useRef<google.maps.Polyline | null>(null)
  const centerRef = useRef<LatLng | null>(initialCenter ?? null)
  const phaseRef = useRef<'idle' | 'center-set'>(initialCenter ? 'center-set' : 'idle')
  const isCompleteRef = useRef(!!(initialCenter && initialRadius != null))

  const onCompleteRef = useLatestRef(onComplete)
  const onChangeRef = useLatestRef(onChange)
  const editableRef = useLatestRef(editable)
  const multipleRef = useLatestRef(multiple)

  useEffect(() => {
    if (isCompleteRef.current) {
      map.setOptions({ draggableCursor: '' })
    } else {
      map.setOptions({ draggableCursor: 'crosshair' })
    }

    if (initialCenter && initialRadius != null) {
      const circle = new google.maps.Circle({
        center: toGoogleLatLng(initialCenter),
        radius: initialRadius,
        map,
        strokeColor,
        fillColor,
        strokeOpacity,
        fillOpacity,
        strokeWeight,
        editable: editableRef.current,
      })
      circleRef.current = circle
      if (editableRef.current) {
        const notify = () => {
          const c = circle.getCenter()
          if (c) onChangeRef.current?.(fromGoogleLatLng(c), circle.getRadius())
        }
        editListenersRef.current.push(
          circle.addListener('radius_changed', notify),
          circle.addListener('center_changed', notify)
        )
      }
      return () => {
        editListenersRef.current.forEach((l) => google.maps.event.removeListener(l))
        editListenersRef.current = []
        circle.setMap(null)
        circleRef.current = null
        map.setOptions({ draggableCursor: '' })
      }
    }

    function clearDraft() {
      if (isCompleteRef.current || phaseRef.current !== 'center-set') return
      circleRef.current?.setMap(null)
      circleRef.current = null
      centerMarkerRef.current?.setMap(null)
      centerMarkerRef.current = null
      radiusLineRef.current?.setMap(null)
      radiusLineRef.current = null
      centerRef.current = null
      phaseRef.current = 'idle'
    }

    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || isCompleteRef.current) return

      if (phaseRef.current === 'idle') {
        centerRef.current = fromGoogleLatLng(e.latLng)
        phaseRef.current = 'center-set'
        centerMarkerRef.current = createVertexMarker(map, e.latLng, strokeColor, { isStart: true })
        radiusLineRef.current = createDashedPreviewLine(map, strokeColor, 2)
        radiusLineRef.current.setPath([e.latLng, e.latLng])
        circleRef.current = new google.maps.Circle({
          center: e.latLng,
          radius: 1,
          map,
          strokeColor,
          fillColor,
          strokeOpacity,
          fillOpacity,
          strokeWeight,
          clickable: false,
        })
      } else if (phaseRef.current === 'center-set' && centerRef.current) {
        const radiusMeters = Math.max(
          computeDistance(centerRef.current, fromGoogleLatLng(e.latLng)),
          1
        )
        const finalCenter = centerRef.current
        const circle = circleRef.current
        if (circle) {
          circle.setRadius(radiusMeters)
          circle.setOptions({ editable: editableRef.current, clickable: true })
          completedCirclesRef.current.push(circle)
          if (editableRef.current) {
            const notify = () => {
              const c = circle.getCenter()
              if (c) onChangeRef.current?.(fromGoogleLatLng(c), circle.getRadius())
            }
            editListenersRef.current.push(
              circle.addListener('radius_changed', notify),
              circle.addListener('center_changed', notify)
            )
          }
        }

        centerMarkerRef.current?.setMap(null)
        centerMarkerRef.current = null
        radiusLineRef.current?.setMap(null)
        radiusLineRef.current = null

        circleRef.current = null
        phaseRef.current = 'idle'
        centerRef.current = null

        if (!multipleRef.current) {
          isCompleteRef.current = true
          map.setOptions({ draggableCursor: '' })
        }

        onCompleteRef.current?.({
          type: 'circle',
          center: finalCenter,
          radiusMeters,
          areaSqMeters: computeCircleArea(radiusMeters),
        })
      }
    })

    const moveListener = map.addListener('mousemove', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || isCompleteRef.current || phaseRef.current !== 'center-set' || !centerRef.current) return
      const r = computeDistance(centerRef.current, fromGoogleLatLng(e.latLng))
      circleRef.current?.setRadius(Math.max(r, 1))
      radiusLineRef.current?.setPath([toGoogleLatLng(centerRef.current), e.latLng])
      onChangeRef.current?.(centerRef.current, r)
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
      circleRef.current?.setMap(null)
      circleRef.current = null
      completedCirclesRef.current.forEach((c) => c.setMap(null))
      completedCirclesRef.current = []
      centerMarkerRef.current?.setMap(null)
      centerMarkerRef.current = null
      radiusLineRef.current?.setMap(null)
      radiusLineRef.current = null
      centerRef.current = null
      phaseRef.current = 'idle'
      isCompleteRef.current = false
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, strokeColor, fillColor, strokeOpacity, fillOpacity, strokeWeight])

  return null
}
