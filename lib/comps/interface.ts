/**
 * CMA Studio — Comps Provider Interface
 *
 * To add a new comps data source:
 *   1. Create `lib/comps/your-provider.ts`
 *   2. Export a class that implements `CompsProvider`
 *   3. Swap it in `lib/comps/index.ts`
 *
 * That's it. The rest of the app is unaware of the provider.
 */

import type { Condition, CompSource } from '@/lib/supabase/types'

export interface SubjectPropertyInput {
  address: string
  city: string
  state: string
  zip: string
  beds: number
  baths: number
  sqft: number
  lot_sqft: number
  year_built?: number
  condition: Condition
}

/** A raw comparable returned by the provider — before adjustments */
export interface RawComp {
  /** Provider-specific unique ID for deduplication */
  external_id: string
  source: CompSource
  address: string
  city: string
  state: string
  zip: string
  beds: number
  baths: number
  sqft: number
  lot_sqft: number
  year_built?: number
  condition: Condition
  sale_price: number
  /** ISO date string, e.g. "2024-09-15" */
  sale_date: string
  days_on_market?: number
  list_price?: number
  photo_url?: string
  notes?: string
  /** Straight-line distance from subject in miles */
  distance_miles?: number
}

export interface CompsSearchOptions {
  /** Max results to return (default: 6) */
  limit?: number
  /** Max months back to search (default: 12) */
  months_back?: number
  /** Max distance in miles (default: 1.0) */
  radius_miles?: number
}

export interface CompsProvider {
  /**
   * Search for comparable sales near the subject property.
   * Returns them sorted by relevance (closest/most-recent first).
   */
  searchComps(
    subject: SubjectPropertyInput,
    options?: CompsSearchOptions
  ): Promise<RawComp[]>
}
