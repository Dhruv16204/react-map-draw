// Context
export { MapProvider, useMapContext } from './context/MapContext'

// Components & Tools
export { ShapeLayer } from './components/ShapeLayer'
export type { ShapeLayerStyle } from './components/ShapeLayer'
export { PointTool } from './tools/PointTool'
export { PathTool } from './tools/PathTool'
export { PolygonTool } from './tools/PolygonTool'
export { RectangleTool } from './tools/RectangleTool'
export { CircleTool } from './tools/CircleTool'

// Hooks
export { useUndoRedo } from './hooks/useUndoRedo'

// Utils
export { convertDistance, convertArea, formatDistance, formatArea } from './utils/units'
export {
  computeDistance,
  computePathLength,
  computePolygonArea,
  computePolygonPerimeter,
  computeCircleArea,
  computeRectangleArea,
  computeCentroid,
  circleToPolygon,
  getShapeBounds,
  fitMapToShapes,
  isPointInPolygon,
  isPointInCircle,
  isPointInRectangle,
  isPointInShape,
  hasSelfIntersection,
  toGoogleLatLng,
  fromGoogleLatLng,
} from './utils/geometry'
export {
  shapeToGeoJSON,
  shapesToGeoJSON,
  geoJSONToLatLngs,
  geoJSONToShape,
  geoJSONToShapes,
} from './utils/geojson'
export type { GeoJSONFeature, GeoJSONFeatureCollection } from './utils/geojson'
export { isMapsLoaded, isGeometryLoaded } from './utils/guards'

// Types
export type {
  LatLng,
  Units,
  AreaUnits,
  ShapeType,
  DrawingMode,
  PointShape,
  PathShape,
  PolygonShape,
  RectangleShape,
  CircleShape,
  AreaShape,
  AnyShape,
  MapToolsErrorCode,
} from './types'
export { MapToolsError } from './types'
