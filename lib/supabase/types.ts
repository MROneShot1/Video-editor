export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export type Plan = 'free' | 'solo' | 'team' | 'brokerage'
export type PlanStatus = 'active' | 'trialing' | 'past_due' | 'canceled' | 'paused'
export type Role = 'agent' | 'admin' | 'owner'
export type Condition = 'poor' | 'fair' | 'average' | 'good' | 'excellent'
export type Tone = 'confident' | 'consultative' | 'data-heavy'
export type CMAStatus = 'draft' | 'in_progress' | 'complete'
export type CompSource = 'mock' | 'attom' | 'rapidapi' | 'mls' | 'manual'

export interface Brokerage {
  id: string
  name: string
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  plan: Plan
  plan_status: PlanStatus
  trial_ends_at: string | null
  cma_count_this_month: number
  cma_reset_at: string | null
  logo_url: string | null
  primary_color: string
  accent_color: string
  created_at: string
  updated_at: string
}

export interface Profile {
  id: string
  brokerage_id: string | null
  role: Role
  full_name: string
  email: string
  phone: string | null
  title: string | null
  license_number: string | null
  headshot_url: string | null
  default_tone: Tone
  created_at: string
  updated_at: string
}

export interface CMA {
  id: string
  brokerage_id: string
  agent_id: string
  status: CMAStatus
  subject_address: string
  subject_city: string
  subject_state: string
  subject_zip: string
  subject_beds: number
  subject_baths: number
  subject_sqft: number
  subject_lot_sqft: number
  subject_year_built: number | null
  subject_condition: Condition
  subject_notes: string | null
  subject_photo_urls: string[]
  price_low: number | null
  price_likely: number | null
  price_high: number | null
  price_reasoning: string | null
  narrative_tone: Tone
  narrative: string | null
  narrative_edited_at: string | null
  share_token: string
  share_enabled: boolean
  pdf_url: string | null
  pdf_generated_at: string | null
  created_at: string
  updated_at: string
}

export interface Comp {
  id: string
  cma_id: string
  source: CompSource
  external_id: string | null
  address: string
  city: string
  state: string
  zip: string
  beds: number
  baths: number
  sqft: number
  lot_sqft: number
  year_built: number | null
  condition: Condition
  sale_price: number
  sale_date: string
  days_on_market: number | null
  list_price: number | null
  adj_sqft: number
  adj_beds: number
  adj_baths: number
  adj_lot: number
  adj_age: number
  adj_condition: number
  adj_other: number
  adj_other_note: string | null
  adjusted_price: number | null
  photo_url: string | null
  notes: string | null
  is_excluded: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface BrandingAsset {
  id: string
  brokerage_id: string
  asset_type: 'logo' | 'watermark' | 'cover_photo'
  storage_path: string
  public_url: string
  created_at: string
}

export interface NarrativeTemplate {
  id: string
  brokerage_id: string
  created_by: string
  name: string
  tone: Tone
  custom_instructions: string | null
  is_default: boolean
  created_at: string
  updated_at: string
}

// Joined types for UI
export interface CMAWithComps extends CMA {
  comps: Comp[]
  profile?: Profile
  brokerage?: Brokerage
}

export const PLAN_LIMITS: Record<Plan, { cmasPerMonth: number; agents: number; label: string; price: number }> = {
  free:       { cmasPerMonth: 1,   agents: 1,  label: 'Free',      price: 0   },
  solo:       { cmasPerMonth: 999, agents: 1,  label: 'Solo',      price: 49  },
  team:       { cmasPerMonth: 999, agents: 5,  label: 'Team',      price: 99  },
  brokerage:  { cmasPerMonth: 999, agents: 20, label: 'Brokerage', price: 199 },
}

export const CONDITION_LABELS: Record<Condition, string> = {
  poor:      'Poor',
  fair:      'Fair',
  average:   'Average',
  good:      'Good',
  excellent: 'Excellent',
}

export const CONDITION_VALUES: Record<Condition, number> = {
  poor: 1, fair: 2, average: 3, good: 4, excellent: 5,
}
