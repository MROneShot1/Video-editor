-- ============================================================
-- CMA Studio — Database Schema
-- Run this in your Supabase SQL editor or via `supabase db push`
-- ============================================================

-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";  -- for fuzzy search on addresses

-- ============================================================
-- BROKERAGES
-- A brokerage can have many agents. Solo agents get their own
-- brokerage row automatically on signup.
-- ============================================================
create table brokerages (
  id            uuid primary key default uuid_generate_v4(),
  name          text not null,
  -- Stripe
  stripe_customer_id    text unique,
  stripe_subscription_id text unique,
  plan          text not null default 'free' check (plan in ('free','solo','team','brokerage')),
  plan_status   text not null default 'trialing' check (plan_status in ('active','trialing','past_due','canceled','paused')),
  trial_ends_at timestamptz,
  -- Usage limits
  cma_count_this_month  int not null default 0,
  cma_reset_at          timestamptz,
  -- Branding
  logo_url      text,
  primary_color text not null default '#1e3a5f',
  accent_color  text not null default '#c9a227',
  -- Timestamps
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ============================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================
create table profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  brokerage_id  uuid references brokerages(id) on delete set null,
  role          text not null default 'agent' check (role in ('agent','admin','owner')),
  full_name     text not null default '',
  email         text not null default '',
  phone         text,
  title         text,           -- e.g. "REALTOR®", "Broker Associate"
  license_number text,
  headshot_url  text,
  -- Narrative preferences
  default_tone  text not null default 'consultative' check (default_tone in ('confident','consultative','data-heavy')),
  -- Timestamps
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Trigger: auto-create profile on user signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  new_brokerage_id uuid;
begin
  -- Create a solo brokerage for the new user
  insert into brokerages (name, plan, trial_ends_at)
  values (
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)) || '''s Team',
    'free',
    now() + interval '7 days'
  )
  returning id into new_brokerage_id;

  insert into profiles (id, brokerage_id, role, full_name, email)
  values (
    new.id,
    new_brokerage_id,
    'owner',
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ============================================================
-- CMAS
-- ============================================================
create table cmas (
  id              uuid primary key default uuid_generate_v4(),
  brokerage_id    uuid not null references brokerages(id) on delete cascade,
  agent_id        uuid not null references profiles(id) on delete cascade,

  -- Status
  status          text not null default 'draft'
    check (status in ('draft','in_progress','complete')),

  -- Subject property
  subject_address     text not null,
  subject_city        text not null default '',
  subject_state       text not null default '',
  subject_zip         text not null default '',
  subject_beds        numeric(4,1) not null default 0,
  subject_baths       numeric(4,1) not null default 0,
  subject_sqft        int not null default 0,
  subject_lot_sqft    int not null default 0,
  subject_year_built  int,
  subject_condition   text not null default 'average'
    check (subject_condition in ('poor','fair','average','good','excellent')),
  subject_notes       text,
  subject_photo_urls  text[] not null default '{}',

  -- Pricing output
  price_low       int,
  price_likely    int,
  price_high      int,
  price_reasoning text,

  -- Narrative
  narrative_tone  text not null default 'consultative'
    check (narrative_tone in ('confident','consultative','data-heavy')),
  narrative       text,
  narrative_edited_at timestamptz,

  -- Sharing
  share_token     text unique not null default encode(gen_random_bytes(16), 'hex'),
  share_enabled   boolean not null default true,

  -- PDF
  pdf_url         text,
  pdf_generated_at timestamptz,

  -- Timestamps
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index cmas_agent_id_idx on cmas(agent_id);
create index cmas_brokerage_id_idx on cmas(brokerage_id);
create index cmas_share_token_idx on cmas(share_token);
create index cmas_status_idx on cmas(status);

-- ============================================================
-- COMPS
-- ============================================================
create table comps (
  id              uuid primary key default uuid_generate_v4(),
  cma_id          uuid not null references cmas(id) on delete cascade,

  -- Source tracking
  source          text not null default 'mock'
    check (source in ('mock','attom','rapidapi','mls','manual')),
  external_id     text,             -- provider's ID for deduplication

  -- Property details
  address         text not null,
  city            text not null default '',
  state           text not null default '',
  zip             text not null default '',
  beds            numeric(4,1) not null default 0,
  baths           numeric(4,1) not null default 0,
  sqft            int not null default 0,
  lot_sqft        int not null default 0,
  year_built      int,
  condition       text not null default 'average'
    check (condition in ('poor','fair','average','good','excellent')),

  -- Sale details
  sale_price      int not null,
  sale_date       date not null,
  days_on_market  int,
  list_price      int,

  -- Adjustments (agent-editable, in dollars)
  adj_sqft        int not null default 0,
  adj_beds        int not null default 0,
  adj_baths       int not null default 0,
  adj_lot         int not null default 0,
  adj_age         int not null default 0,
  adj_condition   int not null default 0,
  adj_other       int not null default 0,
  adj_other_note  text,

  -- Computed (sale_price + all adjustments)
  adjusted_price  int,

  -- Display
  photo_url       text,
  notes           text,
  is_excluded     boolean not null default false,

  -- Sort order in the CMA
  sort_order      int not null default 0,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index comps_cma_id_idx on comps(cma_id);

-- ============================================================
-- BRANDING ASSETS (per brokerage)
-- ============================================================
create table branding_assets (
  id              uuid primary key default uuid_generate_v4(),
  brokerage_id    uuid not null references brokerages(id) on delete cascade,
  asset_type      text not null check (asset_type in ('logo','watermark','cover_photo')),
  storage_path    text not null,
  public_url      text not null,
  created_at      timestamptz not null default now(),
  unique (brokerage_id, asset_type)
);

-- ============================================================
-- NARRATIVE TEMPLATES
-- Agents save tone/style preferences for reuse
-- ============================================================
create table narrative_templates (
  id              uuid primary key default uuid_generate_v4(),
  brokerage_id    uuid not null references brokerages(id) on delete cascade,
  created_by      uuid not null references profiles(id) on delete cascade,
  name            text not null,
  tone            text not null check (tone in ('confident','consultative','data-heavy')),
  custom_instructions text,   -- additional guidance for the AI
  is_default      boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ============================================================
-- SUBSCRIPTIONS (mirror of Stripe events for fast reads)
-- ============================================================
create table subscription_events (
  id                  uuid primary key default uuid_generate_v4(),
  brokerage_id        uuid references brokerages(id) on delete set null,
  stripe_event_id     text unique not null,
  event_type          text not null,
  payload             jsonb not null default '{}',
  processed_at        timestamptz not null default now()
);

-- ============================================================
-- UPDATED_AT trigger (applies to any table)
-- ============================================================
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_brokerages_updated_at before update on brokerages
  for each row execute procedure set_updated_at();
create trigger set_profiles_updated_at before update on profiles
  for each row execute procedure set_updated_at();
create trigger set_cmas_updated_at before update on cmas
  for each row execute procedure set_updated_at();
create trigger set_comps_updated_at before update on comps
  for each row execute procedure set_updated_at();
create trigger set_narrative_templates_updated_at before update on narrative_templates
  for each row execute procedure set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table brokerages enable row level security;
alter table profiles enable row level security;
alter table cmas enable row level security;
alter table comps enable row level security;
alter table branding_assets enable row level security;
alter table narrative_templates enable row level security;
alter table subscription_events enable row level security;

-- Helper: get the caller's brokerage_id without a second lookup
create or replace function my_brokerage_id()
returns uuid language sql security definer stable as $$
  select brokerage_id from profiles where id = auth.uid()
$$;

-- Brokerages: members see their own
create policy "brokerage_members" on brokerages for all
  using (id = my_brokerage_id());

-- Profiles: members of same brokerage
create policy "profile_same_brokerage" on profiles for select
  using (brokerage_id = my_brokerage_id());
create policy "profile_self_write" on profiles for all
  using (id = auth.uid());

-- CMAs: agents see their brokerage's CMAs
create policy "cma_brokerage_read" on cmas for select
  using (brokerage_id = my_brokerage_id());
create policy "cma_agent_write" on cmas for insert with check
  (agent_id = auth.uid() and brokerage_id = my_brokerage_id());
create policy "cma_agent_update" on cmas for update
  using (agent_id = auth.uid() or
    exists (select 1 from profiles where id = auth.uid() and role in ('admin','owner') and brokerage_id = my_brokerage_id()));
create policy "cma_agent_delete" on cmas for delete
  using (agent_id = auth.uid() or
    exists (select 1 from profiles where id = auth.uid() and role in ('admin','owner') and brokerage_id = my_brokerage_id()));

-- Comps: same as their parent CMA
create policy "comps_via_cma" on comps for all
  using (exists (select 1 from cmas where cmas.id = comps.cma_id and cmas.brokerage_id = my_brokerage_id()));

-- Branding assets: brokerage members
create policy "branding_brokerage" on branding_assets for all
  using (brokerage_id = my_brokerage_id());

-- Narrative templates: brokerage members
create policy "templates_brokerage" on narrative_templates for all
  using (brokerage_id = my_brokerage_id());

-- Subscription events: brokerage admins only
create policy "sub_events_admin" on subscription_events for select
  using (brokerage_id = my_brokerage_id() and
    exists (select 1 from profiles where id = auth.uid() and role in ('admin','owner')));

-- ============================================================
-- Storage buckets (run separately in Supabase Storage UI or via API)
-- ============================================================
-- Create bucket: "assets"  (public: false, file size limit: 10MB)
-- Create bucket: "pdfs"    (public: false, file size limit: 50MB)
-- Storage policies are set via the Supabase dashboard.
