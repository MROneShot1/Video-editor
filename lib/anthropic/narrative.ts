import { anthropic, MODEL } from './client'
import type { CMA, Comp, Profile, Brokerage, Tone } from '@/lib/supabase/types'
import { formatCurrency, formatAddress } from '@/lib/utils'
import { derivePriceRange } from '@/lib/adjustments'

const TONE_INSTRUCTIONS: Record<Tone, string> = {
  confident: `Write with authority and conviction. Use active voice. Lead with the recommendation.
    Agents using this tone are decisive market experts who guide sellers to optimal outcomes.
    Avoid hedging language ("might", "perhaps", "could"). State prices and strategy as recommendations, not guesses.`,

  consultative: `Write in a warm, collaborative tone that puts the seller at ease.
    Explain your reasoning clearly — sellers should feel educated, not sold to.
    Balance market data with empathy. Acknowledge the emotional significance of pricing their home.`,

  'data-heavy': `Lead with numbers. Use precise data points. Include percentages, price-per-sqft calculations,
    and list-to-sale ratios. This tone is for sellers who are analytical and want to see the evidence.
    Minimize subjective language. Every claim should be traceable to a comp or market statistic.`,
}

interface NarrativeInput {
  cma: CMA
  comps: Comp[]
  agent: Profile
  brokerage: Brokerage
  customInstructions?: string
}

export async function generateNarrative(input: NarrativeInput): Promise<string> {
  const { cma, comps, agent, brokerage, customInstructions } = input
  const activeComps = comps.filter(c => !c.is_excluded)

  const priceRange = derivePriceRange(activeComps)

  const subjectAddress = formatAddress({
    address: cma.subject_address,
    city: cma.subject_city,
    state: cma.subject_state,
    zip: cma.subject_zip,
  })

  const compsTable = activeComps.map((c, i) => {
    const saleDate = new Date(c.sale_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    return `  ${i + 1}. ${c.address}, ${c.city} — ${c.beds}bd/${c.baths}ba, ${c.sqft.toLocaleString()} sqft — Sold ${formatCurrency(c.sale_price)} (${saleDate}) → Adjusted ${formatCurrency(c.adjusted_price ?? c.sale_price)}`
  }).join('\n')

  const systemPrompt = `You are a professional real estate market analyst writing a Comparative Market Analysis (CMA)
narrative for a real estate agent to present to their seller client.

TONE: ${TONE_INSTRUCTIONS[cma.narrative_tone]}

STRUCTURE (always use these exact four sections with these headers):
## Market Overview
## Why These Comparables
## Pricing Analysis
## Recommended Strategy

RULES:
- Never mention competitor agents or brokerages by name.
- Never make up data not provided in the prompt.
- Keep total length to 400–600 words.
- Use specific dollar figures and dates from the comps data.
- Write as if the agent is speaking directly to their seller client.
- Do NOT include a greeting ("Dear seller") or sign-off.
${customInstructions ? `\nADDITIONAL AGENT INSTRUCTIONS:\n${customInstructions}` : ''}`

  const userPrompt = `Generate the CMA narrative for:

AGENT: ${agent.full_name}${agent.title ? `, ${agent.title}` : ''} — ${brokerage.name}
SUBJECT PROPERTY: ${subjectAddress}
  Beds/Baths: ${cma.subject_beds}bd / ${cma.subject_baths}ba
  Size: ${cma.subject_sqft.toLocaleString()} sqft (lot: ${cma.subject_lot_sqft.toLocaleString()} sqft)
  Year Built: ${cma.subject_year_built ?? 'Unknown'}
  Condition: ${cma.subject_condition.charAt(0).toUpperCase() + cma.subject_condition.slice(1)}
${cma.subject_notes ? `  Agent Notes: ${cma.subject_notes}` : ''}

COMPARABLE SALES (${activeComps.length} comps, all sold within last 12 months):
${compsTable}

PRICE RANGE RECOMMENDATION:
  Low:    ${formatCurrency(priceRange?.low)}
  Likely: ${formatCurrency(priceRange?.likely)}
  High:   ${formatCurrency(priceRange?.high)}

Write the four-section narrative now.`

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1024,
    messages: [{ role: 'user', content: userPrompt }],
    system: systemPrompt,
  })

  const content = message.content[0]
  if (content.type !== 'text') throw new Error('Unexpected response type from Anthropic')
  return content.text
}

export async function generateAdjustmentReasoning(
  field: string,
  subjectValue: string | number,
  compValue: string | number,
  adjustmentAmount: number,
  address: string
): Promise<string> {
  const direction = adjustmentAmount >= 0 ? 'upward' : 'downward'
  const absAmount = formatCurrency(Math.abs(adjustmentAmount))

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 150,
    messages: [{
      role: 'user',
      content: `Explain in 1–2 sentences why the ${field} adjustment of ${absAmount} ${direction} is applied to the comparable at ${address}.
Subject ${field}: ${subjectValue}. Comp ${field}: ${compValue}.
Be specific, factual, and use plain English an agent can read to their seller client.`,
    }],
  })

  const content = message.content[0]
  if (content.type !== 'text') return ''
  return content.text
}
