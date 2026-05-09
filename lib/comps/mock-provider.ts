/**
 * Mock comps provider for development and demos.
 * Generates realistic-looking comps near the subject property.
 * Replace with a real provider (ATTOM, Realtor.com, MLS) in production.
 */

import { subMonths, format, subDays } from 'date-fns'
import type { CompsProvider, CompsSearchOptions, RawComp, SubjectPropertyInput } from './interface'
import type { Condition } from '@/lib/supabase/types'

const CONDITIONS: Condition[] = ['poor', 'fair', 'average', 'good', 'excellent']
const STREET_TYPES = ['Ave', 'Blvd', 'Ct', 'Dr', 'Ln', 'Pl', 'Rd', 'St', 'Way']
const STREET_NAMES = [
  'Maple', 'Oak', 'Cedar', 'Elm', 'Pine', 'Birch', 'Willow', 'Aspen',
  'Summit', 'Lakeview', 'Hillcrest', 'Meadow', 'Sunrise', 'Valley',
  'Westwood', 'Eastbrook', 'Northgate', 'Southfield', 'Ridgeline',
]

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function generateAddress(existingAddresses: Set<string>, houseRange = [100, 9999] as const): string {
  let address: string
  let attempts = 0
  do {
    const num = rand(houseRange[0], houseRange[1])
    const name = pickRandom(STREET_NAMES)
    const type = pickRandom(STREET_TYPES)
    address = `${num} ${name} ${type}`
    attempts++
  } while (existingAddresses.has(address) && attempts < 20)
  existingAddresses.add(address)
  return address
}

function conditionIndex(c: Condition): number {
  return CONDITIONS.indexOf(c)
}

function nearbyCondition(base: Condition): Condition {
  const idx = conditionIndex(base)
  const delta = rand(-1, 1)
  return CONDITIONS[Math.max(0, Math.min(4, idx + delta))]
}

function saleDate(monthsBack: number): string {
  const daysBack = rand(0, monthsBack * 30)
  return format(subDays(new Date(), daysBack), 'yyyy-MM-dd')
}

export class MockCompsProvider implements CompsProvider {
  async searchComps(
    subject: SubjectPropertyInput,
    options: CompsSearchOptions = {}
  ): Promise<RawComp[]> {
    const limit = options.limit ?? 6
    const monthsBack = options.months_back ?? 12

    const usedAddresses = new Set<string>([subject.address])
    const comps: RawComp[] = []

    for (let i = 0; i < limit; i++) {
      // Vary sqft ±20%
      const sqftVariance = rand(-20, 20) / 100
      const sqft = Math.max(500, Math.round(subject.sqft * (1 + sqftVariance)))

      // Vary beds/baths slightly
      const beds = Math.max(1, subject.beds + (rand(0, 4) < 2 ? rand(-1, 1) : 0))
      const baths = Math.max(1, subject.baths + (rand(0, 4) < 2 ? rand(-1, 1) : 0))

      // Lot size ±30%
      const lotVariance = rand(-30, 30) / 100
      const lot_sqft = Math.max(1000, Math.round((subject.lot_sqft || 5000) * (1 + lotVariance)))

      // Year built ±15 years
      const year_built = subject.year_built
        ? Math.max(1900, subject.year_built + rand(-15, 15))
        : rand(1970, 2020)

      const condition = nearbyCondition(subject.condition)

      // Base price per sqft: $150–$450 depending on condition
      const condIdx = conditionIndex(subject.condition)
      const basePricePerSqft = 150 + condIdx * 60 + rand(-20, 20)
      const sale_price = Math.round((sqft * basePricePerSqft) / 1000) * 1000

      const dom = rand(3, 45)
      const list_price = Math.round(sale_price * (1 + rand(-3, 8) / 100) / 1000) * 1000

      const distance = rand(1, 10) / 10  // 0.1 – 1.0 miles

      comps.push({
        external_id: `mock-${Date.now()}-${i}`,
        source: 'mock',
        address: generateAddress(usedAddresses),
        city: subject.city,
        state: subject.state,
        zip: subject.zip,
        beds,
        baths,
        sqft,
        lot_sqft,
        year_built,
        condition,
        sale_price,
        sale_date: saleDate(monthsBack),
        days_on_market: dom,
        list_price,
        distance_miles: distance,
        notes: undefined,
      })
    }

    // Sort by sale date descending (most recent first)
    comps.sort((a, b) => b.sale_date.localeCompare(a.sale_date))

    return comps
  }
}
