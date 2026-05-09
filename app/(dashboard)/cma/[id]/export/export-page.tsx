'use client'
import { useState } from 'react'
import Link from 'next/link'
import type { CMA, Comp } from '@/lib/supabase/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CMAStepHeader } from '@/components/cma/step-header'
import { PriceRangeDisplay } from '@/components/cma/price-range-display'
import { formatCurrency, formatDate } from '@/lib/utils'
import {
  Download, Link2, Check, Loader2, FileText, Eye,
  Share2, CheckCircle2, Home, CalendarDays,
} from 'lucide-react'
import { toast } from '@/lib/hooks/use-toast'

interface Props {
  cma: CMA
  comps: Comp[]
  profile: any
  shareUrl: string
}

export function ExportPage({ cma, comps, profile, shareUrl }: Props) {
  const [downloading, setDownloading] = useState(false)
  const [copied, setCopied] = useState(false)

  async function handleDownloadPDF() {
    setDownloading(true)
    try {
      const res = await fetch('/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cma_id: cma.id }),
      })
      if (!res.ok) throw new Error('PDF generation failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `CMA-${cma.subject_address.replace(/[^a-z0-9]/gi, '-')}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      toast({ title: 'PDF downloaded', variant: 'default' })
    } catch (err: any) {
      toast({ title: 'Download failed', description: err.message, variant: 'destructive' })
    } finally {
      setDownloading(false)
    }
  }

  async function handleCopyLink() {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast({ title: 'Link copied to clipboard', variant: 'default' })
  }

  const activeComps = comps.filter(c => !c.is_excluded)

  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-6">
      <CMAStepHeader cma={cma} step={5} />

      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            <h1 className="text-xl font-bold text-gray-900">CMA Complete</h1>
          </div>
          <p className="text-sm text-gray-500">Download the PDF or share the seller link directly.</p>
        </div>
        <PriceRangeDisplay low={cma.price_low} likely={cma.price_likely} high={cma.price_high} size="lg" />
      </div>

      {/* Action cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-5 border-navy-200 hover:shadow-md transition-shadow">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-navy-100 flex items-center justify-center shrink-0">
              <Download className="h-5 w-5 text-navy-700" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Download PDF</h3>
              <p className="text-sm text-gray-500">Branded report with your headshot and brokerage logo</p>
            </div>
          </div>
          <Button
            variant="navy"
            className="w-full gap-2"
            onClick={handleDownloadPDF}
            disabled={downloading}
          >
            {downloading ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Generating PDF...</>
            ) : (
              <><FileText className="h-4 w-4" /> Download PDF</>
            )}
          </Button>
        </Card>

        <Card className="p-5 border-gold-200 hover:shadow-md transition-shadow">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-gold-100 flex items-center justify-center shrink-0">
              <Share2 className="h-5 w-5 text-gold-700" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Share with Seller</h3>
              <p className="text-sm text-gray-500">Public link — no login required for your seller</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 gap-2"
              onClick={handleCopyLink}
            >
              {copied ? <><Check className="h-4 w-4 text-green-500" /> Copied!</> : <><Link2 className="h-4 w-4" /> Copy Link</>}
            </Button>
            <Button asChild variant="gold" size="sm">
              <Link href={shareUrl} target="_blank" className="gap-1.5">
                <Eye className="h-4 w-4" /> Preview
              </Link>
            </Button>
          </div>
        </Card>
      </div>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">CMA Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
            <SummaryRow label="Subject Property" value={`${cma.subject_address}, ${cma.subject_city}`} />
            <SummaryRow label="Size" value={`${cma.subject_beds}bd / ${cma.subject_baths}ba · ${cma.subject_sqft.toLocaleString()} sqft`} />
            <SummaryRow label="Condition" value={cma.subject_condition} className="capitalize" />
            <SummaryRow label="Year Built" value={cma.subject_year_built?.toString() ?? '—'} />
            <SummaryRow label="Comps Used" value={`${activeComps.length} comparable sales`} />
            <SummaryRow label="Narrative Tone" value={cma.narrative_tone} className="capitalize" />
          </div>

          <div className="border-t pt-4">
            <p className="text-sm font-medium text-gray-700 mb-3">Comparable Sales</p>
            <div className="space-y-1.5">
              {activeComps.map((comp, i) => (
                <div key={comp.id} className="flex items-center justify-between text-xs gap-4">
                  <span className="text-gray-500 truncate">{i + 1}. {comp.address} — {comp.beds}bd/{comp.baths}ba, {comp.sqft.toLocaleString()} sqft</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-gray-700 font-medium">{formatCurrency(comp.sale_price)}</span>
                    <span className="text-navy-600 font-semibold">→ {formatCurrency(comp.adjusted_price)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {cma.price_reasoning && (
            <div className="border-t pt-4">
              <p className="text-xs text-gray-500 italic">{cma.price_reasoning}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between pt-4 border-t">
        <Button variant="outline" onClick={() => window.history.back()}>Back to Narrative</Button>
        <Button asChild variant="ghost">
          <Link href="/dashboard">← Back to Dashboard</Link>
        </Button>
      </div>
    </div>
  )
}

function SummaryRow({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div>
      <span className="text-gray-400 text-xs">{label}</span>
      <p className={`font-medium text-gray-900 ${className}`}>{value}</p>
    </div>
  )
}
