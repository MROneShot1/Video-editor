import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { NarrativeEditor } from './narrative-editor'

export const metadata = { title: 'Narrative' }

export default async function NarrativePage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: cma }, { data: comps }, { data: profile }] = await Promise.all([
    supabase.from('cmas').select('*').eq('id', params.id).single(),
    supabase.from('comps').select('*').eq('cma_id', params.id).eq('is_excluded', false).order('sort_order'),
    supabase.from('profiles').select('*, brokerage:brokerages(*)').eq('id', user!.id).single(),
  ])

  if (!cma) notFound()

  return <NarrativeEditor cma={cma} comps={comps ?? []} profile={profile} />
}
