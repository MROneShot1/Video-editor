import type { Metadata } from 'next'
import Link from 'next/link'
import { SignupForm } from './signup-form'

export const metadata: Metadata = { title: 'Start Free Trial' }

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-700 via-navy-800 to-navy-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gold-500 flex items-center justify-center">
              <span className="text-navy-900 font-bold text-lg">C</span>
            </div>
            <span className="text-2xl font-bold text-white">CMA Studio</span>
          </Link>
          <p className="mt-2 text-navy-200 text-sm">7-day free trial · No credit card required</p>
        </div>

        <div className="bg-white rounded-xl shadow-2xl p-8">
          <h1 className="text-xl font-semibold text-gray-900 mb-1">Create your account</h1>
          <p className="text-sm text-gray-500 mb-6">Start generating professional CMAs in minutes.</p>
          <SignupForm />
          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link href="/login" className="text-navy-700 font-medium hover:text-navy-900 underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-navy-300">
          By signing up you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  )
}
