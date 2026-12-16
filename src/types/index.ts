export type LatLng = {
  lat: number
  lng: number
}

export type Units = 'meters' | 'kilometers' | 'feet' | 'miles'
export type AreaUnits = 'sqm' | 'sqft' | 'hectares' | 'acres'

export type ShapeType = 'point' | 'path' | 'polygon' | 'rectangle' | 'circle'
export type DrawingMode = ShapeType | 'none'

export type PointShape = {
  type: 'point'
  position: LatLng
}

export type PathShape = {
  type: 'path'
  positions: LatLng[]
  lengthMeters: number
}

export type PolygonShape = {
  type: 'polygon'
  positions: LatLng[]
  areaSqMeters: number
  perimeterMeters: number
}

export type RectangleShape = {
  type: 'rectangle'
  bounds: {
    north: number
    south: number
    east: number
    west: number
  }
  areaSqMeters: number
}

export type CircleShape = {
  type: 'circle'
  center: LatLng
  radiusMeters: number
  areaSqMeters: number
}

export type AreaShape = PolygonShape | RectangleShape | CircleShape

export type AnyShape =
  | PointShape
  | PathShape
  | AreaShape

export type MapToolsErrorCode =
  | 'MAPS_NOT_LOADED'
  | 'GEOMETRY_NOT_LOADED'
  | 'SELF_INTERSECTION'
  | 'INVALID_SHAPE'

export class MapToolsError extends Error {
  constructor(
    public readonly code: MapToolsErrorCode,
    message: string
  ) {
    super(message)
    this.name = 'MapToolsError'
  }
}
