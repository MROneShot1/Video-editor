import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AdjustmentGrid } from './adjustment-grid'

export const metadata = { title: 'Adjustment Grid' }

export default async function AdjustmentsPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: cma } = await supabase.from('cmas').select('*').eq('id', params.id).single()
  if (!cma) notFound()
  const { data: comps } = await supabase.from('comps').select('*').eq('cma_id', params.id).eq('is_excluded', false).order('sort_order')
  return <AdjustmentGrid cma={cma} initialComps={comps ?? []} />
}
