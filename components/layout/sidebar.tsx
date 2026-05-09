'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/supabase/types'
import { cn, initials } from '@/lib/utils'
import {
  LayoutDashboard, FileText, Settings, Users, LogOut, Plus, ChevronRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SidebarProps {
  profile: Profile & { brokerage: any }
}

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'My CMAs', href: '/dashboard', icon: FileText },
  { label: 'Team', href: '/team', icon: Users },
  { label: 'Settings', href: '/settings', icon: Settings },
]

export function Sidebar({ profile }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const plan = profile?.brokerage?.plan ?? 'free'
  const planLabel = ({ free: 'Free', solo: 'Solo', team: 'Team', brokerage: 'Brokerage' } as Record<string,string>)[plan] ?? plan

  return (
    <aside className="w-64 bg-navy-800 text-white flex flex-col shrink-0">
      {/* Logo */}
      <div className="p-5 border-b border-navy-700">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-gold-500 flex items-center justify-center shrink-0">
            <span className="text-navy-900 font-bold text-sm">C</span>
          </div>
          <span className="font-semibold text-white text-lg">CMA Studio</span>
        </Link>
      </div>

      {/* New CMA button */}
      <div className="p-4">
        <Button asChild variant="gold" className="w-full gap-2" size="sm">
          <Link href="/cma/new">
            <Plus className="h-4 w-4" /> New CMA
          </Link>
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-0.5">
        {NAV_ITEMS.map(item => {
          const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href + item.label}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                active
                  ? 'bg-navy-700 text-white font-medium'
                  : 'text-navy-200 hover:bg-navy-700/60 hover:text-white'
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="p-4 border-t border-navy-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-gold-500 flex items-center justify-center shrink-0">
            {profile?.headshot_url ? (
              <img src={profile.headshot_url} alt="" className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <span className="text-navy-900 text-xs font-bold">{initials(profile?.full_name || 'U')}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{profile?.full_name || 'Agent'}</p>
            <p className="text-xs text-navy-300 truncate">{planLabel} plan</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 text-xs text-navy-300 hover:text-white transition-colors w-full"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </aside>
  )
}
