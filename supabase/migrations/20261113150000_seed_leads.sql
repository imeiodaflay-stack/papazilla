-- Leads de materiais gratuitos distribuídos em páginas fora do menu.
-- A escrita acontece somente pela Vercel Function com service_role; não há
-- leitura nem escrita direta pelo navegador.
create table if not exists public.seed_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  seed_slug text not null check (seed_slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  marketing_consent boolean not null check (marketing_consent = true),
  consented_at timestamptz not null default now(),
  first_requested_at timestamptz not null default now(),
  last_requested_at timestamptz not null default now(),
  source_url text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  unique (email, seed_slug)
);

alter table public.seed_leads enable row level security;
revoke all on table public.seed_leads from anon, authenticated;

create index if not exists seed_leads_slug_requested_idx
  on public.seed_leads (seed_slug, first_requested_at desc);
