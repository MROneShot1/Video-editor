'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Loader2, MapPin, Home, Ruler } from 'lucide-react'
import { toast } from '@/lib/hooks/use-toast'
import type { Condition, Tone } from '@/lib/supabase/types'

const CONDITIONS: { value: Condition; label: string }[] = [
  { value: 'poor',      label: 'Poor — Needs significant work' },
  { value: 'fair',      label: 'Fair — Needs some updating' },
  { value: 'average',   label: 'Average — Typical for the area' },
  { value: 'good',      label: 'Good — Updated and well-maintained' },
  { value: 'excellent', label: 'Excellent — Like new / fully renovated' },
]

export function NewCMAWizard() {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const [form, setForm] = useState({
    subject_address: '',
    subject_city: '',
    subject_state: '',
    subject_zip: '',
    subject_beds: '',
    subject_baths: '',
    subject_sqft: '',
    subject_lot_sqft: '',
    subject_year_built: '',
    subject_condition: 'average' as Condition,
    subject_notes: '',
    narrative_tone: 'consultative' as Tone,
  })

  function set(key: string, value: string) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { data: profile } = await supabase
      .from('profiles')
      .select('brokerage_id')
      .eq('id', user.id)
      .single()

    const { data: cma, error } = await supabase
      .from('cmas')
      .insert({
        agent_id: user.id,
        brokerage_id: profile?.brokerage_id,
        status: 'in_progress',
        subject_address: form.subject_address.trim(),
        subject_city: form.subject_city.trim(),
        subject_state: form.subject_state.trim().toUpperCase(),
        subject_zip: form.subject_zip.trim(),
        subject_beds: parseFloat(form.subject_beds) || 0,
        subject_baths: parseFloat(form.subject_baths) || 0,
        subject_sqft: parseInt(form.subject_sqft) || 0,
        subject_lot_sqft: parseInt(form.subject_lot_sqft) || 0,
        subject_year_built: form.subject_year_built ? parseInt(form.subject_year_built) : null,
        subject_condition: form.subject_condition,
        subject_notes: form.subject_notes.trim() || null,
        narrative_tone: form.narrative_tone,
      })
      .select()
      .single()

    if (error || !cma) {
      toast({ title: 'Error', description: error?.message ?? 'Failed to create CMA', variant: 'destructive' })
      setLoading(false)
      return
    }

    // Kick off comp search in background via API
    fetch('/api/comps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cma_id: cma.id }),
    })

    router.push(`/cma/${cma.id}/comps`)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Address */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <MapPin className="h-4 w-4 text-navy-600" />
          <h2 className="font-semibold text-gray-900">Subject Property Address</h2>
        </div>
        <div>
          <Label htmlFor="address">Street address</Label>
          <Input
            id="address"
            placeholder="123 Main Street"
            value={form.subject_address}
            onChange={e => set('subject_address', e.target.value)}
            required
            className="mt-1.5"
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-1">
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              placeholder="Denver"
              value={form.subject_city}
              onChange={e => set('subject_city', e.target.value)}
              required
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="state">State</Label>
            <Input
              id="state"
              placeholder="CO"
              value={form.subject_state}
              onChange={e => set('subject_state', e.target.value)}
              maxLength={2}
              required
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="zip">ZIP</Label>
            <Input
              id="zip"
              placeholder="80202"
              value={form.subject_zip}
              onChange={e => set('subject_zip', e.target.value)}
              required
              className="mt-1.5"
            />
          </div>
        </div>
      </Card>

      {/* Property details */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Home className="h-4 w-4 text-navy-600" />
          <h2 className="font-semibold text-gray-900">Property Details</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="beds">Bedrooms</Label>
            <Input
              id="beds"
              type="number"
              placeholder="3"
              min="0"
              step="0.5"
              value={form.subject_beds}
              onChange={e => set('subject_beds', e.target.value)}
              required
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="baths">Bathrooms</Label>
            <Input
              id="baths"
              type="number"
              placeholder="2"
              min="0"
              step="0.5"
              value={form.subject_baths}
              onChange={e => set('subject_baths', e.target.value)}
              required
              className="mt-1.5"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="sqft">Living Area (sqft)</Label>
            <Input
              id="sqft"
              type="number"
              placeholder="1800"
              min="0"
              value={form.subject_sqft}
              onChange={e => set('subject_sqft', e.target.value)}
              required
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="lot">Lot Size (sqft)</Label>
            <Input
              id="lot"
              type="number"
              placeholder="6500"
              min="0"
              value={form.subject_lot_sqft}
              onChange={e => set('subject_lot_sqft', e.target.value)}
              className="mt-1.5"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="year">Year Built</Label>
            <Input
              id="year"
              type="number"
              placeholder="1998"
              min="1800"
              max={new Date().getFullYear()}
              value={form.subject_year_built}
              onChange={e => set('subject_year_built', e.target.value)}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="condition">Condition</Label>
            <Select value={form.subject_condition} onValueChange={v => set('subject_condition', v)}>
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONDITIONS.map(c => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Notes & tone */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Ruler className="h-4 w-4 text-navy-600" />
          <h2 className="font-semibold text-gray-900">Notes & Report Style</h2>
        </div>
        <div>
          <Label htmlFor="notes">Agent notes (optional)</Label>
          <Textarea
            id="notes"
            placeholder="Recent updates, unique features, or context that should influence the narrative..."
            value={form.subject_notes}
            onChange={e => set('subject_notes', e.target.value)}
            className="mt-1.5 min-h-[80px]"
          />
        </div>
        <div>
          <Label htmlFor="tone">Narrative tone</Label>
          <Select value={form.narrative_tone} onValueChange={v => set('narrative_tone', v)}>
            <SelectTrigger className="mt-1.5">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="confident">Confident — decisive, authoritative</SelectItem>
              <SelectItem value="consultative">Consultative — warm, educational</SelectItem>
              <SelectItem value="data-heavy">Data-heavy — numbers-first, analytical</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-gray-400 mt-1.5">You can change this before generating the narrative.</p>
        </div>
      </Card>

      <Button type="submit" variant="gold" size="xl" className="w-full gap-2" disabled={loading}>
        {loading ? (
          <><Loader2 className="h-4 w-4 animate-spin" /> Creating CMA & pulling comps...</>
        ) : (
          'Create CMA & Find Comps →'
        )}
      </Button>
    </form>
  )
}
