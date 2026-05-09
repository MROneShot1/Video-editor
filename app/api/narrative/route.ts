import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { generateNarrative } from '@/lib/anthropic/narrative'
import type { Tone } from '@/lib/supabase/types'

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const serviceClient = createServiceClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { cma_id, tone } = await req.json()

  const [{ data: cma }, { data: comps }, { data: profile }] = await Promise.all([
    serviceClient.from('cmas').select('*').eq('id', cma_id).single(),
    serviceClient.from('comps').select('*').eq('cma_id', cma_id).eq('is_excluded', false).order('sort_order'),
    serviceClient.from('profiles').select('*, brokerage:brokerages(*)').eq('id', user.id).single(),
  ])

  if (!cma) return NextResponse.json({ error: 'CMA not found' }, { status: 404 })

  // Apply tone override if provided
  if (tone) cma.narrative_tone = tone as Tone

  const narrative = await generateNarrative({
    cma,
    comps: comps ?? [],
    agent: profile,
    brokerage: profile?.brokerage,
    customInstructions: undefined,
  })

  // Save to DB
  await serviceClient.from('cmas').update({
    narrative,
    narrative_tone: tone ?? cma.narrative_tone,
    narrative_edited_at: new Date().toISOString(),
  }).eq('id', cma_id)

  return NextResponse.json({ narrative })
}
