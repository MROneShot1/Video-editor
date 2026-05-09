'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { CMA, Comp } from '@/lib/supabase/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatCurrency, formatDate } from '@/lib/utils'
import { recomputeAdjustedPrice } from '@/lib/adjustments'
import { CMAStepHeader } from '@/components/cma/step-header'
import {
  Loader2, Trash2, EyeOff, Eye, Plus, ChevronRight, Home,
  CalendarDays, TrendingUp, Clock,
} from 'lucide-react'
import { toast } from '@/lib/hooks/use-toast'

interface Props {
  cma: CMA
  initialComps: Comp[]
}

export function CompsReview({ cma, initialComps }: Props) {
  const [comps, setComps] = useState<Comp[]>(initialComps)
  const [loading, setLoading] = useState(initialComps.length === 0)
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  // Poll for comps if none loaded yet (async API call from wizard)
  useState(() => {
    if (initialComps.length === 0) {
      let attempts = 0
      const interval = setInterval(async () => {
        attempts++
        const { data } = await supabase.from('comps').select('*').eq('cma_id', cma.id).order('sort_order')
        if (data && data.length > 0) {
          setComps(data)
          setLoading(false)
          clearInterval(interval)
        }
        if (attempts > 20) { setLoading(false); clearInterval(interval) }
      }, 1500)
      return () => clearInterval(interval)
    }
  })

  async function toggleExclude(comp: Comp) {
    const updated = { ...comp, is_excluded: !comp.is_excluded }
    setComps(prev => prev.map(c => c.id === comp.id ? updated : c))
    await supabase.from('comps').update({ is_excluded: updated.is_excluded }).eq('id', comp.id)
  }

  async function removeComp(comp: Comp) {
    setComps(prev => prev.filter(c => c.id !== comp.id))
    await supabase.from('comps').delete().eq('id', comp.id)
    toast({ title: 'Comp removed', variant: 'default' })
  }

  async function handleContinue() {
    setSaving(true)
    router.push(`/cma/${cma.id}/adjustments`)
  }

  const activeCount = comps.filter(c => !c.is_excluded).length

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto animate-fade-in">
        <CMAStepHeader cma={cma} step={2} />
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-navy-600" />
          <p className="text-gray-600 font-medium">Finding comparable sales nearby...</p>
          <p className="text-gray-400 text-sm">This usually takes 5–10 seconds</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-6">
      <CMAStepHeader cma={cma} step={2} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Review Comparable Sales</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {activeCount} of {comps.length} comps selected · You can exclude or remove any comp before continuing.
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-navy-600"
          onClick={async () => {
            setLoading(true)
            const res = await fetch('/api/comps', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ cma_id: cma.id }),
            })
            const { data } = await supabase.from('comps').select('*').eq('cma_id', cma.id).order('sort_order')
            setComps(data ?? [])
            setLoading(false)
          }}
        >
          Refresh comps
        </Button>
      </div>

      <div className="space-y-3">
        {comps.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Home className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p>No comps found. Try refreshing or add one manually.</p>
          </div>
        )}
        {comps.map(comp => (
          <CompCard
            key={comp.id}
            comp={comp}
            onToggleExclude={toggleExclude}
            onRemove={removeComp}
          />
        ))}
      </div>

      <div className="flex justify-between pt-4 border-t">
        <Button variant="outline" onClick={() => router.back()}>Back</Button>
        <Button
          variant="gold"
          size="lg"
          className="gap-2"
          disabled={activeCount === 0 || saving}
          onClick={handleContinue}
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Continue to Adjustment Grid <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

function CompCard({ comp, onToggleExclude, onRemove }: {
  comp: Comp
  onToggleExclude: (comp: Comp) => void
  onRemove: (comp: Comp) => void
}) {
  const adjusted = recomputeAdjustedPrice(comp)
  const isExcluded = comp.is_excluded

  return (
    <Card className={`p-4 transition-all ${isExcluded ? 'opacity-50 bg-gray-50' : ''}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-medium text-gray-900">{comp.address}</p>
            <span className="text-gray-400 text-sm">{comp.city}, {comp.state}</span>
            {comp.source === 'mock' && (
              <Badge variant="secondary" className="text-xs">Demo data</Badge>
            )}
            {isExcluded && <Badge variant="outline" className="text-xs">Excluded</Badge>}
          </div>
          <div className="mt-2 flex items-center gap-4 flex-wrap text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Home className="h-3.5 w-3.5" />
              {comp.beds}bd / {comp.baths}ba · {comp.sqft.toLocaleString()} sqft
            </span>
            {comp.year_built && (
              <span>Built {comp.year_built}</span>
            )}
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" />
              Sold {formatDate(comp.sale_date)}
            </span>
            {comp.days_on_market && (
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {comp.days_on_market} DOM
              </span>
            )}
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="font-semibold text-gray-900">{formatCurrency(comp.sale_price)}</p>
          <p className="text-xs text-navy-600 font-medium mt-0.5">
            Adj: {formatCurrency(adjusted)}
          </p>
          <div className="flex items-center gap-1 mt-2 justify-end">
            <button
              onClick={() => onToggleExclude(comp)}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              title={isExcluded ? 'Include comp' : 'Exclude comp'}
            >
              {isExcluded ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={() => onRemove(comp)}
              className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
              title="Remove comp"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </Card>
  )
}
