# CMA Studio

**AI-powered Comparative Market Analysis for real estate agents.**
From subject property to polished seller presentation in under 5 minutes.

---

## What it does

1. Agent enters a subject property (address, beds, baths, sqft, condition, etc.)
2. App pulls 3–6 comparable sales from a pluggable comps provider
3. Agent reviews, adds, or removes comps
4. App auto-calculates a transparent adjustment grid the agent can edit cell-by-cell
5. App derives a suggested list price range (low / likely / high) with reasoning
6. Claude generates a seller-facing narrative in the agent's chosen tone
7. Agent exports a branded PDF and shares a public seller link

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Auth & DB | Supabase (Postgres + RLS + Auth) |
| Storage | Supabase Storage |
| AI | Anthropic API (`claude-sonnet-4-20250514`) |
| PDF | `@react-pdf/renderer` |
| Payments | Stripe (subscriptions + webhooks) |
| Hosting | Vercel |

---

## Quick Start

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project
- An [Anthropic](https://console.anthropic.com) API key
- A [Stripe](https://dashboard.stripe.com) account

### 1. Clone and install

```bash
git clone <your-repo>
cd cma-studio
npm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in every value (see comments in the file).

### 3. Set up Supabase

**a. Create the database schema**

1. Go to your Supabase project → SQL Editor
2. Paste and run the contents of `supabase/migrations/001_schema.sql`
3. *(Optional)* Paste and run `supabase/migrations/002_seed.sql` to load 3 demo CMAs

**b. Create storage buckets**

In Supabase → Storage → New bucket:

| Bucket name | Public | File size limit |
|---|---|---|
| `assets` | No | 10 MB |
| `pdfs`   | No | 50 MB |

**c. Set storage policies (in Supabase Storage → Policies)**

For the `assets` bucket, create two policies:
- **SELECT** (read): `auth.uid() is not null`
- **INSERT/UPDATE/DELETE** (write): `auth.uid() is not null`

Repeat for the `pdfs` bucket.

**d. Enable email auth**

Supabase → Authentication → Providers → Email → Enable

### 4. Set up Stripe

**a. Create products and prices**

In your Stripe Dashboard → Products → Add product:

| Product | Price | Billing |
|---|---|---|
| CMA Studio Solo | $49.00 | Monthly |
| CMA Studio Team | $99.00 | Monthly |
| CMA Studio Brokerage | $199.00 | Monthly |

Copy each Price ID (starts with `price_`) into your `.env.local`.

**b. Set up webhook (for local dev)**

```bash
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Copy the webhook signing secret into `STRIPE_WEBHOOK_SECRET`.

**For production:** In Stripe Dashboard → Webhooks → Add endpoint
- URL: `https://yourdomain.com/api/stripe/webhook`
- Events: `customer.subscription.*`, `invoice.payment_failed`

### 5. Run locally

```bash
npm run dev
```

Open http://localhost:3000

### 6. Run tests

```bash
npm test
```

The test suite covers the adjustment math engine — the most critical logic in the app.

---

## Deploy to Vercel

1. Push to GitHub
2. Import the repo in vercel.com
3. Add all environment variables from `.env.local` in Vercel → Settings → Environment Variables
4. Deploy

**Important:** Set `NEXT_PUBLIC_APP_URL` to your Vercel URL (e.g. `https://cma-studio.vercel.app`)

---

## Comps Data Provider

The app ships with a **mock comps generator** for development and demos.

To connect a real data source, see `lib/comps/interface.ts` and implement the `CompsProvider` interface, then swap it in `lib/comps/index.ts`.

**Provider options (ranked by coverage and cost):**

| Provider | Coverage | Est. Cost | Notes |
|---|---|---|---|
| ATTOM Data | National | ~$500–2,000/mo | Best national coverage, well-documented API |
| Realtor.com RapidAPI | National | ~$50–500/mo | Good for consumer-facing data, lighter |
| Bridge Interactive / MLS | Local | Varies | Direct MLS access, most accurate |
| PropStream | National | ~$99/mo | Popular with investors, decent agent tools |

---

## Project Structure

```
app/
├── (auth)/           # Login, signup
├── (dashboard)/      # Protected agent UI
│   ├── dashboard/    # CMA list + stats
│   ├── cma/
│   │   ├── new/      # Subject property wizard
│   │   └── [id]/
│   │       ├── comps/        # Comp review
│   │       ├── adjustments/  # Adjustment grid
│   │       ├── narrative/    # AI narrative editor
│   │       └── export/       # PDF + share link
│   ├── settings/     # Profile, branding, billing
│   └── team/         # Team members
├── api/
│   ├── comps/        # Pull comps from provider
│   ├── narrative/    # Anthropic API
│   ├── pdf/          # react-pdf generation
│   └── stripe/       # Checkout + webhook
├── cma/[id]/share/   # Public seller-facing CMA
└── page.tsx          # Marketing landing page

lib/
├── adjustments.ts    # Core adjustment math (tested)
├── comps/            # Pluggable comps provider
├── anthropic/        # Narrative generation
├── pdf/              # PDF template
├── stripe/           # Stripe config
└── supabase/         # DB client + types

supabase/migrations/
├── 001_schema.sql    # Full schema + RLS
└── 002_seed.sql      # 3 demo CMAs
```

---

## Plans and Limits

| Plan | Price | CMAs/mo | Agents |
|---|---|---|---|
| Free | $0 | 1 | 1 |
| Solo | $49/mo | Unlimited | 1 |
| Team | $99/mo | Unlimited | 5 |
| Brokerage | $199/mo | Unlimited | 20 |

All paid plans include a 7-day free trial. No credit card required.
