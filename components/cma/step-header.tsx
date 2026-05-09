import Link from 'next/link'
import type { CMA } from '@/lib/supabase/types'
import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

const STEPS = [
  { n: 1, label: 'Property',   href: (id: string) => `/cma/${id}` },
  { n: 2, label: 'Comps',      href: (id: string) => `/cma/${id}/comps` },
  { n: 3, label: 'Adjustments',href: (id: string) => `/cma/${id}/adjustments` },
  { n: 4, label: 'Narrative',  href: (id: string) => `/cma/${id}/narrative` },
  { n: 5, label: 'Export',     href: (id: string) => `/cma/${id}/export` },
]

export function CMAStepHeader({ cma, step }: { cma: CMA; step: number }) {
  return (
    <div className="mb-6">
      <p className="text-xs text-gray-400 mb-3 font-medium uppercase tracking-wide">
        {cma.subject_address}
      </p>
      <nav className="flex items-center gap-0">
        {STEPS.map((s, i) => {
          const done = step > s.n
          const active = step === s.n
          return (
            <div key={s.n} className="flex items-center">
              <Link
                href={s.href(cma.id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                  active  && 'bg-navy-700 text-white',
                  done    && 'bg-navy-100 text-navy-700 hover:bg-navy-200',
                  !active && !done && 'text-gray-400 cursor-not-allowed pointer-events-none',
                )}
              >
                <span className={cn(
                  'w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold',
                  active && 'bg-white text-navy-700',
                  done   && 'bg-navy-600 text-white',
                  !active && !done && 'bg-gray-200 text-gray-400',
                )}>
                  {done ? <Check className="h-3 w-3" /> : s.n}
                </span>
                {s.label}
              </Link>
              {i < STEPS.length - 1 && (
                <div className={cn('h-px w-4 mx-0.5', done ? 'bg-navy-400' : 'bg-gray-200')} />
              )}
            </div>
          )
        })}
      </nav>
    </div>
  )
}
