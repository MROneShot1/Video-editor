import type { Metadata } from 'next'
import Link from 'next/link'
import { LoginForm } from './login-form'

export const metadata: Metadata = { title: 'Sign In' }

export default function LoginPage({ searchParams }: { searchParams: { redirectTo?: string; message?: string } }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-700 via-navy-800 to-navy-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gold-500 flex items-center justify-center">
              <span className="text-navy-900 font-bold text-lg">C</span>
            </div>
            <span className="text-2xl font-bold text-white">CMA Studio</span>
          </Link>
          <p className="mt-2 text-navy-200 text-sm">Sign in to your account</p>
        </div>

        <div className="bg-white rounded-xl shadow-2xl p-8">
          {searchParams.message && (
            <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
              {searchParams.message}
            </div>
          )}
          <LoginForm redirectTo={searchParams.redirectTo} />
          <p className="mt-6 text-center text-sm text-gray-500">
            No account?{' '}
            <Link href="/signup" className="text-navy-700 font-medium hover:text-navy-900 underline underline-offset-4">
              Start free trial
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
