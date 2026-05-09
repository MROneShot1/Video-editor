import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/client'
import { createServiceClient } from '@/lib/supabase/server'
import type Stripe from 'stripe'

export const runtime = 'nodejs'

const relevantEvents = new Set([
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'invoice.payment_failed',
])

async function updateBrokeragePlan(
  supabase: ReturnType<typeof createServiceClient>,
  subscription: Stripe.Subscription
) {
  const brokerageId = subscription.metadata.brokerage_id
  if (!brokerageId) return

  const plan = subscription.metadata.plan as string || 'solo'

  let planStatus: string
  switch (subscription.status) {
    case 'active':            planStatus = 'active'; break
    case 'trialing':          planStatus = 'trialing'; break
    case 'past_due':          planStatus = 'past_due'; break
    case 'canceled':
    case 'unpaid':
    case 'incomplete_expired': planStatus = 'canceled'; break
    default:                  planStatus = 'active'
  }

  const isCanceled = subscription.status === 'canceled' || subscription.status === 'unpaid'

  await supabase.from('brokerages').update({
    plan: isCanceled ? 'free' : plan,
    plan_status: planStatus,
    stripe_subscription_id: subscription.id,
    trial_ends_at: subscription.trial_end ? new Date(subscription.trial_end * 1000).toISOString() : null,
  }).eq('id', brokerageId)
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 })
  }

  if (!relevantEvents.has(event.type)) {
    return NextResponse.json({ received: true })
  }

  const supabase = createServiceClient()

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        await updateBrokeragePlan(supabase, subscription)
        break
      }
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        if (invoice.subscription) {
          const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string)
          await updateBrokeragePlan(supabase, subscription)
        }
        break
      }
    }

    // Log event for audit trail
    const brokerageId = (event.data.object as any)?.metadata?.brokerage_id ?? null
    // Idempotently log event (ignore duplicate stripe event IDs)
    try {
      await supabase.from('subscription_events').insert({
        brokerage_id: brokerageId,
        stripe_event_id: event.id,
        event_type: event.type,
        payload: event.data.object as any,
      })
    } catch {
      // duplicate event — already processed
    }

  } catch (err: any) {
    return NextResponse.json({ error: 'Handler failed', detail: err.message }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
