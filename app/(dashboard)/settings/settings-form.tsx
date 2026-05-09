'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/supabase/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, Upload, User } from 'lucide-react'
import { toast } from '@/lib/hooks/use-toast'
import { initials } from '@/lib/utils'

interface Props {
  profile: Profile & { brokerage: any }
}

export function SettingsForm({ profile }: Props) {
  const [form, setForm] = useState({
    full_name: profile?.full_name ?? '',
    phone: profile?.phone ?? '',
    title: profile?.title ?? '',
    license_number: profile?.license_number ?? '',
    default_tone: profile?.default_tone ?? 'consultative',
  })
  const [brokerageName, setBrokerageName] = useState(profile?.brokerage?.name ?? '')
  const [saving, setSaving] = useState(false)
  const [uploadingHeadshot, setUploadingHeadshot] = useState(false)
  const supabase = createClient()

  async function handleSave() {
    setSaving(true)
    const { error: profileError } = await supabase
      .from('profiles')
      .update(form)
      .eq('id', profile.id)

    const { error: brokerageError } = await supabase
      .from('brokerages')
      .update({ name: brokerageName })
      .eq('id', profile.brokerage_id)

    if (profileError || brokerageError) {
      toast({ title: 'Save failed', description: profileError?.message ?? brokerageError?.message, variant: 'destructive' })
    } else {
      toast({ title: 'Settings saved', variant: 'default' })
    }
    setSaving(false)
  }

  async function handleHeadshotUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingHeadshot(true)

    const ext = file.name.split('.').pop()
    const path = `headshots/${profile.id}.${ext}`
    const { error } = await supabase.storage.from('assets').upload(path, file, { upsert: true })

    if (error) {
      toast({ title: 'Upload failed', description: error.message, variant: 'destructive' })
    } else {
      const { data: { publicUrl } } = supabase.storage.from('assets').getPublicUrl(path)
      await supabase.from('profiles').update({ headshot_url: publicUrl }).eq('id', profile.id)
      toast({ title: 'Headshot updated', variant: 'default' })
    }
    setUploadingHeadshot(false)
  }

  return (
    <div className="space-y-6">
      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <User className="h-4 w-4" /> Agent Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Headshot */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-navy-100 flex items-center justify-center text-xl font-bold text-navy-700 overflow-hidden shrink-0">
              {profile?.headshot_url ? (
                <img src={profile.headshot_url} alt="" className="w-full h-full object-cover" />
              ) : (
                initials(form.full_name || 'A')
              )}
            </div>
            <div>
              <Label htmlFor="headshot" className="cursor-pointer">
                <div className="flex items-center gap-2 text-sm text-navy-700 hover:text-navy-900 font-medium">
                  {uploadingHeadshot ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {uploadingHeadshot ? 'Uploading...' : 'Upload headshot'}
                </div>
              </Label>
              <input id="headshot" type="file" accept="image/*" className="hidden" onChange={handleHeadshotUpload} />
              <p className="text-xs text-gray-400 mt-0.5">Appears on PDF reports and your profile</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" value={form.full_name} onChange={e => setForm(p => ({...p, full_name: e.target.value}))} className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={form.phone} onChange={e => setForm(p => ({...p, phone: e.target.value}))} placeholder="(555) 555-5555" className="mt-1.5" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Professional title</Label>
              <Input id="title" value={form.title} onChange={e => setForm(p => ({...p, title: e.target.value}))} placeholder="REALTOR®" className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="license">License number</Label>
              <Input id="license" value={form.license_number} onChange={e => setForm(p => ({...p, license_number: e.target.value}))} placeholder="DRE #01234567" className="mt-1.5" />
            </div>
          </div>
          <div>
            <Label htmlFor="defaultTone">Default narrative tone</Label>
            <Select value={form.default_tone} onValueChange={v => setForm(p => ({...p, default_tone: v as import('@/lib/supabase/types').Tone}))}>
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="confident">Confident — decisive, authoritative</SelectItem>
                <SelectItem value="consultative">Consultative — warm, educational</SelectItem>
                <SelectItem value="data-heavy">Data-Heavy — numbers-first</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Brokerage */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Brokerage</CardTitle>
        </CardHeader>
        <CardContent>
          <Label htmlFor="brokerageName">Brokerage name</Label>
          <Input id="brokerageName" value={brokerageName} onChange={e => setBrokerageName(e.target.value)} className="mt-1.5" />
          <p className="text-xs text-gray-400 mt-1.5">Appears on all PDF reports and the seller-facing web page.</p>
        </CardContent>
      </Card>

      <Button onClick={handleSave} variant="navy" disabled={saving} className="gap-2">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Save Settings
      </Button>
    </div>
  )
}
