import { notFound } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import { formatCurrency, formatDate, formatAddress } from '@/lib/utils'
import { recomputeAdjustedPrice, derivePriceRange } from '@/lib/adjustments'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const supabase = createServiceClient()
  const { data: cma } = await supabase.from('cmas').select('subject_address').eq('share_token', params.id).single()
  return {
    title: cma ? `CMA — ${cma.subject_address}` : 'CMA Report',
    description: 'Comparative Market Analysis prepared by your real estate agent',
  }
}

export default async function PublicCMAPage({ params }: { params: { id: string } }) {
  const supabase = createServiceClient()

  const { data: cma } = await supabase
    .from('cmas')
    .select('*')
    .eq('share_token', params.id)
    .eq('share_enabled', true)
    .single()

  if (!cma) notFound()

  const [{ data: comps }, { data: profile }] = await Promise.all([
    supabase.from('comps').select('*').eq('cma_id', cma.id).eq('is_excluded', false).order('sort_order'),
    supabase.from('profiles').select('*, brokerage:brokerages(*)').eq('id', cma.agent_id).single(),
  ])

  const activeComps = (comps ?? [])
  const priceRange = derivePriceRange(activeComps)
  const brokerage = profile?.brokerage

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-navy-800 text-white py-6 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-navy-300 text-xs font-medium uppercase tracking-widest mb-1">
              Comparative Market Analysis
            </p>
            <h1 className="text-xl sm:text-2xl font-bold">{cma.subject_address}</h1>
            <p className="text-navy-300 text-sm mt-0.5">{cma.subject_city}, {cma.subject_state} {cma.subject_zip}</p>
          </div>
          {priceRange && (
            <div className="bg-navy-700 rounded-lg px-5 py-3 text-right">
              <p className="text-navy-300 text-xs uppercase tracking-wide">Recommended List Price</p>
              <p className="text-3xl font-bold text-gold-400">{formatCurrency(priceRange.likely)}</p>
              <p className="text-navy-300 text-xs mt-0.5">
                Range: {formatCurrency(priceRange.low)} – {formatCurrency(priceRange.high)}
              </p>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Subject property */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-sm font-semibold text-navy-700 uppercase tracking-wide mb-4 pb-2 border-b border-gold-200">
            Subject Property
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Bedrooms',    value: `${cma.subject_beds}` },
              { label: 'Bathrooms',   value: `${cma.subject_baths}` },
              { label: 'Living Area', value: `${cma.subject_sqft.toLocaleString()} sqft` },
              { label: 'Lot Size',    value: `${cma.subject_lot_sqft.toLocaleString()} sqft` },
              { label: 'Year Built',  value: cma.subject_year_built?.toString() ?? '—' },
              { label: 'Condition',   value: cma.subject_condition },
            ].map(item => (
              <div key={item.label} className="text-center p-3 rounded-lg bg-navy-50">
                <p className="text-xs text-navy-500 mb-1">{item.label}</p>
                <p className="font-semibold text-navy-800 capitalize">{item.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Comparable sales */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-sm font-semibold text-navy-700 uppercase tracking-wide mb-4 pb-2 border-b border-gold-200">
            Comparable Sales ({activeComps.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 text-gray-500 font-medium text-xs">Address</th>
                  <th className="text-center py-2 text-gray-500 font-medium text-xs">Details</th>
                  <th className="text-center py-2 text-gray-500 font-medium text-xs">Sold</th>
                  <th className="text-right py-2 text-gray-500 font-medium text-xs">Sale Price</th>
                  <th className="text-right py-2 text-gray-500 font-medium text-xs">Net Adj</th>
                  <th className="text-right py-2 text-navy-700 font-semibold text-xs">Adj Price</th>
                </tr>
              </thead>
              <tbody>
                {activeComps.map(comp => {
                  const netAdj = (comp.adjusted_price ?? comp.sale_price) - comp.sale_price
                  return (
                    <tr key={comp.id} className="border-b hover:bg-gray-50">
                      <td className="py-2.5 pr-4">
                        <p className="font-medium text-gray-900">{comp.address}</p>
                        <p className="text-xs text-gray-400">{comp.city}, {comp.state}</p>
                      </td>
                      <td className="py-2.5 text-center text-xs text-gray-600">
                        {comp.beds}bd / {comp.baths}ba<br />
                        {comp.sqft.toLocaleString()} sqft
                      </td>
                      <td className="py-2.5 text-center text-xs text-gray-600">
                        {formatDate(comp.sale_date)}
                        {comp.days_on_market && <><br /><span className="text-gray-400">{comp.days_on_market} DOM</span></>}
                      </td>
                      <td className="py-2.5 text-right font-medium text-gray-900">
                        {formatCurrency(comp.sale_price)}
                      </td>
                      <td className={`py-2.5 text-right text-xs font-medium ${netAdj >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                        {netAdj >= 0 ? '+' : ''}{formatCurrency(netAdj)}
                      </td>
                      <td className="py-2.5 text-right font-bold text-navy-700">
                        {formatCurrency(comp.adjusted_price)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {cma.price_reasoning && (
            <p className="text-xs text-gray-500 mt-4 italic border-t pt-3">{cma.price_reasoning}</p>
          )}
        </section>

        {/* Narrative */}
        {cma.narrative && (
          <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-navy-700 uppercase tracking-wide mb-4 pb-2 border-b border-gold-200">
              Market Analysis
            </h2>
            <div className="narrative-content prose prose-sm max-w-none">
              {cma.narrative.split('\n').map((line: string, i: number) => {
                if (line.startsWith('## ')) return <h2 key={i}>{line.slice(3)}</h2>
                if (line.trim() === '') return <br key={i} />
                return <p key={i}>{line}</p>
              })}
            </div>
          </section>
        )}

        {/* Agent card */}
        {profile && (
          <section className="bg-navy-800 rounded-xl p-6 text-white flex items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-gold-500 flex items-center justify-center shrink-0 text-2xl font-bold text-navy-900">
              {profile.full_name?.charAt(0)}
            </div>
            <div>
              <p className="font-bold text-lg">{profile.full_name}</p>
              {profile.title && <p className="text-navy-300 text-sm">{profile.title}</p>}
              {brokerage && <p className="text-gold-400 text-sm">{brokerage.name}</p>}
              <div className="flex gap-4 mt-1 text-sm text-navy-300">
                {profile.email && <span>{profile.email}</span>}
                {profile.phone && <span>{profile.phone}</span>}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="text-center py-6 text-xs text-gray-400 border-t">
        Prepared with{' '}
        <a href="/" className="text-gold-600 font-medium hover:underline">CMA Studio</a>
        {' '}· Professional real estate market analysis
      </footer>
    </div>
  )
}
