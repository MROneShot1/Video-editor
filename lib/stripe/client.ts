import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
  typescript: true,
})

export const PLANS = {
  solo: {
    name: 'Solo',
    price: 4900,   // cents
    priceId: process.env.STRIPE_PRICE_SOLO_MONTHLY,
    agents: 1,
    description: 'Perfect for independent agents',
    features: [
      'Unlimited CMAs',
      'AI narrative generation',
      'Branded PDF exports',
      'Shareable seller links',
      '1 agent seat',
    ],
  },
  team: {
    name: 'Team',
    price: 9900,
    priceId: process.env.STRIPE_PRICE_TEAM_MONTHLY,
    agents: 5,
    description: 'For small teams and partners',
    features: [
      'Everything in Solo',
      'Up to 5 agent seats',
      'Shared brokerage branding',
      'Team activity dashboard',
      'Template sharing',
    ],
  },
  brokerage: {
    name: 'Brokerage',
    price: 19900,
    priceId: process.env.STRIPE_PRICE_BROKERAGE_MONTHLY,
    agents: 20,
    description: 'For high-volume brokerages',
    features: [
      'Everything in Team',
      'Up to 20 agent seats',
      'Priority support',
      'Custom branding per agent',
      'Usage analytics',
    ],
  },
} as const

export type PlanKey = keyof typeof PLANS
