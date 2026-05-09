import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { compsProvider } from '@/lib/comps'
import { calculateAdjustments, recomputeAdjustedPrice } from '@/lib/adjustments'
import type { CMA } from '@/lib/supabase/types'

export async function POST(req: NextRequest) {
  const supabase = createServiceClient()
  const { cma_id } = await req.json()

  const { data: cma, error: cmaError } = await supabase
    .from('cmas')
    .select('*')
    .eq('id', cma_id)
    .single()

  if (cmaError || !cma) {
    return NextResponse.json({ error: 'CMA not found' }, { status: 404 })
  }

  const rawComps = await compsProvider.searchComps({
    address: cma.subject_address,
    city: cma.subject_city,
    state: cma.subject_state,
    zip: cma.subject_zip,
    beds: cma.subject_beds,
    baths: cma.subject_baths,
    sqft: cma.subject_sqft,
    lot_sqft: cma.subject_lot_sqft,
    year_built: cma.subject_year_built ?? undefined,
    condition: cma.subject_condition,
  }, { limit: 6 })

  // Calculate suggested adjustments for each comp
  const compsToInsert = rawComps.map((raw, i) => {
    const adjustments = calculateAdjustments(cma as unknown as CMA, {
      sqft: raw.sqft,
      beds: raw.beds,
      baths: raw.baths,
      lot_sqft: raw.lot_sqft,
      year_built: raw.year_built ?? null,
      condition: raw.condition,
      sale_price: raw.sale_price,
      adj_other: 0,
    })

    return {
      cma_id,
      source: raw.source,
      external_id: raw.external_id,
      address: raw.address,
      city: raw.city,
      state: raw.state,
      zip: raw.zip,
      beds: raw.beds,
      baths: raw.baths,
      sqft: raw.sqft,
      lot_sqft: raw.lot_sqft,
      year_built: raw.year_built ?? null,
      condition: raw.condition,
      sale_price: raw.sale_price,
      sale_date: raw.sale_date,
      days_on_market: raw.days_on_market ?? null,
      list_price: raw.list_price ?? null,
      photo_url: raw.photo_url ?? null,
      ...adjustments,
      sort_order: i,
    }
  })

  const { error: insertError } = await supabase.from('comps').insert(compsToInsert)

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 })
  }

  return NextResponse.json({ count: compsToInsert.length })
}
