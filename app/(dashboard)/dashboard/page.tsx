import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Plus, FileText, Clock, CheckCircle2, TrendingUp, BarChart3 } from 'lucide-react'

export const metadata: Metadata = { title: 'Dashboard' }

const STATUS_CONFIG = {
  draft:       { label: 'Draft',       variant: 'secondary' as const, icon: Clock },
  in_progress: { label: 'In Progress', variant: 'amber' as const,     icon: TrendingUp },
  complete:    { label: 'Complete',    variant: 'green' as const,      icon: CheckCircle2 },
}

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, brokerage:brokerages(*)')
    .eq('id', user!.id)
    .single()

  const { data: cmas } = await supabase
    .from('cmas')
    .select('*')
    .eq('agent_id', user!.id)
    .order('updated_at', { ascending: false })
    .limit(20)

  const complete = cmas?.filter(c => c.status === 'complete').length ?? 0
  const thisMonth = cmas?.filter(c => {
    const d = new Date(c.created_at)
    const now = new Date()
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length ?? 0

  const plan = profile?.brokerage?.plan ?? 'free'
  const cmaLimit = plan === 'free' ? 1 : null

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Good {getGreeting()}, {profile?.full_name?.split(' ')[0] || 'Agent'}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {cmas?.length ? `${cmas.length} total CMAs · ${complete} complete` : 'Ready to create your first CMA?'}
          </p>
        </div>
        <Button asChild variant="gold" size="lg" className="gap-2">
          <Link href="/cma/new">
            <Plus className="h-4 w-4" /> New CMA
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={FileText} label="Total CMAs" value={cmas?.length ?? 0} color="navy" />
        <StatCard icon={CheckCircle2} label="Complete" value={complete} color="green" />
        <StatCard icon={BarChart3} label="This Month" value={thisMonth} color="gold"
          suffix={cmaLimit ? ` / ${cmaLimit}` : undefined} />
      </div>

      {/* Free plan banner */}
      {plan === 'free' && (
        <div className="rounded-lg border border-gold-200 bg-gold-50 p-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gold-900">Free plan: 1 CMA per month</p>
            <p className="text-xs text-gold-700 mt-0.5">Upgrade to Solo ($49/mo) for unlimited CMAs and PDF exports.</p>
          </div>
          <Button asChild variant="gold" size="sm">
            <Link href="/settings">Upgrade</Link>
          </Button>
        </div>
      )}

      {/* CMA list */}
      {!cmas?.length ? (
        <EmptyState />
      ) : (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Recent CMAs</h2>
          <div className="space-y-2">
            {cmas.map(cma => {
              const config = STATUS_CONFIG[cma.status as keyof typeof STATUS_CONFIG]
              return (
                <Link key={cma.id} href={`/cma/${cma.id}`} className="block">
                  <Card className="p-4 hover:shadow-md transition-shadow border-gray-200 hover:border-navy-200 cursor-pointer">
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="font-medium text-gray-900 truncate">{cma.subject_address}</p>
                          <Badge variant={config.variant} className="shrink-0">{config.label}</Badge>
                        </div>
                        <p className="text-sm text-gray-500">
                          {cma.subject_city}, {cma.subject_state} · {cma.subject_beds}bd/{cma.subject_baths}ba · {cma.subject_sqft.toLocaleString()} sqft
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        {cma.price_likely ? (
                          <p className="font-semibold text-navy-700">{formatCurrency(cma.price_likely)}</p>
                        ) : (
                          <p className="text-sm text-gray-400">No price yet</p>
                        )}
                        <p className="text-xs text-gray-400 mt-0.5">{formatDate(cma.updated_at)}</p>
                      </div>
                    </div>
                  </Card>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color, suffix }: {
  icon: React.ElementType
  label: string
  value: number
  color: 'navy' | 'green' | 'gold'
  suffix?: string
}) {
  const colors = {
    navy:  { bg: 'bg-navy-50',  text: 'text-navy-700',  icon: 'text-navy-500' },
    green: { bg: 'bg-green-50', text: 'text-green-700', icon: 'text-green-500' },
    gold:  { bg: 'bg-gold-50',  text: 'text-gold-700',  icon: 'text-gold-500' },
  }
  const c = colors[color]
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{label}</p>
          <p className={`text-3xl font-bold ${c.text}`}>
            {value}{suffix}
          </p>
        </div>
        <div className={`p-2 rounded-lg ${c.bg}`}>
          <Icon className={`h-5 w-5 ${c.icon}`} />
        </div>
      </div>
    </Card>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-16 px-4">
      <div className="w-16 h-16 rounded-full bg-navy-50 flex items-center justify-center mx-auto mb-4">
        <FileText className="h-8 w-8 text-navy-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">No CMAs yet</h3>
      <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
        Create your first Comparative Market Analysis. Enter a subject property and we'll pull comps and generate your report in under 5 minutes.
      </p>
      <Button asChild variant="gold" size="lg" className="gap-2">
        <Link href="/cma/new">
          <Plus className="h-4 w-4" /> Create First CMA
        </Link>
      </Button>
    </div>
  )
}

function getGreeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
