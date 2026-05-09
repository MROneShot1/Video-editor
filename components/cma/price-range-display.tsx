import { formatCurrency } from '@/lib/utils'
import { Card } from '@/components/ui/card'

interface Props {
  low: number | null
  likely: number | null
  high: number | null
  size?: 'sm' | 'lg'
}

export function PriceRangeDisplay({ low, likely, high, size = 'sm' }: Props) {
  if (!likely) return null
  return (
    <Card className="px-5 py-3 border-navy-200 bg-navy-50 shrink-0">
      <p className="text-xs text-navy-500 font-medium uppercase tracking-wide mb-2">Price Range</p>
      <div className="flex items-end gap-4">
        <div className="text-center">
          <p className="text-xs text-gray-400">Low</p>
          <p className="font-medium text-gray-700 text-sm">{formatCurrency(low)}</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-navy-600 font-semibold">Recommended</p>
          <p className={`font-bold text-navy-800 ${size === 'lg' ? 'text-2xl' : 'text-lg'}`}>
            {formatCurrency(likely)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-400">High</p>
          <p className="font-medium text-gray-700 text-sm">{formatCurrency(high)}</p>
        </div>
      </div>
    </Card>
  )
}
