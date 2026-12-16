import { useEffect, useRef, useCallback } from 'react'
import { useMapContext } from '../context/MapContext'
import type { LatLng, PolygonShape } from '../types'
import {
  fromGoogleLatLng,
  toGoogleLatLng,
  computePolygonArea,
  computePolygonPerimeter,
  hasSelfIntersection,
  computeDistance,
} from '../utils/geometry'
import {
  attachDrawingShortcuts,
  bindEditablePathListeners,
  createDashedPreviewLine,
  createVertexIcon,
  createVertexMarker,
  getAdaptiveCloseThreshold,
  readPathLatLngs,
  suppressDoubleClickZoom,
  useLatestRef,
} from './drawingHelpers'

type PolygonToolProps = {
  onComplete?: (shape: PolygonShape) => void
  onChange?: (positions: LatLng[]) => void
  onSelfIntersection?: () => void
  minVertices?: number
  editable?: boolean
  initialPositions?: LatLng[]
  strokeColor?: string
  fillColor?: string
  strokeOpacity?: number
  fillOpacity?: number
  strokeWeight?: number
  /** Distance in meters — clicking within this range of the first vertex closes the polygon */
  closeThresholdMeters?: number
}

export function PolygonTool({
  onComplete,
  onChange,
  onSelfIntersection,
  minVertices = 3,
  editable = false,
  initialPositions,
  strokeColor = '#2563EB',
  fillColor = '#2563EB',
  strokeOpacity = 1,
  fillOpacity = 0.2,
  strokeWeight = 2,
  closeThresholdMeters = 50,
}: PolygonToolProps) {
  const { map } = useMapContext()
  const verticesRef = useRef<LatLng[]>(initialPositions ? [...initialPositions] : [])
  const polygonRef = useRef<google.maps.Polygon | null>(null)
  const previewPolyRef = useRef<google.maps.Polygon | null>(null)
  const solidLineRef = useRef<google.maps.Polyline | null>(null)
  const previewLineRef = useRef<google.maps.Polyline | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])
  const isCompleteRef = useRef(!!initialPositions?.length)
  const editCleanupRef = useRef<(() => void) | null>(null)
  const startMarkerClickRef = useRef<google.maps.MapsEventListener | null>(null)

  const onCompleteRef = useLatestRef(onComplete)
  const onChangeRef = useLatestRef(onChange)
  const onSelfIntersectionRef = useLatestRef(onSelfIntersection)
  const editableRef = useLatestRef(editable)

  const getPositions = useCallback((): LatLng[] => {
    return readPathLatLngs(polygonRef.current?.getPath())
  }, [])

  // Reactively toggle editable on an already-completed polygon
  useEffect(() => {
    if (!polygonRef.current) return
    polygonRef.current.setOptions({ editable })
    editCleanupRef.current?.()
    editCleanupRef.current = null
    if (editable) {
      editCleanupRef.current = bindEditablePathListeners(polygonRef.current.getPath(), () => {
        onChangeRef.current?.(getPositions())
      })
    }
  }, [editable, getPositions, onChangeRef])

  useEffect(() => {
    map.setOptions({ draggableCursor: isCompleteRef.current ? '' : 'crosshair' })

    function clearDraftOverlays() {
      previewPolyRef.current?.setMap(null)
      previewPolyRef.current = null
      solidLineRef.current?.setMap(null)
      solidLineRef.current = null
      previewLineRef.current?.setMap(null)
      previewLineRef.current = null
      if (startMarkerClickRef.current) {
        google.maps.event.removeListener(startMarkerClickRef.current)
        startMarkerClickRef.current = null
      }
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current = []
    }

    if (initialPositions?.length) {
      const polygon = new google.maps.Polygon({
        paths: initialPositions.map(toGoogleLatLng),
        map,
        strokeColor,
        fillColor,
        strokeOpacity,
        fillOpacity,
        strokeWeight,
        editable: editableRef.current,
        geodesic: true,
      })
      polygonRef.current = polygon
      if (editableRef.current) {
        editCleanupRef.current = bindEditablePathListeners(polygon.getPath(), () => {
          onChangeRef.current?.(getPositions())
        })
      }
      return () => {
        editCleanupRef.current?.()
        editCleanupRef.current = null
        polygon.setMap(null)
        polygonRef.current = null
        map.setOptions({ draggableCursor: '' })
      }
    }

    const restoreDblClickZoom = suppressDoubleClickZoom(map)

    const solidLine = new google.maps.Polyline({
      map,
      strokeColor,
      strokeOpacity: 0.9,
      strokeWeight,
      geodesic: true,
      clickable: false,
    })
    solidLineRef.current = solidLine

    const previewLine = createDashedPreviewLine(map, strokeColor, strokeWeight)
    previewLineRef.current = previewLine

    const previewPoly = new google.maps.Polygon({
      map,
      strokeOpacity: 0,
      fillColor,
      fillOpacity: Math.min(fillOpacity * 0.65, 0.25),
      geodesic: true,
      clickable: false,
    })
    previewPolyRef.current = previewPoly

    function setStartHighlight(highlighted: boolean) {
      const firstMarker = markersRef.current[0]
      if (!firstMarker) return
      firstMarker.setIcon(
        createVertexIcon(highlighted ? '#10B981' : strokeColor, {
          scale: highlighted ? 9 : 7,
          fillColor: highlighted ? '#10B981' : '#ffffff',
          strokeColor: highlighted ? '#ffffff' : strokeColor,
          strokeWeight: 3,
        })
      )
    }

    function syncDraftVisuals(cursor?: LatLng) {
      const verts = verticesRef.current
      const gVerts = verts.map(toGoogleLatLng)
      solidLine.setPath(gVerts)

      const last = verts[verts.length - 1]
      const first = verts[0]
      if (cursor && last && first) {
        const threshold = getAdaptiveCloseThreshold(map, closeThresholdMeters)
        const nearStart = verts.length >= minVertices && computeDistance(cursor, first) < threshold
        setStartHighlight(nearStart)
        const target = nearStart ? first : cursor
        const previewPath =
          verts.length >= 2
            ? [toGoogleLatLng(last), toGoogleLatLng(target), toGoogleLatLng(first)]
            : [toGoogleLatLng(last), toGoogleLatLng(target)]
        previewLine.setPath(previewPath)
        previewPoly.setPath(verts.length >= 2 ? [...gVerts, toGoogleLatLng(target)] : [])
      } else {
        setStartHighlight(false)
        previewLine.setPath([])
        previewPoly.setPath(verts.length >= 3 ? gVerts : [])
      }
    }

    function tryFinish(positions: LatLng[]) {
      if (positions.length < minVertices) return
      if (hasSelfIntersection(positions)) {
        solidLine.setOptions({ strokeColor: '#EF4444' })
        window.setTimeout(() => {
          solidLineRef.current?.setOptions({ strokeColor })
        }, 700)
        onSelfIntersectionRef.current?.()
        return
      }

      isCompleteRef.current = true
      map.setOptions({ draggableCursor: '' })
      clearDraftOverlays()
      restoreDblClickZoom()

      const polygon = new google.maps.Polygon({
        paths: positions.map(toGoogleLatLng),
        map,
        strokeColor,
        fillColor,
        strokeOpacity,
        fillOpacity,
        strokeWeight,
        editable: editableRef.current,
        geodesic: true,
      })
      polygonRef.current = polygon

      if (editableRef.current) {
        editCleanupRef.current = bindEditablePathListeners(polygon.getPath(), () => {
          onChangeRef.current?.(getPositions())
        })
      }

      onCompleteRef.current?.({
        type: 'polygon',
        positions,
        areaSqMeters: computePolygonArea(positions),
        perimeterMeters: computePolygonPerimeter(positions),
      })
    }

    function undoLastVertex() {
      if (isCompleteRef.current || verticesRef.current.length === 0) return
      verticesRef.current.pop()
      markersRef.current.pop()?.setMap(null)
      if (verticesRef.current.length === 0 && startMarkerClickRef.current) {
        google.maps.event.removeListener(startMarkerClickRef.current)
        startMarkerClickRef.current = null
      }
      syncDraftVisuals()
      onChangeRef.current?.([...verticesRef.current])
    }

    function cancelDraft() {
      if (isCompleteRef.current) return
      verticesRef.current = []
      if (startMarkerClickRef.current) {
        google.maps.event.removeListener(startMarkerClickRef.current)
        startMarkerClickRef.current = null
      }
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current = []
      syncDraftVisuals()
      onChangeRef.current?.([])
    }

    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || isCompleteRef.current) return
      const point = fromGoogleLatLng(e.latLng)

      const first = verticesRef.current[0]
      if (first && verticesRef.current.length >= minVertices) {
        const threshold = getAdaptiveCloseThreshold(map, closeThresholdMeters)
        if (computeDistance(point, first) < threshold) {
          tryFinish([...verticesRef.current])
          return
        }
      }

      const isFirst = verticesRef.current.length === 0
      verticesRef.current.push(point)

      const marker = createVertexMarker(map, e.latLng, strokeColor, {
        isStart: isFirst,
        clickable: isFirst,
        ...(isFirst ? { title: 'Click to close shape' } : {}),
      })
      if (isFirst) {
        startMarkerClickRef.current = marker.addListener('click', () => {
          if (isCompleteRef.current || verticesRef.current.length < minVertices) return
          tryFinish([...verticesRef.current])
        })
      }

      markersRef.current.push(marker)
      syncDraftVisuals(point)
      onChangeRef.current?.([...verticesRef.current])
    })

    const moveListener = map.addListener('mousemove', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || isCompleteRef.current || verticesRef.current.length === 0) return
      syncDraftVisuals(fromGoogleLatLng(e.latLng))
    })

    const dblClickListener = map.addListener('dblclick', (e: google.maps.MapMouseEvent) => {
      if (isCompleteRef.current) return
      e.stop?.()
      const len = verticesRef.current.length
      if (len > minVertices) {
        const last = verticesRef.current[len - 1]
        const prev = verticesRef.current[len - 2]
        if (last && prev && computeDistance(last, prev) < 2) {
          verticesRef.current.pop()
          markersRef.current.pop()?.setMap(null)
        }
      }
      if (verticesRef.current.length < minVertices) return
      tryFinish([...verticesRef.current])
    })

    const cleanupShortcuts = attachDrawingShortcuts({
      map,
      onUndo: undoLastVertex,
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
      clearDraftOverlays()
      polygonRef.current?.setMap(null)
      polygonRef.current = null
      verticesRef.current = []
      isCompleteRef.current = false
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, strokeColor, fillColor, strokeOpacity, fillOpacity, strokeWeight])

  return null
}
