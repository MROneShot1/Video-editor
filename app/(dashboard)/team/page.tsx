import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { initials, formatDate } from '@/lib/utils'
import { Users, Shield } from 'lucide-react'

export const metadata: Metadata = { title: 'Team' }

export default async function TeamPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('brokerage_id, role, brokerage:brokerages(name, plan)')
    .eq('id', user!.id)
    .single()

  const { data: members } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, title, headshot_url, created_at')
    .eq('brokerage_id', profile?.brokerage_id)
    .order('created_at')

  const plan = (profile?.brokerage as any)?.plan ?? 'free'
  const maxAgents = plan === 'brokerage' ? 20 : plan === 'team' ? 5 : 1

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team</h1>
          <p className="text-gray-500 text-sm mt-1">
            {members?.length ?? 0} of {maxAgents} seats used · {(profile?.brokerage as any)?.name}
          </p>
        </div>
      </div>

      {plan === 'free' || plan === 'solo' ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-amber-800 font-medium">
            Team seats require the Team ($99/mo) or Brokerage ($199/mo) plan.
          </p>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-4 w-4" /> Team Members
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {members?.map(member => (
              <div key={member.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
                <div className="w-9 h-9 rounded-full bg-navy-100 flex items-center justify-center shrink-0">
                  {member.headshot_url ? (
                    <img src={member.headshot_url} alt="" className="w-9 h-9 rounded-full object-cover" />
                  ) : (
                    <span className="text-navy-700 text-xs font-bold">{initials(member.full_name || 'A')}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">{member.full_name}</p>
                  <p className="text-xs text-gray-400">{member.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  {member.title && <span className="text-xs text-gray-500">{member.title}</span>}
                  <Badge variant={member.role === 'owner' ? 'gold' : member.role === 'admin' ? 'navy' : 'secondary'} className="capitalize">
                    {member.role === 'owner' ? <><Shield className="h-2.5 w-2.5 mr-1" />Owner</> : member.role}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
          {profile?.role === 'owner' && (
            <p className="text-xs text-gray-400 mt-4 pt-3 border-t">
              To invite agents, have them sign up at /signup — they won't automatically join your brokerage.
              Contact support to add team members to your account.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
