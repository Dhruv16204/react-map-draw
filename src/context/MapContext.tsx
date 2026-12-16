import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { DrawingMode } from '../types'
import { assertMapsLoaded } from '../utils/guards'

type MapContextValue = {
  map: google.maps.Map
  mode: DrawingMode
  setMode: (mode: DrawingMode) => void
}

const MapContext = createContext<MapContextValue | null>(null)

type MapProviderProps = {
  map: google.maps.Map
  mode?: DrawingMode
  onModeChange?: (mode: DrawingMode) => void
  children: ReactNode
}

export function MapProvider({ map, mode = 'none', onModeChange, children }: MapProviderProps) {
  assertMapsLoaded()
  const value = useMemo<MapContextValue>(
    () => ({ map, mode, setMode: (m) => onModeChange?.(m) }),
    [map, mode, onModeChange]
  )
  return <MapContext.Provider value={value}>{children}</MapContext.Provider>
}

export function useMapContext(): MapContextValue {
  const ctx = useContext(MapContext)
  if (!ctx) {
    throw new Error(
      '[react-map-draw] useMapContext must be used inside a <MapProvider>. ' +
        'Wrap your tool components with <MapProvider map={map}>.'
    )
  }
  return ctx
}
