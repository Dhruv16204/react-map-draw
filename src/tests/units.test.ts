import { describe, it, expect } from 'vitest'
import { convertDistance, convertArea, formatDistance, formatArea } from '../utils/units'

describe('convertDistance', () => {
  it('meters → meters', () => expect(convertDistance(1000, 'meters')).toBe(1000))
  it('meters → km', () => expect(convertDistance(1000, 'kilometers')).toBeCloseTo(1))
  it('meters → miles', () => expect(convertDistance(1609.34, 'miles')).toBeCloseTo(1, 0))
  it('meters → feet', () => expect(convertDistance(1, 'feet')).toBeCloseTo(3.28084, 3))
})

describe('convertArea', () => {
  it('sqm → sqm', () => expect(convertArea(100, 'sqm')).toBe(100))
  it('sqm → hectares', () => expect(convertArea(10000, 'hectares')).toBeCloseTo(1))
  it('sqm → acres', () => expect(convertArea(4047, 'acres')).toBeCloseTo(1, 0))
})

describe('formatDistance', () => {
  it('formats meters', () => expect(formatDistance(100, 'meters')).toBe('100.00 m'))
  it('formats km', () => expect(formatDistance(2000, 'kilometers')).toBe('2.00 km'))
})

describe('formatArea', () => {
  it('formats sqm', () => expect(formatArea(500, 'sqm')).toBe('500.00 m²'))
  it('formats hectares', () => expect(formatArea(10000, 'hectares')).toBe('1.00 ha'))
})
