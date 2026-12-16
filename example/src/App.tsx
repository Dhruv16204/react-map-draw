import { useState, useEffect, useMemo } from 'react'
import { GoogleMap, LoadScript } from '@react-google-maps/api'
import {
  MapProvider,
  ShapeLayer,
  PointTool,
  PathTool,
  PolygonTool,
  RectangleTool,
  CircleTool,
  formatDistance,
  formatArea,
  computeCircleArea,
  computeRectangleArea,
  computePolygonArea,
  computePolygonPerimeter,
  computePathLength,
  fitMapToShapes,
  isPointInShape,
  isMapsLoaded,
  fromGoogleLatLng,
} from 'react-map-draw'
import type { AreaShape, AnyShape, Units, AreaUnits } from 'react-map-draw'
import {
  DARK_MAP_STYLES,
  LIBRARIES,
  MAP_CENTER,
  MAP_STYLE,
  type MapTheme,
  type ToolType,
} from './constants'
import { MapToolbar } from './components/MapToolbar'
import { InspectorSidebar } from './components/InspectorSidebar'

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''

function isAreaShape(shape: AnyShape): shape is AreaShape {
  return shape.type === 'polygon' || shape.type === 'rectangle' || shape.type === 'circle'
}

function NoKeyScreen() {
  return (
    <div className="empty-screen">
      <div className="empty-card">
        <h2>Google Maps API Key Required</h2>
        <p>Add a Google Maps API key with Maps JavaScript API and Geometry library enabled.</p>
        <ol>
          <li>Copy <code>example/.env.example</code> to <code>example/.env</code></li>
          <li>Set <code>VITE_GOOGLE_MAPS_API_KEY=your_key</code></li>
          <li>Restart the dev server</li>
        </ol>
      </div>
    </div>
  )
}

export default function App() {
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [activeTool, setActiveTool] = useState<ToolType>('none')
  const [mapTheme, setMapTheme] = useState<MapTheme>('light')
  const [savedShapes, setSavedShapes] = useState<AnyShape[]>([])
  const [currentShapes, setCurrentShapes] = useState<AnyShape[]>([])
  const [toolSessionKey, setToolSessionKey] = useState(0)
  const [distanceUnit, setDistanceUnit] = useState<Units>('meters')
  const [areaUnit, setAreaUnit] = useState<AreaUnits>('sqm')
  const [info, setInfo] = useState<Record<string, string>>({})
  const [hudStat, setHudStat] = useState('')

  const [testLat, setTestLat] = useState('')
  const [testLng, setTestLng] = useState('')
  const [geofenceResult, setGeofenceResult] = useState<boolean | null>(null)
  const [pickingTestPoint, setPickingTestPoint] = useState(false)

  const allShapes = useMemo(() => [...savedShapes, ...currentShapes], [savedShapes, currentShapes])
  const areaShapes = useMemo(() => allShapes.filter(isAreaShape), [allShapes])
  const targetFenceShape = areaShapes[areaShapes.length - 1] ?? null

  useEffect(() => {
    if (!map) return
    if (mapTheme === 'satellite') {
      map.setMapTypeId('hybrid')
      map.setOptions({ styles: null })
    } else if (mapTheme === 'dark') {
      map.setMapTypeId('roadmap')
      map.setOptions({ styles: DARK_MAP_STYLES })
    } else {
      map.setMapTypeId('roadmap')
      map.setOptions({ styles: null })
    }
  }, [map, mapTheme])

  useEffect(() => {
    if (!map || !pickingTestPoint || !targetFenceShape) return
    map.setOptions({ draggableCursor: 'crosshair' })
    const listener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return
      const pt = fromGoogleLatLng(e.latLng)
      setTestLat(pt.lat.toFixed(6))
      setTestLng(pt.lng.toFixed(6))
      setGeofenceResult(isPointInShape(pt, targetFenceShape))
      setPickingTestPoint(false)
    })
    return () => {
      google.maps.event.removeListener(listener)
      map.setOptions({ draggableCursor: '' })
    }
  }, [map, pickingTestPoint, targetFenceShape])

  if (!API_KEY) return <NoKeyScreen />

  function commitCurrentAndReset() {
    if (currentShapes.length > 0) {
      setSavedShapes((prev) => [...prev, ...currentShapes])
      setCurrentShapes([])
    }
    setToolSessionKey((k) => k + 1)
    setInfo({})
    setHudStat('')
    setGeofenceResult(null)
    setPickingTestPoint(false)
  }

  function selectTool(tool: ToolType) {
    commitCurrentAndReset()
    setActiveTool(tool === activeTool ? 'none' : tool)
  }

  function clearAll() {
    setActiveTool('none')
    setSavedShapes([])
    setCurrentShapes([])
    setInfo({})
    setHudStat('')
    setGeofenceResult(null)
    setPickingTestPoint(false)
  }

  function checkManualPoint() {
    if (!targetFenceShape) return
    const lat = parseFloat(testLat)
    const lng = parseFloat(testLng)
    if (isNaN(lat) || isNaN(lng)) return
    setGeofenceResult(isPointInShape({ lat, lng }, targetFenceShape))
  }

  const canDrawAnother =
    currentShapes.length > 0 &&
    ['path', 'polygon', 'rectangle', 'circle'].includes(activeTool)

  return (
    <LoadScript googleMapsApiKey={API_KEY} libraries={LIBRARIES}>
      <div className="workspace">
        <InspectorSidebar
          mapReady={!!(map && isMapsLoaded())}
          info={info}
          distanceUnit={distanceUnit}
          areaUnit={areaUnit}
          onDistanceUnitChange={setDistanceUnit}
          onAreaUnitChange={setAreaUnit}
          targetFenceShape={targetFenceShape}
          pickingTestPoint={pickingTestPoint}
          testLat={testLat}
          testLng={testLng}
          geofenceResult={geofenceResult}
          onTogglePickPoint={() => setPickingTestPoint((v) => !v)}
          onTestLatChange={setTestLat}
          onTestLngChange={setTestLng}
          onCheckPoint={checkManualPoint}
          savedShapes={savedShapes}
          currentShapes={currentShapes}
          onRemoveSavedShape={(idx) => {
            setSavedShapes((prev) => prev.filter((_, i) => i !== idx))
            setGeofenceResult(null)
          }}
          onFitAll={() => {
            if (map) fitMapToShapes(map, allShapes)
          }}
          onClearAll={clearAll}
        />

        <main className="canvas">
          <MapToolbar
            activeTool={activeTool}
            canDrawAnother={canDrawAnother}
            hudStat={hudStat}
            mapTheme={mapTheme}
            onSelectTool={selectTool}
            onDrawAnother={commitCurrentAndReset}
            onThemeChange={setMapTheme}
          />

          <GoogleMap
            mapContainerStyle={MAP_STYLE}
            center={MAP_CENTER}
            zoom={13}
            onLoad={(m) => setMap(m)}
            options={{
              streetViewControl: false,
              mapTypeControl: false,
              fullscreenControl: false,
            }}
          >
            {map && (
              <MapProvider map={map}>
                <ShapeLayer shapes={savedShapes} />
                {activeTool === 'point' && (
                  <PointTool
                    onSelect={(point) => {
                      setCurrentShapes([{ type: 'point', position: point }])
                      setHudStat(`${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`)
                      setInfo({
                        Status: 'Selected',
                        Latitude: point.lat.toFixed(6),
                        Longitude: point.lng.toFixed(6),
                      })
                    }}
                  />
                )}

                {activeTool === 'path' && (
                  <PathTool
                    key={`path-${toolSessionKey}`}
                    editable
                    onComplete={(shape) => {
                      setCurrentShapes([shape])
                      const len = formatDistance(shape.lengthMeters, distanceUnit)
                      setHudStat(len)
                      setInfo({
                        Status: 'Complete',
                        Vertices: String(shape.positions.length),
                        Length: len,
                      })
                    }}
                    onChange={(positions, lengthMeters) => {
                      const len = formatDistance(lengthMeters, distanceUnit)
                      setHudStat(`${positions.length} pts · ${len}`)
                      setInfo({
                        Status: positions.length === 0 ? 'Cleared' : 'Editing',
                        Vertices: String(positions.length),
                        Length: len,
                      })
                      setCurrentShapes(
                        positions.length >= 2
                          ? [{ type: 'path', positions, lengthMeters: computePathLength(positions) }]
                          : []
                      )
                    }}
                  />
                )}

                {activeTool === 'polygon' && (
                  <PolygonTool
                    key={`polygon-${toolSessionKey}`}
                    editable
                    onComplete={(shape) => {
                      setCurrentShapes([shape])
                      const areaStr = formatArea(shape.areaSqMeters, areaUnit)
                      setHudStat(areaStr)
                      setInfo({
                        Status: 'Complete',
                        Vertices: String(shape.positions.length),
                        Area: areaStr,
                        Perimeter: formatDistance(shape.perimeterMeters, distanceUnit),
                      })
                    }}
                    onChange={(positions) => {
                      const hasArea = positions.length >= 3
                      const areaStr = hasArea ? formatArea(computePolygonArea(positions), areaUnit) : '—'
                      setHudStat(`${positions.length} vertices${hasArea ? ` · ${areaStr}` : ''}`)
                      setInfo({
                        Status: positions.length === 0 ? 'Cleared' : 'Editing',
                        Vertices: String(positions.length),
                        Area: areaStr,
                        Perimeter: hasArea ? formatDistance(computePolygonPerimeter(positions), distanceUnit) : '—',
                      })
                      setCurrentShapes(
                        hasArea
                          ? [
                              {
                                type: 'polygon',
                                positions,
                                areaSqMeters: computePolygonArea(positions),
                                perimeterMeters: computePolygonPerimeter(positions),
                              },
                            ]
                          : []
                      )
                    }}
                    onSelfIntersection={() => {
                      setHudStat('Edges cannot cross')
                      setInfo({
                        Status: 'Self-intersection',
                        Action: 'Undo last vertex to continue',
                      })
                    }}
                  />
                )}

                {activeTool === 'rectangle' && (
                  <RectangleTool
                    key={`rectangle-${toolSessionKey}`}
                    editable
                    onComplete={(shape) => {
                      setCurrentShapes([shape])
                      const areaStr = formatArea(shape.areaSqMeters, areaUnit)
                      setHudStat(areaStr)
                      setInfo({
                        Status: 'Complete',
                        Area: areaStr,
                        North: shape.bounds.north.toFixed(5),
                        South: shape.bounds.south.toFixed(5),
                        East: shape.bounds.east.toFixed(5),
                        West: shape.bounds.west.toFixed(5),
                      })
                    }}
                    onChange={(bounds) => {
                      const ne = bounds.getNorthEast()
                      const sw = bounds.getSouthWest()
                      const areaSqMeters = computeRectangleArea(bounds)
                      const areaStr = formatArea(areaSqMeters, areaUnit)
                      setHudStat(areaStr)
                      setInfo({
                        Status: 'Sizing',
                        Area: areaStr,
                        North: ne.lat().toFixed(5),
                        South: sw.lat().toFixed(5),
                        East: ne.lng().toFixed(5),
                        West: sw.lng().toFixed(5),
                      })
                      setCurrentShapes((prev) =>
                        prev.length > 0
                          ? [
                              {
                                type: 'rectangle',
                                bounds: { north: ne.lat(), south: sw.lat(), east: ne.lng(), west: sw.lng() },
                                areaSqMeters,
                              },
                            ]
                          : prev
                      )
                    }}
                  />
                )}

                {activeTool === 'circle' && (
                  <CircleTool
                    key={`circle-${toolSessionKey}`}
                    editable
                    onComplete={(shape) => {
                      setCurrentShapes([shape])
                      const radStr = formatDistance(shape.radiusMeters, distanceUnit)
                      const areaStr = formatArea(shape.areaSqMeters, areaUnit)
                      setHudStat(`r = ${radStr}`)
                      setInfo({
                        Status: 'Complete',
                        Center: `${shape.center.lat.toFixed(5)}, ${shape.center.lng.toFixed(5)}`,
                        Radius: radStr,
                        Area: areaStr,
                      })
                    }}
                    onChange={(center, radiusMeters) => {
                      const radStr = formatDistance(radiusMeters, distanceUnit)
                      const areaSqMeters = computeCircleArea(radiusMeters)
                      const areaStr = formatArea(areaSqMeters, areaUnit)
                      setHudStat(`r = ${radStr} · ${areaStr}`)
                      setInfo({
                        Status: 'Sizing',
                        Center: `${center.lat.toFixed(5)}, ${center.lng.toFixed(5)}`,
                        Radius: radStr,
                        Area: areaStr,
                      })
                      setCurrentShapes((prev) =>
                        prev.length > 0
                          ? [{ type: 'circle', center, radiusMeters, areaSqMeters }]
                          : prev
                      )
                    }}
                  />
                )}
              </MapProvider>
            )}
          </GoogleMap>
        </main>
      </div>
    </LoadScript>
  )
}
