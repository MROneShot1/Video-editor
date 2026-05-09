# CMA Studio — Launch Playbook

---

## Pricing Rationale

### Why $49 / $99 / $199?

**The ROI math makes this a no-brainer sale:**

A solo agent doing 3 CMAs/week saves 75+ minutes each = 225 min/week = 3.75 hours/week.
At a conservative $75/hr opportunity cost, that's **$281/week of recovered time**.
CMA Studio costs $49/month = $11/week. **ROI: 26×.**

The $49 price point is also:
- Below the "do I need to expense this?" threshold for most agents
- Low enough to be a personal card purchase (no broker approval)
- High enough to signal professional value (not a toy)

**Team ($99) and Brokerage ($199) rationale:**

At $99 for 5 agents, each seat costs $19.80/mo — cheaper than most MLS add-on tools.
Brokerages running 10–20 agents can still justify $199 vs. hiring someone to do CMAs.
The team plans also solve a real pain: shared branding consistency, which solo agents never nail.

### Free tier strategy

1 CMA/month is enough to get hooked but not enough to run a business on.
The PDF download works on free tier (agents will use it as a demo to their broker).
**Free tier is a sales tool, not a revenue source.**

---

## Comps Data Provider Options

Ranked by cost-to-coverage ratio for a solo agent or small brokerage:

### 1. Realtor.com RapidAPI — **Start here**
- **Cost:** $0–$500/mo depending on call volume
- **Coverage:** National MLS data, 30-day lag
- **Pros:** Fastest to integrate, no data contract, pay-as-you-go
- **Cons:** Not "true" MLS data in some markets, lags 30 days
- **Best for:** MVP and first 100 customers
- **Interface file:** Create `lib/comps/realtor-provider.ts` implementing `CompsProvider`

### 2. ATTOM Data Solutions — **Best long-term**
- **Cost:** ~$500–2,000/mo for API access (negotiable)
- **Coverage:** 99% of US residential properties, near-real-time
- **Pros:** Most complete historical and current data, full sold/listing history
- **Cons:** Expensive for small volume, 30-day data contract minimum
- **Best for:** When you have 50+ paying agents and need reliability
- **Website:** attomdata.com

### 3. PropStream API — **Best value mid-tier**
- **Cost:** ~$99/mo base + API access fee
- **Coverage:** National, strong in investor markets
- **Pros:** Good comps data, affordable, used by many proptech companies
- **Cons:** Less agent-friendly UX, some markets have gaps
- **Best for:** $10k–$50k ARR stage

### 4. Bridge Interactive (NAR MLS API) — **Most accurate**
- **Cost:** Varies by MLS; often $200–500/mo per MLS
- **Coverage:** Direct MLS feeds, market-specific
- **Pros:** True MLS data, same data agents see in their portal
- **Cons:** Complex to negotiate access, per-MLS contracts, RETS/RESO setup
- **Best for:** Single-market focus or enterprise brokerage deals

### 5. Zillow Bridge / Zestimate API — **Skip**
- Not available for commercial use at meaningful scale without enterprise deal
- Zestimate accuracy is too variable for professional CMA use

**Recommendation for MVP:** Start with the mock provider for demos, then integrate Realtor.com RapidAPI as your first real data source. Contract ATTOM when you hit $5k MRR.

---

## 30-Day Go-to-Market Plan

**Goal: 50 paying agents in 30 days.**

### Week 1: Pre-launch community seeding

**Day 1–3: Join and listen**
- Join 5 Facebook groups: "Real Estate Agent Masterminds," "REALTORS® Marketing Tips," "Real Estate Technology & Gadgets," local board groups
- Join 3 Reddit communities: r/realestate, r/RealEstateAgents, r/realtors
- Follow 50 agents on LinkedIn and Twitter/X who post about productivity

**Day 4–7: Soft launch DMs**
- DM 30 agents with a message like:
  > "Hey [Name] — I saw your post about [listing]. I built a tool that turns a CMA from 90 minutes into 4 minutes using AI. Happy to give you free access if you'd give me 15 minutes of feedback?"
- Target agents who post listing photos (they're active and care about client presentation)
- Aim for 10 "yes" responses → 10 beta accounts

### Week 2: Content + outreach

**Day 8–10: Create a demo video**
- Screen record a full CMA from property entry → PDF download
- Narrate: "Watch me do a CMA in under 5 minutes..."
- Post to: Facebook groups, LinkedIn, Twitter/X, Instagram Reels

**Day 11–14: Direct outreach expansion**
- Cold email 100 agents from Zillow/Realtor.com agent directories
- Use subject line: "I built a tool that does your CMA in 4 minutes"
- Target: agents with 10+ reviews (proven producers who value their time)
- Conversion expectation: 3–5% → 3–5 paying agents from this batch

### Week 3: Referral ignition

**Day 15–17: Ask beta users for referrals**
- Email your 10 beta users: "If you know another agent who'd love this, here's a link that gives them 2 free CMAs (and you get a free month)"
- Set up referral tracking in Supabase (simple `referral_code` column on brokerages)

**Day 18–21: Real estate team lead outreach**
- Target team leaders (not solo agents) — they have 3–10 agents under them
- One team lead = 1 Team plan sale ($99/mo) + potential brokerage upgrade
- Find them via LinkedIn "Real Estate Team Leader" searches

### Week 4: Scale what's working

**Day 22–28: Double down on the channel that's converting**
- If DMs → focus on volume (100/day)
- If content → make 2 more videos, target different FB groups
- If email → split-test subject lines

**Day 29–30: First renewal check**
- Are your week-1 trial users converting to paid? If not, schedule calls to find out why
- Every no-conversion is a product interview — do 5 calls

### Month 1 Target Funnel

| Stage | Target |
|---|---|
| Signups | 300 |
| Trial completions (made 1+ CMA) | 150 |
| Paid conversions | 50 |
| MRR at day 30 | ~$2,450 (50 × $49 avg) |

---

## The 5 Highest-Risk Assumptions to Validate Before Scaling Spend

### 1. Agents will trust the AI narrative enough to use it
**Why it's risky:** Agents are territorial about their voice. If the narrative sounds generic or off-brand, they'll abandon it and the product loses its core value prop.
**How to validate:** In beta, ask: "Did you use the narrative as-is, edit it, or discard it?" If >40% discard it, the prompts need significant work before scaling.

### 2. The comps data is accurate enough for professional use
**Why it's risky:** Mock data is fine for demos, but if your first real comps provider has a 30-day lag or poor coverage, agents will trust it for a CMA and get embarrassed in front of a seller.
**How to validate:** Before launch, run 10 real addresses through your chosen provider and compare outputs to what an agent would pull from their MLS. If >20% are materially off, switch providers.

### 3. Agents will pay $49/mo out of pocket (vs. asking their broker)
**Why it's risky:** If the purchase requires broker approval, your sales cycle becomes 4–8 weeks instead of 4 minutes. Most agent tools under $100 are personal purchases — but verify.
**How to validate:** In week 1 DM conversations, ask: "Would you expense this through your broker or pay personally?" Target personal purchasers first.

### 4. PDF quality is good enough for a $600k listing presentation
**Why it's risky:** Agents are judged on presentation quality. If the PDF looks like a template, they won't hand it to a seller.
**How to validate:** Send the PDF to 10 beta agents and ask: "Would you give this to a seller without modification?" Target 80%+ yes. Iterate until you hit it.

### 5. 5 minutes is actually achievable (not just theoretically)
**Why it's risky:** The "5 minutes" claim is the product's core marketing promise. If real agents take 15–20 minutes because the UX has friction, the promise fails.
**How to validate:** Time 10 beta users doing their first CMA without help. If median time is >8 minutes, find and eliminate the bottlenecks before advertising the 5-minute claim.

---

## Where to Find Agents (Channel Directory)

| Channel | Volume | Quality | Cost | Notes |
|---|---|---|---|---|
| Facebook real estate groups | High | Medium | Free | Most active agent community online |
| LinkedIn (agent search) | Medium | High | Free/paid | Target: "top producer," "team lead" |
| Instagram (listing hashtags) | High | Low | Free | Follow agents who post listings, DM |
| ActiveRain blog | Low | High | Free | Old but tech-savvy agents hang here |
| Inman / RETechnology | Low | Very High | $500–2k/mo | Expensive ads but serious buyers |
| Real estate conferences | Very Low | Very High | $1–5k + travel | NAR Annual, Inman Connect |
| YouTube (agent content) | Medium | High | Free | Comment on "CMA tutorial" videos |
| Cold email from Realtor.com | High | Medium | Tool cost | Scrapers or paid lists exist |
| Referrals from beta users | Low | Very High | Free | Best conversion rate, scale slowly |

---

## Key Metrics to Track (Week 1)

- **Activation rate:** % of signups who complete one full CMA
- **Feature depth:** % who reach the narrative step (proxy for engagement)
- **Conversion rate:** % of trials that convert to paid
- **Time-to-first-CMA:** How long from signup to first CMA completed
- **PDF download rate:** Are agents actually exporting?
- **NPS at day 7:** Send a 1-question survey: "How likely are you to recommend this to another agent?"
