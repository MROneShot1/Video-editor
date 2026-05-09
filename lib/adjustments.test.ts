import { describe, it, expect } from 'vitest'
import {
  calculateAdjustments,
  recomputeAdjustedPrice,
  derivePriceRange,
  DEFAULT_ADJUSTMENT_RATES,
} from './adjustments'

const baseSubject = {
  subject_sqft: 1800,
  subject_beds: 3,
  subject_baths: 2,
  subject_lot_sqft: 6000,
  subject_year_built: 2005,
  subject_condition: 'average' as const,
}

const baseComp = {
  sqft: 1800,
  beds: 3,
  baths: 2,
  lot_sqft: 6000,
  year_built: 2005,
  condition: 'average' as const,
  sale_price: 500000,
  adj_other: 0,
}

describe('calculateAdjustments', () => {
  it('returns zero adjustments when subject == comp', () => {
    const result = calculateAdjustments(baseSubject, baseComp)
    expect(result.adj_sqft).toBe(0)
    expect(result.adj_beds).toBe(0)
    expect(result.adj_baths).toBe(0)
    expect(result.adj_lot).toBe(0)
    expect(result.adj_age).toBe(0)
    expect(result.adj_condition).toBe(0)
    expect(result.adjusted_price).toBe(500000)
    expect(result.total_adjustment).toBe(0)
  })

  it('adjusts positively when subject is larger than comp', () => {
    const result = calculateAdjustments(
      { ...baseSubject, subject_sqft: 2000 },
      { ...baseComp, sqft: 1800 }
    )
    // 200 sqft difference × $35/sqft = $7,000
    expect(result.adj_sqft).toBe(200 * DEFAULT_ADJUSTMENT_RATES.sqftPerFoot)
    expect(result.adjusted_price).toBeGreaterThan(baseComp.sale_price)
  })

  it('adjusts negatively when comp is larger than subject', () => {
    const result = calculateAdjustments(
      { ...baseSubject, subject_sqft: 1600 },
      { ...baseComp, sqft: 1800 }
    )
    expect(result.adj_sqft).toBe(-200 * DEFAULT_ADJUSTMENT_RATES.sqftPerFoot)
    expect(result.adjusted_price).toBeLessThan(baseComp.sale_price)
  })

  it('adjusts upward for bedroom superiority', () => {
    const result = calculateAdjustments(
      { ...baseSubject, subject_beds: 4 },
      { ...baseComp, beds: 3 }
    )
    expect(result.adj_beds).toBe(DEFAULT_ADJUSTMENT_RATES.perBed)
  })

  it('adjusts for condition difference (good vs poor = 3 steps)', () => {
    const result = calculateAdjustments(
      { ...baseSubject, subject_condition: 'excellent' },
      { ...baseComp, condition: 'poor' }
    )
    // excellent=5, poor=1 → diff=4 steps × $10,000/step = $40,000
    expect(result.adj_condition).toBe(4 * DEFAULT_ADJUSTMENT_RATES.conditionPerStep)
  })

  it('adjusts for newer subject (year built)', () => {
    const result = calculateAdjustments(
      { ...baseSubject, subject_year_built: 2020 },
      { ...baseComp, year_built: 2000 }
    )
    // 20 years × $500/yr = $10,000
    expect(result.adj_age).toBe(20 * DEFAULT_ADJUSTMENT_RATES.agePerYear)
  })

  it('total_adjustment equals sum of individual adjustments', () => {
    const result = calculateAdjustments(
      { ...baseSubject, subject_sqft: 2000, subject_beds: 4 },
      { ...baseComp, sqft: 1700, beds: 3 }
    )
    expect(result.total_adjustment).toBe(
      result.adj_sqft + result.adj_beds + result.adj_baths +
      result.adj_lot + result.adj_age + result.adj_condition + result.adj_other
    )
  })

  it('adjusted_price = sale_price + total_adjustment', () => {
    const result = calculateAdjustments(baseSubject, { ...baseComp, sqft: 1500 })
    expect(result.adjusted_price).toBe(baseComp.sale_price + result.total_adjustment)
  })
})

describe('recomputeAdjustedPrice', () => {
  it('sums all adjustment fields onto sale_price', () => {
    const comp = {
      sale_price: 500000,
      adj_sqft: 7000,
      adj_beds: 0,
      adj_baths: -5000,
      adj_lot: 1500,
      adj_age: 1000,
      adj_condition: 0,
      adj_other: -2000,
    }
    expect(recomputeAdjustedPrice(comp)).toBe(502500)
  })

  it('handles all-zero adjustments', () => {
    const comp = {
      sale_price: 400000,
      adj_sqft: 0, adj_beds: 0, adj_baths: 0,
      adj_lot: 0, adj_age: 0, adj_condition: 0, adj_other: 0,
    }
    expect(recomputeAdjustedPrice(comp)).toBe(400000)
  })
})

describe('derivePriceRange', () => {
  it('returns null for empty array', () => {
    expect(derivePriceRange([])).toBeNull()
  })

  it('returns null when all comps are excluded', () => {
    expect(derivePriceRange([{ adjusted_price: 500000, is_excluded: true }])).toBeNull()
  })

  it('low is ~3% below min', () => {
    const comps = [
      { adjusted_price: 500000, is_excluded: false },
      { adjusted_price: 550000, is_excluded: false },
      { adjusted_price: 600000, is_excluded: false },
    ]
    const range = derivePriceRange(comps)!
    expect(range.low).toBeLessThan(500000)
    expect(range.low).toBeGreaterThan(470000)
  })

  it('high is at max adjusted price (rounded)', () => {
    const comps = [
      { adjusted_price: 500000, is_excluded: false },
      { adjusted_price: 620000, is_excluded: false },
    ]
    const range = derivePriceRange(comps)!
    expect(range.high).toBe(620000)
  })

  it('ignores excluded comps', () => {
    const comps = [
      { adjusted_price: 500000, is_excluded: false },
      { adjusted_price: 9999999, is_excluded: true },  // excluded outlier
    ]
    const range = derivePriceRange(comps)!
    expect(range.high).toBeLessThan(9000000)
  })

  it('returns a reasoning string', () => {
    const comps = [{ adjusted_price: 500000, is_excluded: false }]
    const range = derivePriceRange(comps)!
    expect(range.reasoning).toBeTypeOf('string')
    expect(range.reasoning.length).toBeGreaterThan(20)
  })
})
