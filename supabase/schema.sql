-- ============================================================================
-- Jeeva Portfolio — Free-Tier Supabase Schema & Row-Level Security (RLS)
-- ============================================================================
-- Run this script once in the Supabase Dashboard -> SQL Editor.
-- Then create your owner account under Authentication -> Users -> Add User
-- (Email + Password) so you can sign in at /admin.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Live Availability Settings (single-row config: id = 'default')
-- ----------------------------------------------------------------------------
create table if not exists public.portfolio_settings (
  id text primary key default 'default',
  active boolean not null default true,
  statement text not null default 'Open for Software Engineering roles, freelance builds & creative product collaborations.',
  response_note text not null default 'Direct response via email, WhatsApp, or LinkedIn.',
  updated_at timestamptz not null default now()
);

insert into public.portfolio_settings (id, active, statement, response_note)
values (
  'default',
  true,
  'Open for Software Engineering roles, freelance builds & creative product collaborations.',
  'Direct response via email, WhatsApp, or LinkedIn.'
)
on conflict (id) do nothing;

alter table public.portfolio_settings enable row level security;

drop policy if exists "Public read portfolio settings" on public.portfolio_settings;
create policy "Public read portfolio settings"
  on public.portfolio_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated insert portfolio settings" on public.portfolio_settings;
create policy "Authenticated insert portfolio settings"
  on public.portfolio_settings
  for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated update portfolio settings" on public.portfolio_settings;
create policy "Authenticated update portfolio settings"
  on public.portfolio_settings
  for update
  to authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
-- 2. Client Lead History (submitted from Concierge / Contact / /api/lead)
-- ----------------------------------------------------------------------------
create table if not exists public.portfolio_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  project_type text not null default 'General Inquiry',
  timeline text not null default 'Flexible',
  details text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create index if not exists portfolio_leads_created_at_idx
  on public.portfolio_leads (created_at desc);

alter table public.portfolio_leads enable row level security;

drop policy if exists "Public insert portfolio leads" on public.portfolio_leads;
create policy "Public insert portfolio leads"
  on public.portfolio_leads
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated select portfolio leads" on public.portfolio_leads;
create policy "Authenticated select portfolio leads"
  on public.portfolio_leads
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated update portfolio leads" on public.portfolio_leads;
create policy "Authenticated update portfolio leads"
  on public.portfolio_leads
  for update
  to authenticated
  using (true)
  with check (true);
