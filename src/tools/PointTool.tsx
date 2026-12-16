import { useEffect, useRef } from 'react'
import { useMapContext } from '../context/MapContext'
import type { LatLng } from '../types'
import { fromGoogleLatLng } from '../utils/geometry'
import { useLatestRef } from './drawingHelpers'

type PointToolProps = {
  onSelect: (point: LatLng) => void
  cursor?: string
  showMarker?: boolean
  markerOptions?: google.maps.MarkerOptions
}

export function PointTool({
  onSelect,
  cursor = 'crosshair',
  showMarker = true,
  markerOptions,
}: PointToolProps) {
  const { map } = useMapContext()
  const markerRef = useRef<google.maps.Marker | null>(null)
  const onSelectRef = useLatestRef(onSelect)

  useEffect(() => {
    map.setOptions({ draggableCursor: cursor })
    const listener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return

      if (showMarker) {
        if (!markerRef.current) {
          markerRef.current = new google.maps.Marker({
            position: e.latLng,
            map,
            clickable: false,
            ...markerOptions,
          })
        } else {
          markerRef.current.setPosition(e.latLng)
        }
      }

      onSelectRef.current(fromGoogleLatLng(e.latLng))
    })

    return () => {
      map.setOptions({ draggableCursor: '' })
      google.maps.event.removeListener(listener)
      markerRef.current?.setMap(null)
      markerRef.current = null
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, cursor, showMarker, markerOptions])

  return null
}
