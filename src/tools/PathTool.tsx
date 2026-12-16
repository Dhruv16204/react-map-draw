import { useEffect, useRef, useCallback } from 'react'
import { useMapContext } from '../context/MapContext'
import type { LatLng, PathShape } from '../types'
import {
  computeDistance,
  computePathLength,
  fromGoogleLatLng,
  toGoogleLatLng,
} from '../utils/geometry'
import {
  attachDrawingShortcuts,
  bindEditablePathListeners,
  createDashedPreviewLine,
  createVertexMarker,
  readPathLatLngs,
  suppressDoubleClickZoom,
  useLatestRef,
} from './drawingHelpers'

type PathToolProps = {
  onComplete?: (shape: PathShape) => void
  onChange?: (positions: LatLng[], lengthMeters: number) => void
  editable?: boolean
  initialPositions?: LatLng[]
  strokeColor?: string
  strokeWeight?: number
  strokeOpacity?: number
}

export function PathTool({
  onComplete,
  onChange,
  editable = false,
  initialPositions,
  strokeColor = '#16A34A',
  strokeWeight = 3,
  strokeOpacity = 0.9,
}: PathToolProps) {
  const { map } = useMapContext()
  const verticesRef = useRef<LatLng[]>(initialPositions ? [...initialPositions] : [])
  const polylineRef = useRef<google.maps.Polyline | null>(null)
  const previewLineRef = useRef<google.maps.Polyline | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])
  const isCompleteRef = useRef(!!initialPositions?.length)
  const editCleanupRef = useRef<(() => void) | null>(null)

  const onCompleteRef = useLatestRef(onComplete)
  const onChangeRef = useLatestRef(onChange)
  const editableRef = useLatestRef(editable)

  const getPositions = useCallback((): LatLng[] => {
    return readPathLatLngs(polylineRef.current?.getPath())
  }, [])

  useEffect(() => {
    if (!polylineRef.current || !isCompleteRef.current) return
    polylineRef.current.setOptions({ editable })
    editCleanupRef.current?.()
    editCleanupRef.current = null
    if (editable) {
      editCleanupRef.current = bindEditablePathListeners(polylineRef.current.getPath(), () => {
        const p = getPositions()
        onChangeRef.current?.(p, computePathLength(p))
      })
    }
  }, [editable, getPositions, onChangeRef])

  useEffect(() => {
    map.setOptions({ draggableCursor: 'crosshair' })

    if (initialPositions?.length) {
      const polyline = new google.maps.Polyline({
        path: initialPositions.map(toGoogleLatLng),
        map,
        strokeColor,
        strokeWeight,
        strokeOpacity,
        editable: editableRef.current,
        geodesic: true,
      })
      polylineRef.current = polyline
      if (editableRef.current) {
        editCleanupRef.current = bindEditablePathListeners(polyline.getPath(), () => {
          const p = getPositions()
          onChangeRef.current?.(p, computePathLength(p))
        })
      }
      return () => {
        editCleanupRef.current?.()
        editCleanupRef.current = null
        polyline.setMap(null)
        polylineRef.current = null
        map.setOptions({ draggableCursor: '' })
      }
    }

    const restoreDblClickZoom = suppressDoubleClickZoom(map)

    const polyline = new google.maps.Polyline({
      map,
      strokeColor,
      strokeWeight,
      strokeOpacity,
      geodesic: true,
      clickable: false,
    })
    polylineRef.current = polyline

    const previewLine = createDashedPreviewLine(map, strokeColor, Math.max(2, strokeWeight - 1))
    previewLineRef.current = previewLine

    function undoLastPoint() {
      if (isCompleteRef.current || verticesRef.current.length === 0) return
      verticesRef.current.pop()
      markersRef.current.pop()?.setMap(null)
      polyline.setPath(verticesRef.current.map(toGoogleLatLng))
      previewLine.setPath([])
      const len = verticesRef.current.length > 1 ? computePathLength(verticesRef.current) : 0
      onChangeRef.current?.([...verticesRef.current], len)
    }

    function cancelDraft() {
      if (isCompleteRef.current) return
      verticesRef.current = []
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current = []
      polyline.setPath([])
      previewLine.setPath([])
      onChangeRef.current?.([], 0)
    }

    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || isCompleteRef.current) return
      const point = fromGoogleLatLng(e.latLng)
      const isFirst = verticesRef.current.length === 0
      verticesRef.current.push(point)
      polyline.setPath(verticesRef.current.map(toGoogleLatLng))
      previewLine.setPath([e.latLng, e.latLng])

      markersRef.current.push(
        createVertexMarker(map, e.latLng, strokeColor, { isStart: isFirst })
      )

      const len = verticesRef.current.length > 1 ? computePathLength(verticesRef.current) : 0
      onChangeRef.current?.([...verticesRef.current], len)
    })

    const moveListener = map.addListener('mousemove', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || isCompleteRef.current) return
      const last = verticesRef.current[verticesRef.current.length - 1]
      if (!last) return
      previewLine.setPath([toGoogleLatLng(last), e.latLng])
    })

    const dblClickListener = map.addListener('dblclick', (e: google.maps.MapMouseEvent) => {
      if (isCompleteRef.current) return
      e.stop?.()
      const len = verticesRef.current.length
      if (len > 2) {
        const last = verticesRef.current[len - 1]
        const prev = verticesRef.current[len - 2]
        if (last && prev && computeDistance(last, prev) < 2) {
          verticesRef.current.pop()
          markersRef.current.pop()?.setMap(null)
          polyline.setPath(verticesRef.current.map(toGoogleLatLng))
        }
      }

      const positions = [...verticesRef.current]
      if (positions.length < 2) return

      isCompleteRef.current = true
      map.setOptions({ draggableCursor: '' })
      previewLine.setMap(null)
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current = []
      restoreDblClickZoom()

      polyline.setOptions({ editable: editableRef.current, clickable: true })
      if (editableRef.current) {
        editCleanupRef.current = bindEditablePathListeners(polyline.getPath(), () => {
          const p = getPositions()
          onChangeRef.current?.(p, computePathLength(p))
        })
      }

      onCompleteRef.current?.({
        type: 'path',
        positions,
        lengthMeters: computePathLength(positions),
      })
    })

    const cleanupShortcuts = attachDrawingShortcuts({
      map,
      onUndo: undoLastPoint,
      onCancel: cancelDraft,
    })

    return () => {
      map.setOptions({ draggableCursor: '' })
      restoreDblClickZoom()
      google.maps.event.removeListener(clickListener)
      google.maps.event.removeListener(moveListener)
      google.maps.event.removeListener(dblClickListener)
      cleanupShortcuts()
      editCleanupRef.current?.()
      editCleanupRef.current = null
      previewLine.setMap(null)
      previewLineRef.current = null
      polyline.setMap(null)
      polylineRef.current = null
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current = []
      verticesRef.current = []
      isCompleteRef.current = false
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, strokeColor, strokeWeight, strokeOpacity])

  return null
}
