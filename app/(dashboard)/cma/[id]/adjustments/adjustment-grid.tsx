'use client'
import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { CMA, Comp, Condition } from '@/lib/supabase/types'
import { CONDITION_VALUES } from '@/lib/supabase/types'
import { recomputeAdjustedPrice, derivePriceRange, DEFAULT_ADJUSTMENT_RATES } from '@/lib/adjustments'
import { formatCurrency } from '@/lib/utils'
import { CMAStepHeader } from '@/components/cma/step-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ChevronRight, Info, Loader2, RotateCcw } from 'lucide-react'
import { toast } from '@/lib/hooks/use-toast'

interface Props {
  cma: CMA
  initialComps: Comp[]
}

type AdjField = 'adj_sqft' | 'adj_beds' | 'adj_baths' | 'adj_lot' | 'adj_age' | 'adj_condition' | 'adj_other'

const ADJ_FIELDS: { key: AdjField; label: string; tooltip: (subject: CMA, comp: Comp) => string }[] = [
  {
    key: 'adj_sqft',
    label: 'Size',
    tooltip: (s, c) => `Subject: ${s.subject_sqft.toLocaleString()} sqft · Comp: ${c.sqft.toLocaleString()} sqft · Diff: ${(s.subject_sqft - c.sqft).toLocaleString()} sqft × $${DEFAULT_ADJUSTMENT_RATES.sqftPerFoot}/sqft`,
  },
  {
    key: 'adj_beds',
    label: 'Bedrooms',
    tooltip: (s, c) => `Subject: ${s.subject_beds}bd · Comp: ${c.beds}bd · Diff: ${s.subject_beds - c.beds} × $${DEFAULT_ADJUSTMENT_RATES.perBed.toLocaleString()}/bed`,
  },
  {
    key: 'adj_baths',
    label: 'Bathrooms',
    tooltip: (s, c) => `Subject: ${s.subject_baths}ba · Comp: ${c.baths}ba · Diff: ${s.subject_baths - c.baths} × $${DEFAULT_ADJUSTMENT_RATES.perBath.toLocaleString()}/bath`,
  },
  {
    key: 'adj_lot',
    label: 'Lot Size',
    tooltip: (s, c) => `Subject: ${s.subject_lot_sqft.toLocaleString()} sqft · Comp: ${c.lot_sqft.toLocaleString()} sqft`,
  },
  {
    key: 'adj_age',
    label: 'Age / Year Built',
    tooltip: (s, c) => `Subject: ${s.subject_year_built ?? 'unknown'} · Comp: ${c.year_built ?? 'unknown'} · $${DEFAULT_ADJUSTMENT_RATES.agePerYear}/yr`,
  },
  {
    key: 'adj_condition',
    label: 'Condition',
    tooltip: (s, c) => `Subject: ${s.subject_condition} (${CONDITION_VALUES[s.subject_condition]}) · Comp: ${c.condition} (${CONDITION_VALUES[c.condition]}) · $${DEFAULT_ADJUSTMENT_RATES.conditionPerStep.toLocaleString()}/step`,
  },
  {
    key: 'adj_other',
    label: 'Other',
    tooltip: () => 'Any additional adjustment not covered above (garage, pool, view, etc.)',
  },
]

export function AdjustmentGrid({ cma, initialComps }: Props) {
  const [comps, setComps] = useState<Comp[]>(initialComps.map(c => ({
    ...c,
    adjusted_price: recomputeAdjustedPrice(c),
  })))
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const updateAdj = useCallback((compId: string, field: AdjField, rawValue: string) => {
    const value = parseInt(rawValue.replace(/[^0-9-]/g, '')) || 0
    setComps(prev => prev.map(c => {
      if (c.id !== compId) return c
      const updated = { ...c, [field]: value }
      updated.adjusted_price = recomputeAdjustedPrice(updated)
      return updated
    }))
  }, [])

  const priceRange = derivePriceRange(comps)

  async function handleSaveAndContinue() {
    setSaving(true)
    // Save all comps
    await Promise.all(comps.map(c =>
      supabase.from('comps').update({
        adj_sqft: c.adj_sqft,
        adj_beds: c.adj_beds,
        adj_baths: c.adj_baths,
        adj_lot: c.adj_lot,
        adj_age: c.adj_age,
        adj_condition: c.adj_condition,
        adj_other: c.adj_other,
        adj_other_note: c.adj_other_note,
        adjusted_price: c.adjusted_price,
      }).eq('id', c.id)
    ))

    // Save price range to CMA
    if (priceRange) {
      await supabase.from('cmas').update({
        price_low: priceRange.low,
        price_likely: priceRange.likely,
        price_high: priceRange.high,
        price_reasoning: priceRange.reasoning,
      }).eq('id', cma.id)
    }

    toast({ title: 'Adjustments saved', variant: 'default' })
    router.push(`/cma/${cma.id}/narrative`)
  }

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <CMAStepHeader cma={cma} step={3} />

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Adjustment Grid</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Every adjustment is pre-calculated from your property data. Edit any cell — your changes are reflected instantly.
          </p>
        </div>
        {priceRange && (
          <PriceRangeSummary range={priceRange} />
        )}
      </div>

      {/* Grid */}
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="text-left px-4 py-3 font-semibold text-gray-700 sticky left-0 bg-gray-50 z-10 min-w-[160px]">
                Adjustment Factor
              </th>
              <th className="text-center px-3 py-3 font-semibold text-navy-700 min-w-[120px] bg-navy-50">
                Subject
              </th>
              {comps.map((comp, i) => (
                <th key={comp.id} className="text-center px-3 py-3 font-medium text-gray-600 min-w-[140px]">
                  <div className="text-xs text-gray-400 font-normal">Comp {i + 1}</div>
                  <div className="text-xs truncate max-w-[130px]" title={comp.address}>{comp.address}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Sale Price row */}
            <tr className="border-b bg-white">
              <td className="px-4 py-2.5 font-medium text-gray-700 sticky left-0 bg-white">Sale Price</td>
              <td className="px-3 py-2.5 text-center bg-navy-50 text-navy-700 font-medium">—</td>
              {comps.map(comp => (
                <td key={comp.id} className="px-3 py-2.5 text-center font-medium text-gray-900">
                  {formatCurrency(comp.sale_price)}
                </td>
              ))}
            </tr>

            {/* Adjustment rows */}
            {ADJ_FIELDS.map(field => (
              <AdjustmentRow
                key={field.key}
                field={field}
                cma={cma}
                comps={comps}
                onUpdate={updateAdj}
              />
            ))}

            {/* Adjusted price */}
            <tr className="border-t-2 border-navy-200 bg-navy-50">
              <td className="px-4 py-3 font-bold text-navy-800 sticky left-0 bg-navy-50">
                Adjusted Price
              </td>
              <td className="px-3 py-3 text-center bg-navy-100">—</td>
              {comps.map(comp => (
                <td key={comp.id} className="px-3 py-3 text-center">
                  <span className="font-bold text-navy-800 text-base">
                    {formatCurrency(comp.adjusted_price)}
                  </span>
                </td>
              ))}
            </tr>

            {/* Net adjustment */}
            <tr className="bg-gray-50 border-b">
              <td className="px-4 py-2.5 text-gray-500 text-xs sticky left-0 bg-gray-50">
                Net Adjustment
              </td>
              <td className="px-3 py-2.5 text-center">—</td>
              {comps.map(comp => {
                const net = (comp.adjusted_price ?? comp.sale_price) - comp.sale_price
                return (
                  <td key={comp.id} className="px-3 py-2.5 text-center text-xs">
                    <span className={net >= 0 ? 'text-green-700' : 'text-red-600'}>
                      {net >= 0 ? '+' : ''}{formatCurrency(net)}
                    </span>
                  </td>
                )
              })}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <Info className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
        <div className="text-sm text-blue-700">
          <strong>How adjustments work:</strong> A positive value means the subject is superior in this category,
          so the comp price is adjusted upward to make it comparable. A negative value means the comp is superior.
          Every cell is editable — click any adjustment to modify it.
        </div>
      </div>

      <div className="flex justify-between pt-4 border-t">
        <Button variant="outline" onClick={() => router.push(`/cma/${cma.id}/comps`)}>Back to Comps</Button>
        <Button
          variant="gold"
          size="lg"
          className="gap-2"
          disabled={saving}
          onClick={handleSaveAndContinue}
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Generate Narrative <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

function AdjustmentRow({ field, cma, comps, onUpdate }: {
  field: typeof ADJ_FIELDS[0]
  cma: CMA
  comps: Comp[]
  onUpdate: (compId: string, field: AdjField, value: string) => void
}) {
  const [hoveredTooltip, setHoveredTooltip] = useState<string | null>(null)

  return (
    <tr className="border-b hover:bg-gray-50/50">
      <td className="px-4 py-2.5 sticky left-0 bg-white hover:bg-gray-50/50">
        <div className="flex items-center gap-1.5">
          <span className="font-medium text-gray-700">{field.label}</span>
          <button
            className="text-gray-300 hover:text-gray-500"
            onMouseEnter={() => setHoveredTooltip('show')}
            onMouseLeave={() => setHoveredTooltip(null)}
          >
            <Info className="h-3 w-3" />
          </button>
        </div>
      </td>
      {/* Subject value column */}
      <td className="px-3 py-2.5 text-center bg-navy-50 text-navy-600 text-xs">
        {getSubjectValue(field.key, cma)}
      </td>
      {/* Per-comp editable cells */}
      {comps.map(comp => {
        const value = comp[field.key] as number
        const isPositive = value > 0
        const isNegative = value < 0
        return (
          <td key={comp.id} className="px-2 py-2">
            <div className="relative">
              {hoveredTooltip === 'show' && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 z-20 bg-gray-800 text-white text-xs rounded p-2 whitespace-nowrap shadow-lg">
                  {field.tooltip(cma, comp)}
                </div>
              )}
              <div className="relative">
                <span className={`absolute left-2 top-1/2 -translate-y-1/2 text-xs font-medium pointer-events-none
                  ${isPositive ? 'text-green-600' : isNegative ? 'text-red-500' : 'text-gray-400'}`}>
                  {isPositive ? '+$' : isNegative ? '-$' : '$'}
                </span>
                <input
                  type="text"
                  value={Math.abs(value).toLocaleString()}
                  onChange={e => {
                    const sign = value < 0 ? -1 : 1
                    const raw = e.target.value.replace(/,/g, '')
                    onUpdate(comp.id, field.key, String(sign * (parseInt(raw) || 0)))
                  }}
                  onBlur={e => {
                    // re-apply sign logic on blur
                  }}
                  className={`w-full text-right pr-2 pl-7 h-8 text-sm rounded border focus:outline-none focus:ring-1 focus:ring-navy-400
                    ${isPositive ? 'bg-green-50 border-green-200 text-green-800' :
                      isNegative ? 'bg-red-50 border-red-200 text-red-800' :
                      'bg-white border-gray-200 text-gray-600'}`}
                />
              </div>
              {/* Toggle sign button */}
              <button
                className="absolute right-1 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors"
                onClick={() => onUpdate(comp.id, field.key, String(-value))}
                title="Flip sign"
                tabIndex={-1}
              >
                <RotateCcw className="h-2.5 w-2.5" />
              </button>
            </div>
          </td>
        )
      })}
    </tr>
  )
}

function getSubjectValue(key: AdjField, cma: CMA): string {
  switch (key) {
    case 'adj_sqft':      return `${cma.subject_sqft.toLocaleString()} sf`
    case 'adj_beds':      return `${cma.subject_beds} bd`
    case 'adj_baths':     return `${cma.subject_baths} ba`
    case 'adj_lot':       return `${cma.subject_lot_sqft.toLocaleString()} sf`
    case 'adj_age':       return cma.subject_year_built ? `${cma.subject_year_built}` : '—'
    case 'adj_condition': return cma.subject_condition
    case 'adj_other':     return '—'
  }
}

function PriceRangeSummary({ range }: { range: { low: number; likely: number; high: number } }) {
  return (
    <Card className="px-5 py-3 border-navy-200 bg-navy-50 shrink-0">
      <p className="text-xs text-navy-500 font-medium uppercase tracking-wide mb-2">Suggested Range</p>
      <div className="flex items-end gap-3">
        <div className="text-center">
          <p className="text-xs text-gray-400">Low</p>
          <p className="font-semibold text-gray-700 text-sm">{formatCurrency(range.low)}</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-navy-500 font-semibold">Likely</p>
          <p className="font-bold text-navy-800 text-lg">{formatCurrency(range.likely)}</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-400">High</p>
          <p className="font-semibold text-gray-700 text-sm">{formatCurrency(range.high)}</p>
        </div>
      </div>
    </Card>
  )
}
