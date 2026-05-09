import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

// Redirect /cma/[id] to the appropriate step based on status
export default async function CMAIndexPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: cma } = await supabase.from('cmas').select('status').eq('id', params.id).single()

  if (!cma) redirect('/dashboard')

  const { data: comps } = await supabase
    .from('comps')
    .select('id')
    .eq('cma_id', params.id)
    .limit(1)

  if (!comps?.length) redirect(`/cma/${params.id}/comps`)
  if (cma.status === 'draft') redirect(`/cma/${params.id}/comps`)
  if (cma.status === 'complete') redirect(`/cma/${params.id}/export`)
  redirect(`/cma/${params.id}/adjustments`)
}
