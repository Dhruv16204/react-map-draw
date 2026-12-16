import type { Units, AreaUnits } from '../types'

const DISTANCE_FACTORS: Record<Units, number> = {
  meters: 1,
  kilometers: 0.001,
  feet: 3.28084,
  miles: 0.000621371,
}

const AREA_FACTORS: Record<AreaUnits, number> = {
  sqm: 1,
  sqft: 10.7639,
  hectares: 0.0001,
  acres: 0.000247105,
}

export function convertDistance(meters: number, to: Units): number {
  return meters * DISTANCE_FACTORS[to]
}

export function convertArea(sqMeters: number, to: AreaUnits): number {
  return sqMeters * AREA_FACTORS[to]
}

export function formatDistance(meters: number, unit: Units, decimals = 2): string {
  const value = convertDistance(meters, unit)
  const labels: Record<Units, string> = {
    meters: 'm', kilometers: 'km', feet: 'ft', miles: 'mi',
  }
  return `${value.toFixed(decimals)} ${labels[unit]}`
}

export function formatArea(sqMeters: number, unit: AreaUnits, decimals = 2): string {
  const value = convertArea(sqMeters, unit)
  const labels: Record<AreaUnits, string> = {
    sqm: 'm²', sqft: 'ft²', hectares: 'ha', acres: 'ac',
  }
  return `${value.toFixed(decimals)} ${labels[unit]}`
}
