import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { stripe, PLANS, type PlanKey } from '@/lib/stripe/client'

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { plan } = await req.json() as { plan: PlanKey }
  const planConfig = PLANS[plan]
  if (!planConfig?.priceId) {
    return NextResponse.json({ error: `Invalid plan or price ID not configured for "${plan}"` }, { status: 400 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, brokerage:brokerages(*)')
    .eq('id', user.id)
    .single()

  const brokerage = profile?.brokerage

  // Get or create Stripe customer
  let customerId = brokerage?.stripe_customer_id
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      name: profile?.full_name,
      metadata: { supabase_user_id: user.id, brokerage_id: brokerage?.id ?? '' },
    })
    customerId = customer.id
    await supabase.from('brokerages').update({ stripe_customer_id: customerId }).eq('id', brokerage.id)
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [{ price: planConfig.priceId, quantity: 1 }],
    mode: 'subscription',
    subscription_data: {
      trial_period_days: 7,
      metadata: { brokerage_id: brokerage?.id ?? '', plan },
    },
    success_url: `${appUrl}/dashboard?upgraded=1`,
    cancel_url: `${appUrl}/settings`,
    metadata: { brokerage_id: brokerage?.id ?? '', plan },
  })

  return NextResponse.json({ url: session.url })
}
