'use client'
import { useState } from 'react'
import Link from 'next/link'
import type { Brokerage } from '@/lib/supabase/types'
import { PLANS } from '@/lib/stripe/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate, planDisplayName } from '@/lib/utils'
import { CreditCard, CheckCircle2, Loader2 } from 'lucide-react'
import { toast } from '@/lib/hooks/use-toast'

interface Props {
  profile: any
  brokerage: Brokerage
}

export function BillingSection({ brokerage }: Props) {
  const [loading, setLoading] = useState<string | null>(null)
  const currentPlan = brokerage?.plan ?? 'free'

  async function handleUpgrade(planKey: string) {
    setLoading(planKey)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planKey }),
      })
      const { url, error } = await res.json()
      if (error) throw new Error(error)
      window.location.href = url
    } catch (err: any) {
      toast({ title: 'Checkout failed', description: err.message, variant: 'destructive' })
      setLoading(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <CreditCard className="h-4 w-4" /> Billing & Plan
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-navy-50 border border-navy-200">
          <div>
            <p className="text-sm font-medium text-navy-800">Current plan: <strong>{planDisplayName(currentPlan)}</strong></p>
            {brokerage?.trial_ends_at && currentPlan === 'free' && (
              <p className="text-xs text-navy-600 mt-0.5">
                Trial ends {formatDate(brokerage.trial_ends_at)}
              </p>
            )}
            {brokerage?.plan_status && currentPlan !== 'free' && (
              <p className="text-xs text-navy-600 mt-0.5 capitalize">Status: {brokerage.plan_status}</p>
            )}
          </div>
          {currentPlan !== 'free' && (
            <Badge variant="green" className="ml-auto">Active</Badge>
          )}
        </div>

        {currentPlan === 'free' && (
          <div className="space-y-3">
            <p className="text-sm text-gray-600 font-medium">Upgrade to unlock unlimited CMAs:</p>
            {(Object.entries(PLANS) as [string, typeof PLANS.solo][]).map(([key, plan]) => (
              <div key={key} className="flex items-center justify-between p-3 border rounded-lg hover:border-navy-300 transition-colors">
                <div>
                  <p className="font-medium text-gray-900">{plan.name}</p>
                  <p className="text-xs text-gray-500">{plan.description} · {plan.agents} agent{plan.agents > 1 ? 's' : ''}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-navy-700">${plan.price / 100}/mo</span>
                  <Button
                    size="sm"
                    variant={key === 'solo' ? 'gold' : 'outline'}
                    disabled={loading === key}
                    onClick={() => handleUpgrade(key)}
                  >
                    {loading === key ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Upgrade'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {currentPlan !== 'free' && (
          <p className="text-xs text-gray-400">
            To manage your subscription, cancel, or view invoices, contact{' '}
            <a href="mailto:billing@cmastudio.com" className="text-navy-600 underline">billing@cmastudio.com</a>
            {' '}or use the Stripe billing portal.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
