import type { Metadata } from 'next'
import { NewCMAWizard } from './new-cma-wizard'

export const metadata: Metadata = { title: 'New CMA' }

export default function NewCMAPage() {
  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">New CMA</h1>
        <p className="text-gray-500 text-sm mt-1">Enter the subject property details to get started.</p>
      </div>
      <NewCMAWizard />
    </div>
  )
}
