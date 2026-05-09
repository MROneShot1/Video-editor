'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { CMA, Comp, Profile, Tone } from '@/lib/supabase/types'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CMAStepHeader } from '@/components/cma/step-header'
import { PriceRangeDisplay } from '@/components/cma/price-range-display'
import { formatCurrency } from '@/lib/utils'
import {
  Loader2, Sparkles, ChevronRight, RefreshCw, Edit3,
  CheckCircle2, Zap,
} from 'lucide-react'
import { toast } from '@/lib/hooks/use-toast'

interface Props {
  cma: CMA
  comps: Comp[]
  profile: any
}

const TONE_CONFIG = {
  confident:    { label: 'Confident',    desc: 'Decisive, authoritative',   color: 'bg-navy-100 text-navy-800' },
  consultative: { label: 'Consultative', desc: 'Warm, educational',         color: 'bg-blue-100 text-blue-800' },
  'data-heavy': { label: 'Data-Heavy',   desc: 'Numbers-first, analytical', color: 'bg-purple-100 text-purple-800' },
}

export function NarrativeEditor({ cma, comps, profile }: Props) {
  const [narrative, setNarrative] = useState(cma.narrative ?? '')
  const [tone, setTone] = useState<Tone>(cma.narrative_tone)
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function generateNarrative() {
    setGenerating(true)
    try {
      const res = await fetch('/api/narrative', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cma_id: cma.id, tone }),
      })
      if (!res.ok) throw new Error((await res.json()).error ?? 'Generation failed')
      const { narrative: generated } = await res.json()
      setNarrative(generated)
      setIsEditing(false)
      toast({ title: 'Narrative generated', variant: 'default' })
    } catch (err: any) {
      toast({ title: 'Generation failed', description: err.message, variant: 'destructive' })
    } finally {
      setGenerating(false)
    }
  }

  async function handleSaveAndContinue() {
    setSaving(true)
    await supabase.from('cmas').update({
      narrative,
      narrative_tone: tone,
      narrative_edited_at: new Date().toISOString(),
      status: 'complete',
    }).eq('id', cma.id)
    router.push(`/cma/${cma.id}/export`)
  }

  const hasNarrative = narrative.trim().length > 0

  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-6">
      <CMAStepHeader cma={cma} step={4} />

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Seller Narrative</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            AI-generated · Always editable · Presented in your voice
          </p>
        </div>
        {cma.price_likely && (
          <PriceRangeDisplay low={cma.price_low} likely={cma.price_likely} high={cma.price_high} />
        )}
      </div>

      {/* Tone selector + generate */}
      <Card className="p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <span className="text-sm font-medium text-gray-700 shrink-0">Narrative tone:</span>
            <Select value={tone} onValueChange={v => setTone(v as Tone)}>
              <SelectTrigger className="w-52">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(TONE_CONFIG) as [Tone, typeof TONE_CONFIG.confident][]).map(([key, cfg]) => (
                  <SelectItem key={key} value={key}>
                    <span className="font-medium">{cfg.label}</span>
                    <span className="text-gray-400 ml-2 text-xs">— {cfg.desc}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            {hasNarrative && (
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={generateNarrative}
                disabled={generating}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate
              </Button>
            )}
            <Button
              variant="gold"
              size="sm"
              className="gap-1.5"
              onClick={generateNarrative}
              disabled={generating}
            >
              {generating ? (
                <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Generating...</>
              ) : (
                <><Sparkles className="h-3.5 w-3.5" /> {hasNarrative ? 'Re-generate' : 'Generate Narrative'}</>
              )}
            </Button>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          Powered by Claude · Uses your comps data, adjustment values, and price range
        </p>
      </Card>

      {/* Narrative display / editor */}
      {!hasNarrative && !generating ? (
        <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-xl">
          <Zap className="h-10 w-10 text-gold-400 mx-auto mb-3" />
          <p className="font-medium text-gray-700 mb-2">Ready to generate your narrative</p>
          <p className="text-sm text-gray-400 mb-6 max-w-sm mx-auto">
            Claude will write a professional, seller-facing analysis using your comps and pricing data.
            The whole thing takes about 10 seconds.
          </p>
          <Button variant="gold" size="lg" className="gap-2" onClick={generateNarrative}>
            <Sparkles className="h-4 w-4" /> Generate Narrative
          </Button>
        </div>
      ) : generating ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-navy-600" />
          <p className="text-gray-600 font-medium">Writing your narrative...</p>
          <p className="text-gray-400 text-sm">This takes about 10–15 seconds</p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium text-gray-700">Narrative ready</span>
              <Badge className={TONE_CONFIG[tone].color}>{TONE_CONFIG[tone].label}</Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-navy-600"
              onClick={() => setIsEditing(!isEditing)}
            >
              <Edit3 className="h-3.5 w-3.5" />
              {isEditing ? 'Preview' : 'Edit'}
            </Button>
          </div>

          {isEditing ? (
            <Textarea
              value={narrative}
              onChange={e => setNarrative(e.target.value)}
              className="min-h-[400px] text-sm leading-relaxed font-mono"
            />
          ) : (
            <Card className="p-6">
              <NarrativePreview text={narrative} />
            </Card>
          )}
        </div>
      )}

      <div className="flex justify-between pt-4 border-t">
        <Button variant="outline" onClick={() => router.push(`/cma/${cma.id}/adjustments`)}>
          Back to Adjustments
        </Button>
        <Button
          variant="gold"
          size="lg"
          className="gap-2"
          disabled={!hasNarrative || saving}
          onClick={handleSaveAndContinue}
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Review & Export <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

function NarrativePreview({ text }: { text: string }) {
  // Convert markdown-ish headers and paragraphs to HTML
  const html = text
    .split('\n')
    .map(line => {
      if (line.startsWith('## ')) return `<h2>${line.slice(3)}</h2>`
      if (line.startsWith('# '))  return `<h1>${line.slice(2)}</h1>`
      if (line.startsWith('- '))  return `<li>${line.slice(2)}</li>`
      if (line.trim() === '')     return '<br/>'
      return `<p>${line}</p>`
    })
    .join('')

  return (
    <div
      className="narrative-content prose prose-sm max-w-none"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
