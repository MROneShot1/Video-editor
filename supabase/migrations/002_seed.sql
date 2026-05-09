-- ============================================================
-- CMA Studio — Demo Seed Data
-- Run AFTER 001_schema.sql in your Supabase SQL editor.
--
-- Creates 3 complete, realistic CMAs you can use for demos.
-- These are inserted as a system/demo brokerage — no real user.
-- ============================================================

-- 1. Create demo brokerage
insert into brokerages (id, name, plan, plan_status, primary_color, accent_color)
values (
  '00000000-0000-0000-0000-000000000001',
  'Skyline Realty Group',
  'team',
  'active',
  '#1e3a5f',
  '#c9a227'
)
on conflict (id) do nothing;

-- 2. Create demo agent (NOTE: this auth user won't exist — this is display-only seed data)
insert into profiles (id, brokerage_id, role, full_name, email, phone, title, license_number, default_tone)
values (
  '00000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000001',
  'owner',
  'Jessica Morgan',
  'jessica@skylinerealty.example',
  '(720) 555-0182',
  'REALTOR®, GRI',
  'CO-DRE-078432',
  'consultative'
)
on conflict (id) do nothing;

-- ============================================================
-- CMA 1: Denver single-family, complete
-- ============================================================
insert into cmas (
  id, brokerage_id, agent_id, status,
  subject_address, subject_city, subject_state, subject_zip,
  subject_beds, subject_baths, subject_sqft, subject_lot_sqft,
  subject_year_built, subject_condition, subject_notes,
  price_low, price_likely, price_high,
  price_reasoning, narrative_tone, share_token,
  narrative
) values (
  '10000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
  'complete',
  '4217 Maple Avenue', 'Denver', 'CO', '80246',
  3, 2, 1820, 6200,
  2004, 'good', 'Updated kitchen (2022), new roof (2021), hardwood throughout main floor.',
  575000, 610000, 635000,
  'Based on 4 comparable sales with adjusted values ranging from $588,000 to $628,000. The median adjusted value of $610,000 anchors the recommended list price. The low end provides negotiation buffer while the high end reflects best-case market conditions.',
  'consultative',
  'demo-token-001',
  E'## Market Overview\nThe Denver single-family market in the 80246 zip code has remained resilient despite broader rate headwinds. Over the past 90 days, well-maintained homes priced between $575,000 and $650,000 are averaging 18 days on market — down from 26 days in the same period last year. Buyer demand for turnkey properties with updated kitchens continues to outpace supply.\n\n## Why These Comparables\nI selected four comparable sales within 0.8 miles of 4217 Maple Avenue, all closed within the past 11 months. Each comp shares a similar floor plan vintage (2000–2008 construction), similar lot sizes (5,800–7,000 sqft), and three-bedroom configurations. The two outliers on the high and low end were weighted less heavily — one had a fully finished basement (comp 3) and one had deferred roof maintenance (comp 2). These differences are accounted for in the adjustment grid.\n\n## Pricing Analysis\nAfter applying size, condition, and feature adjustments, the four comps produce an adjusted range of $588,000 to $628,000. The midpoint of $608,000 suggests a list price near $610,000 maximizes buyer traffic while leaving room for the seller to negotiate. Your recent kitchen update and new roof are genuine competitive advantages over most comps and justify pricing at the upper half of the range.\n\n## Recommended Strategy\nI recommend listing at $610,000 with a target net of $595,000–$605,000 after customary concessions. Given current demand, a weekend open house within the first 7 days should generate multiple offers. If you receive an offer below $595,000, the kitchen and roof upgrades give us strong grounds to counter — every buyer will need to address those costs in their own home eventually.'
) on conflict (id) do nothing;

-- Comps for CMA 1
insert into comps (id, cma_id, source, external_id, address, city, state, zip, beds, baths, sqft, lot_sqft, year_built, condition, sale_price, sale_date, days_on_market, list_price, adj_sqft, adj_beds, adj_baths, adj_lot, adj_age, adj_condition, adj_other, adjusted_price, sort_order)
values
  ('11000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'mock', 'seed-c1-1', '3892 Oak Drive', 'Denver', 'CO', '80246', 3, 2, 1750, 6000, 2003, 'good', 588000, '2025-01-15', 12, 599000, 2450, 0, 0, -500, 500, 0, 0, 590450, 0),
  ('11000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'mock', 'seed-c1-2', '4055 Elm Street', 'Denver', 'CO', '80246', 3, 2, 1900, 6500, 2006, 'average', 595000, '2025-02-20', 22, 609000, -2800, 0, 0, 500, -1000, 10000, 0, 601700, 1),
  ('11000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'mock', 'seed-c1-3', '4318 Birch Court', 'Denver', 'CO', '80246', 4, 2, 1960, 7100, 2005, 'good', 628000, '2025-03-05', 8, 635000, -4900, -8000, 1350, 500, 0, 0, 616950, 2),
  ('11000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', 'mock', 'seed-c1-4', '4401 Cedar Lane', 'Denver', 'CO', '80246', 3, 2.5, 1840, 6300, 2007, 'good', 612000, '2025-04-01', 14, 619000, -700, 0, -5000, 1000, 0, 0, 607300, 3)
on conflict (id) do nothing;

-- ============================================================
-- CMA 2: Suburban ranch, in progress
-- ============================================================
insert into cmas (
  id, brokerage_id, agent_id, status,
  subject_address, subject_city, subject_state, subject_zip,
  subject_beds, subject_baths, subject_sqft, subject_lot_sqft,
  subject_year_built, subject_condition, subject_notes,
  price_low, price_likely, price_high,
  price_reasoning, narrative_tone, share_token
) values (
  '10000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
  'in_progress',
  '712 Sunrise Boulevard', 'Aurora', 'CO', '80012',
  4, 3, 2340, 8500,
  1998, 'average', 'Original kitchen, newer HVAC (2020). Needs paint and some flooring.',
  440000, 465000, 485000,
  'Based on 5 comparable sales with adjusted values ranging from $448,000 to $478,000. The median adjusted value of $463,000 anchors the recommended list price.',
  'data-heavy',
  'demo-token-002'
) on conflict (id) do nothing;

insert into comps (id, cma_id, source, external_id, address, city, state, zip, beds, baths, sqft, lot_sqft, year_built, condition, sale_price, sale_date, days_on_market, list_price, adj_sqft, adj_beds, adj_baths, adj_lot, adj_age, adj_condition, adj_other, adjusted_price, sort_order)
values
  ('12000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', 'mock', 'seed-c2-1', '745 Valley Road', 'Aurora', 'CO', '80012', 4, 3, 2280, 8200, 1999, 'average', 458000, '2025-02-10', 19, 465000, 2100, 0, 0, -450, -500, 0, 0, 459150, 0),
  ('12000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'mock', 'seed-c2-2', '688 Meadow Court', 'Aurora', 'CO', '80012', 3, 2, 2100, 7800, 1996, 'average', 437000, '2025-01-28', 31, 449000, 8400, 8000, 5000, -1000, 0, 0, 457400, 1),
  ('12000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', 'mock', 'seed-c2-3', '801 Hillcrest Drive', 'Aurora', 'CO', '80012', 4, 3, 2450, 9000, 2000, 'good', 480000, '2025-03-18', 11, 489000, -3850, 0, -750, 1000, -10000, 0, 466400, 2)
on conflict (id) do nothing;

-- ============================================================
-- CMA 3: Luxury townhome, draft
-- ============================================================
insert into cmas (
  id, brokerage_id, agent_id, status,
  subject_address, subject_city, subject_state, subject_zip,
  subject_beds, subject_baths, subject_sqft, subject_lot_sqft,
  subject_year_built, subject_condition, subject_notes,
  narrative_tone, share_token
) values (
  '10000000-0000-0000-0000-000000000003',
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
  'draft',
  '1820 Westwood Place #4B', 'Denver', 'CO', '80202',
  2, 2.5, 1480, 0,
  2019, 'excellent', 'Corner unit, rooftop deck, 2-car attached garage. High-end finishes throughout.',
  'confident',
  'demo-token-003'
) on conflict (id) do nothing;
