import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ExportPage } from './export-page'

export const metadata = { title: 'Export CMA' }

export default async function ExportRoute({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: cma }, { data: comps }, { data: profile }] = await Promise.all([
    supabase.from('cmas').select('*').eq('id', params.id).single(),
    supabase.from('comps').select('*').eq('cma_id', params.id).order('sort_order'),
    supabase.from('profiles').select('*, brokerage:brokerages(*)').eq('id', user!.id).single(),
  ])

  if (!cma) notFound()

  const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL}/cma/${cma.share_token}/share`

  return <ExportPage cma={cma} comps={comps ?? []} profile={profile} shareUrl={shareUrl} />
}
