import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CompsReview } from './comps-review'

export async function generateMetadata({ params }: { params: { id: string } }) {
  return { title: 'Review Comps' }
}

export default async function CompsPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: cma } = await supabase
    .from('cmas')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!cma) notFound()

  const { data: comps } = await supabase
    .from('comps')
    .select('*')
    .eq('cma_id', params.id)
    .order('sort_order')

  return <CompsReview cma={cma} initialComps={comps ?? []} />
}
