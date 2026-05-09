import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Clock, CheckCircle2, BarChart3, FileText, Zap, Shield, Users, Star,
  ChevronRight, ArrowRight, Play,
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'CMA Studio — Professional CMAs in Under 5 Minutes',
  description: 'AI-powered Comparative Market Analysis for real estate agents. Pull comps, auto-adjust, generate a polished narrative, and export a branded PDF — in minutes, not hours.',
}

const FEATURES = [
  {
    icon: Zap,
    title: 'Auto-Pulled Comps',
    desc: 'Instantly surface 3–6 comparable sales. Add, remove, or swap — you stay in control.',
  },
  {
    icon: BarChart3,
    title: 'Transparent Adjustment Grid',
    desc: 'Every dollar of every adjustment is visible, editable, and explainable. Defend any number to your seller.',
  },
  {
    icon: FileText,
    title: 'AI Narrative Generation',
    desc: 'Claude writes a polished, agent-voiced seller narrative in 10 seconds. Edit inline before printing.',
  },
  {
    icon: Shield,
    title: 'Branded PDF + Seller Link',
    desc: 'Export with your headshot, logo, and brokerage colors. Share a public link — no login for your seller.',
  },
  {
    icon: Users,
    title: 'Team Accounts',
    desc: 'Brokerages add agents, share branding, and see team activity in one place.',
  },
  {
    icon: CheckCircle2,
    title: 'Reusable Templates',
    desc: 'Save your favorite narrative tone and settings. Consistent quality across every listing appointment.',
  },
]

const TESTIMONIALS = [
  {
    name: 'Sarah Chen',
    title: 'REALTOR® · RE/MAX Gold',
    quote: "I used to spend 90 minutes on a CMA. Now it takes 4. That's 2 extra hours every day I can spend with clients.",
    rating: 5,
  },
  {
    name: 'Marcus Williams',
    title: 'Broker Associate · Keller Williams',
    quote: 'The adjustment grid is exactly what I needed. My sellers can see every number and understand why. It builds trust instantly.',
    rating: 5,
  },
  {
    name: 'Jennifer Park',
    title: 'Listing Specialist · Compass',
    quote: "The AI narrative sounds like ME. I pick 'confident' tone and it writes exactly what I would say — I barely edit it.",
    rating: 5,
  },
]

const FAQS = [
  {
    q: 'Where does the comps data come from?',
    a: 'CMA Studio ships with a demo comps generator so you can explore the full workflow immediately. For production, you can connect ATTOM Data, Realtor.com RapidAPI, or your MLS RETS feed — the provider is a one-file swap.',
  },
  {
    q: 'Can I edit the AI narrative?',
    a: 'Absolutely. Every AI output is editable inline. The AI gives you a professional first draft; you make it yours. You are always in control.',
  },
  {
    q: 'Does the free plan include PDF export?',
    a: 'The free plan includes 1 CMA per month with PDF export so you can evaluate the quality before subscribing.',
  },
  {
    q: 'How does the 7-day free trial work?',
    a: 'Sign up and get full access to any paid plan for 7 days — no credit card required. After the trial, choose a plan or stay on the free tier.',
  },
  {
    q: 'Can I use my own branding on the reports?',
    a: 'Yes. Upload your headshot, brokerage logo, and set your brand colors once. Every report you generate uses them automatically.',
  },
  {
    q: 'Is this available for teams?',
    a: 'Yes — the Team plan supports up to 5 agents with shared brokerage branding, and the Brokerage plan supports up to 20.',
  },
]

export default function LandingPage() {
  return (
    <div className="bg-white min-h-screen">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-navy-700 flex items-center justify-center">
              <span className="text-gold-400 font-bold text-sm">C</span>
            </div>
            <span className="font-bold text-navy-800 text-lg">CMA Studio</span>
          </Link>
          <div className="hidden sm:flex items-center gap-6 text-sm text-gray-600">
            <a href="#features" className="hover:text-navy-700">Features</a>
            <a href="#pricing" className="hover:text-navy-700">Pricing</a>
            <a href="#faq" className="hover:text-navy-700">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild variant="gold" size="sm">
              <Link href="/signup">Start free trial</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-800 via-navy-700 to-navy-900 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gold-400 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-gold-400 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <Badge className="bg-gold-500/20 text-gold-300 border-gold-500/30 mb-6 text-sm px-4 py-1.5">
            ⚡ Cut CMA prep from 90 minutes to under 5
          </Badge>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Professional CMAs.<br />
            <span className="text-gold-400">In minutes, not hours.</span>
          </h1>
          <p className="text-lg sm:text-xl text-navy-200 max-w-2xl mx-auto mb-10">
            CMA Studio pulls comps, auto-calculates adjustments, generates a polished seller narrative with AI,
            and exports a branded PDF — all in one seamless flow.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild variant="gold" size="xl" className="gap-2">
              <Link href="/signup">
                Start Free Trial <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="xl" className="gap-2 border-white/30 text-white hover:bg-white/10">
              <a href="#demo">
                <Play className="h-4 w-4" /> Watch Demo
              </a>
            </Button>
          </div>
          <p className="text-navy-400 text-sm mt-5">7-day free trial · No credit card required · Cancel anytime</p>
        </div>
      </section>

      {/* Problem / Before → After */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">The $90-minute tax on every listing appointment</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Most agents spend 45–90 minutes per CMA pulling comps from one tool, formatting a spreadsheet in another,
              and writing a narrative from scratch. At 2–4 CMAs per week, that's 6–8 hours gone — every week.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <h3 className="font-bold text-red-800 mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5" /> Without CMA Studio
              </h3>
              <ul className="space-y-2.5 text-sm text-red-700">
                {[
                  'Open MLS, search comps manually (20–30 min)',
                  'Export to Excel, format the grid (15–20 min)',
                  'Write a seller narrative from scratch (20–30 min)',
                  'Design a branded PDF in PowerPoint (15–20 min)',
                  'Send via email, wait for feedback',
                ].map(item => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-red-400 shrink-0 mt-0.5">✕</span>
                    {item}
                  </li>
                ))}
              </ul>
              <p className="text-red-800 font-bold mt-4 text-sm">Total: 70–100 minutes per CMA</p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <h3 className="font-bold text-green-800 mb-4 flex items-center gap-2">
                <Zap className="h-5 w-5" /> With CMA Studio
              </h3>
              <ul className="space-y-2.5 text-sm text-green-700">
                {[
                  'Enter subject property (2 min)',
                  'Review & approve auto-pulled comps (1 min)',
                  'Review & tweak adjustment grid (1 min)',
                  'Generate AI narrative, edit if needed (1 min)',
                  'Export branded PDF + share link (30 sec)',
                ].map(item => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="text-green-800 font-bold mt-4 text-sm">Total: under 5 minutes per CMA</p>
            </div>
          </div>
        </div>
      </section>

      {/* Demo video placeholder */}
      <section id="demo" className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">See it in action</h2>
          <div className="relative bg-navy-800 rounded-2xl overflow-hidden aspect-video flex items-center justify-center group cursor-pointer">
            <div className="absolute inset-0 bg-gradient-to-br from-navy-700 to-navy-900" />
            <div className="relative z-10 text-center">
              <div className="w-20 h-20 rounded-full bg-gold-500 flex items-center justify-center mx-auto mb-4 group-hover:bg-gold-400 transition-colors">
                <Play className="h-8 w-8 text-navy-900 ml-1" />
              </div>
              <p className="text-white font-semibold">2-minute product demo</p>
              <p className="text-navy-300 text-sm mt-1">Full CMA from subject property to PDF export</p>
            </div>
          </div>
          <p className="text-gray-400 text-sm mt-3">
            Demo video coming soon · <Link href="/signup" className="text-navy-600 underline underline-offset-4">Try it yourself →</Link>
          </p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything you need for every listing appointment</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(feature => (
              <div key={feature.title} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-lg bg-navy-50 flex items-center justify-center mb-4">
                  <feature.icon className="h-5 w-5 text-navy-700" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Trusted by agents who value their time</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-gold-400 text-gold-400" />
                  ))}
                </div>
                <blockquote className="text-gray-700 text-sm leading-relaxed mb-4">"{t.quote}"</blockquote>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                  <p className="text-gray-400 text-xs">{t.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16 px-4 sm:px-6 lg:px-8 bg-navy-800 text-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">Simple, transparent pricing</h2>
            <p className="text-navy-300">7-day free trial on all plans. Cancel anytime.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
            {/* Free */}
            <div className="bg-navy-700 rounded-xl border border-navy-600 p-6">
              <h3 className="font-bold text-lg mb-1">Free</h3>
              <p className="text-3xl font-bold mb-1">$0</p>
              <p className="text-navy-300 text-sm mb-4">1 CMA/month</p>
              <ul className="space-y-2 text-sm text-navy-200 mb-6">
                {['1 CMA per month', 'PDF export', 'Seller share link', '1 agent'].map(f => (
                  <li key={f} className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-navy-400" />{f}</li>
                ))}
              </ul>
              <Button asChild variant="outline" className="w-full border-navy-500 text-white hover:bg-navy-600">
                <Link href="/signup">Get Started</Link>
              </Button>
            </div>
            {/* Solo */}
            <div className="bg-white text-navy-900 rounded-xl border-2 border-gold-400 p-6 relative">
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gold-500 text-navy-900">Most Popular</Badge>
              <h3 className="font-bold text-lg mb-1">Solo</h3>
              <p className="text-3xl font-bold mb-1">$49<span className="text-base font-normal text-gray-500">/mo</span></p>
              <p className="text-gray-500 text-sm mb-4">Unlimited CMAs</p>
              <ul className="space-y-2 text-sm text-gray-700 mb-6">
                {['Unlimited CMAs', 'AI narrative generation', 'Branded PDF', 'Seller share link', '1 agent seat'].map(f => (
                  <li key={f} className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-green-500" />{f}</li>
                ))}
              </ul>
              <Button asChild variant="gold" className="w-full">
                <Link href="/signup">Start Free Trial</Link>
              </Button>
            </div>
            {/* Team */}
            <div className="bg-navy-700 rounded-xl border border-navy-600 p-6">
              <h3 className="font-bold text-lg mb-1">Team</h3>
              <p className="text-3xl font-bold mb-1">$99<span className="text-base font-normal text-navy-400">/mo</span></p>
              <p className="text-navy-300 text-sm mb-4">Up to 5 agents</p>
              <ul className="space-y-2 text-sm text-navy-200 mb-6">
                {['Everything in Solo', '5 agent seats', 'Shared branding', 'Team dashboard', 'Template sharing'].map(f => (
                  <li key={f} className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-gold-400" />{f}</li>
                ))}
              </ul>
              <Button asChild variant="outline" className="w-full border-navy-500 text-white hover:bg-navy-600">
                <Link href="/signup">Start Free Trial</Link>
              </Button>
            </div>
            {/* Brokerage */}
            <div className="bg-navy-700 rounded-xl border border-navy-600 p-6">
              <h3 className="font-bold text-lg mb-1">Brokerage</h3>
              <p className="text-3xl font-bold mb-1">$199<span className="text-base font-normal text-navy-400">/mo</span></p>
              <p className="text-navy-300 text-sm mb-4">Up to 20 agents</p>
              <ul className="space-y-2 text-sm text-navy-200 mb-6">
                {['Everything in Team', '20 agent seats', 'Priority support', 'Usage analytics', 'Per-agent branding'].map(f => (
                  <li key={f} className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-gold-400" />{f}</li>
                ))}
              </ul>
              <Button asChild variant="outline" className="w-full border-navy-500 text-white hover:bg-navy-600">
                <Link href="/signup">Start Free Trial</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {FAQS.map(faq => (
              <div key={faq.q} className="border border-gray-200 rounded-lg p-5">
                <h3 className="font-semibold text-gray-900 mb-2">{faq.q}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-navy-700 to-navy-900 text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Your next listing appointment is in 48 hours.</h2>
          <p className="text-navy-300 mb-8">
            Don't show up with a rough spreadsheet. Show up with a polished, branded report that builds trust
            before you say a word.
          </p>
          <Button asChild variant="gold" size="xl" className="gap-2">
            <Link href="/signup">
              Start Free — No Card Required <ChevronRight className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy-900 text-navy-400 py-8 px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="w-6 h-6 rounded bg-navy-700 flex items-center justify-center">
            <span className="text-gold-400 text-xs font-bold">C</span>
          </div>
          <span className="text-white font-semibold">CMA Studio</span>
        </div>
        <p className="text-sm">© {new Date().getFullYear()} CMA Studio. Professional real estate market analysis.</p>
        <div className="flex justify-center gap-6 mt-3 text-xs">
          <a href="#" className="hover:text-white">Privacy</a>
          <a href="#" className="hover:text-white">Terms</a>
          <a href="mailto:hello@cmastudio.com" className="hover:text-white">Contact</a>
        </div>
      </footer>
    </div>
  )
}
