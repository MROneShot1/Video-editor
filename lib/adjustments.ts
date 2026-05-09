/**
 * Adjustment calculation engine — the core IP of CMA Studio.
 *
 * Every dollar figure here must be defensible to a seller.
 * All logic is pure, tested, and separate from UI code.
 */

import type { Comp, CMA } from '@/lib/supabase/types'
import { CONDITION_VALUES } from '@/lib/supabase/types'

// ── Per-unit adjustment defaults ─────────────────────────────────────────────
// These are starting-point estimates. Agents override per-comp.
// Typical market: ±$25–$50/sqft, ±$5–15k/bed, ±$3–10k/bath, etc.

export const DEFAULT_ADJUSTMENT_RATES = {
  /** Dollars per square foot difference */
  sqftPerFoot: 35,
  /** Dollars per bedroom difference */
  perBed: 8000,
  /** Dollars per bathroom difference */
  perBath: 5000,
  /** Dollars per 1,000 sqft lot difference */
  lotPer1000Sqft: 1500,
  /** Dollars per year of age difference (newer = higher) */
  agePerYear: 500,
  /** Dollars per condition step (poor→fair→average→good→excellent) */
  conditionPerStep: 10000,
}

export interface AdjustmentBreakdown {
  adj_sqft: number
  adj_beds: number
  adj_baths: number
  adj_lot: number
  adj_age: number
  adj_condition: number
  adj_other: number
  adjusted_price: number
  total_adjustment: number
}

/**
 * Auto-calculate adjustments for a comp vs a subject property.
 * Returns suggested adjustment values that the agent can override.
 *
 * Sign convention: positive = subject is better → comp price adjusted UP.
 */
export function calculateAdjustments(
  subject: Pick<CMA, 'subject_sqft' | 'subject_beds' | 'subject_baths' | 'subject_lot_sqft' | 'subject_year_built' | 'subject_condition'>,
  comp: Pick<Comp, 'sqft' | 'beds' | 'baths' | 'lot_sqft' | 'year_built' | 'condition' | 'sale_price' | 'adj_other'>,
  rates = DEFAULT_ADJUSTMENT_RATES
): AdjustmentBreakdown {
  // Sqft: if subject is larger, it's worth more → adjust comp UP
  const sqftDiff = subject.subject_sqft - comp.sqft
  const adj_sqft = Math.round(sqftDiff * rates.sqftPerFoot)

  // Beds
  const bedDiff = subject.subject_beds - comp.beds
  const adj_beds = Math.round(bedDiff * rates.perBed)

  // Baths
  const bathDiff = subject.subject_baths - comp.baths
  const adj_baths = Math.round(bathDiff * rates.perBath)

  // Lot
  const lotDiffK = (subject.subject_lot_sqft - (comp.lot_sqft ?? 0)) / 1000
  const adj_lot = Math.round(lotDiffK * rates.lotPer1000Sqft)

  // Age: newer = better. Subject year_built > comp year_built → subject is newer → adjust UP
  const subjectYear = subject.subject_year_built ?? new Date().getFullYear() - 10
  const compYear = comp.year_built ?? new Date().getFullYear() - 10
  const ageDiff = subjectYear - compYear
  const adj_age = Math.round(ageDiff * rates.agePerYear)

  // Condition
  const subjectCondVal = CONDITION_VALUES[subject.subject_condition]
  const compCondVal = CONDITION_VALUES[comp.condition]
  const condDiff = subjectCondVal - compCondVal
  const adj_condition = Math.round(condDiff * rates.conditionPerStep)

  const adj_other = comp.adj_other ?? 0

  const total_adjustment = adj_sqft + adj_beds + adj_baths + adj_lot + adj_age + adj_condition + adj_other
  const adjusted_price = comp.sale_price + total_adjustment

  return {
    adj_sqft,
    adj_beds,
    adj_baths,
    adj_lot,
    adj_age,
    adj_condition,
    adj_other,
    adjusted_price,
    total_adjustment,
  }
}

/**
 * Recalculate adjusted_price from a comp's stored adjustment fields.
 * Use this when the agent has already overridden individual fields.
 */
export function recomputeAdjustedPrice(comp: Pick<Comp, 'sale_price' | 'adj_sqft' | 'adj_beds' | 'adj_baths' | 'adj_lot' | 'adj_age' | 'adj_condition' | 'adj_other'>): number {
  return (
    comp.sale_price +
    comp.adj_sqft +
    comp.adj_beds +
    comp.adj_baths +
    comp.adj_lot +
    comp.adj_age +
    comp.adj_condition +
    comp.adj_other
  )
}

/**
 * Derive a price range from an array of (non-excluded) adjusted comps.
 * Returns low/likely/high with the reasoning string for display.
 */
export function derivePriceRange(comps: Pick<Comp, 'adjusted_price' | 'is_excluded'>[]): {
  low: number
  likely: number
  high: number
  reasoning: string
} | null {
  const active = comps
    .filter(c => !c.is_excluded && c.adjusted_price != null)
    .map(c => c.adjusted_price as number)
    .sort((a, b) => a - b)

  if (active.length === 0) return null

  const min = active[0]
  const max = active[active.length - 1]
  const median = active[Math.floor(active.length / 2)]

  // Low: 3% below min (accounts for negotiation room)
  const low = Math.round(min * 0.97 / 1000) * 1000
  // High: at max
  const high = Math.round(max / 1000) * 1000
  // Likely: median, rounded
  const likely = Math.round(median / 1000) * 1000

  const reasoning = `Based on ${active.length} comparable sale${active.length !== 1 ? 's' : ''} with adjusted values ranging from ${fmt(min)} to ${fmt(max)}. ` +
    `The median adjusted value of ${fmt(median)} anchors the recommended list price. ` +
    `The low end provides negotiation buffer while the high end reflects best-case market conditions.`

  return { low, likely, high, reasoning }
}

function fmt(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

/** Human-readable label for an adjustment amount */
export function adjustmentLabel(amount: number): string {
  if (amount === 0) return 'No adjustment'
  const formatted = fmt(Math.abs(amount))
  return amount > 0 ? `+${formatted} (subject superior)` : `${formatted} (comp superior)`
}
