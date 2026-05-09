import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { renderToBuffer } from '@react-pdf/renderer'
import React from 'react'
import { CMAPDFDocument } from '@/lib/pdf/generate'

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const serviceClient = createServiceClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { cma_id } = await req.json()

  const [{ data: cma }, { data: comps }, { data: profile }] = await Promise.all([
    serviceClient.from('cmas').select('*').eq('id', cma_id).single(),
    serviceClient.from('comps').select('*').eq('cma_id', cma_id).order('sort_order'),
    serviceClient.from('profiles').select('*, brokerage:brokerages(*)').eq('id', user.id).single(),
  ])

  if (!cma) return NextResponse.json({ error: 'CMA not found' }, { status: 404 })

  const brokerage = profile?.brokerage ?? {
    id: '', name: 'My Brokerage', plan: 'free', plan_status: 'active',
    primary_color: '#1e3a5f', accent_color: '#c9a227',
    logo_url: null, stripe_customer_id: null, stripe_subscription_id: null,
    trial_ends_at: null, cma_count_this_month: 0, cma_reset_at: null,
    created_at: '', updated_at: '',
  }

  const buffer = await renderToBuffer(
    React.createElement(CMAPDFDocument as React.ComponentType<any>, {
      cma,
      comps: comps ?? [],
      profile,
      brokerage,
    })
  )

  const uint8 = new Uint8Array(buffer)
  return new NextResponse(uint8, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="CMA-${cma.subject_address.replace(/[^a-z0-9]/gi, '-')}.pdf"`,
    },
  })
}
