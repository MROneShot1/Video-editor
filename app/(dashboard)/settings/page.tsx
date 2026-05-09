import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { SettingsForm } from './settings-form'
import { BillingSection } from './billing-section'

export const metadata: Metadata = { title: 'Settings' }

export default async function SettingsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, brokerage:brokerages(*)')
    .eq('id', user!.id)
    .single()

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your profile, branding, and subscription.</p>
      </div>

      <SettingsForm profile={profile} />
      <BillingSection profile={profile} brokerage={profile?.brokerage} />
    </div>
  )
}
