-- Visualizações do paywall (Flay, 2026-12-01), para o painel de performance.
-- O app grava uma linha cada vez que a tela de assinatura abre; só a própria
-- pessoa insere a sua linha e ninguém lê pelo app (o painel usa service_role).
create table if not exists public.paywall_views (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- De onde veio: 'recipe', 'papa', 'conta' ou 'original:<slug>'.
  return_to text check (return_to is null or char_length(return_to) <= 80),
  -- Momento da pessoa: 'new' (ainda não gerou a receita grátis),
  -- 'free_used' (gerou, não cozinhou), 'cooked' (já cozinhou) ou 'paid'.
  stage text not null check (stage in ('new', 'free_used', 'cooked', 'paid')),
  viewed_at timestamptz not null default now()
);

create index if not exists paywall_views_viewed_at_idx on public.paywall_views (viewed_at desc);

alter table public.paywall_views enable row level security;
drop policy if exists "paywall_views_insert_own" on public.paywall_views;
create policy "paywall_views_insert_own" on public.paywall_views
  for insert with check (auth.uid() = user_id);

revoke all on table public.paywall_views from anon;
revoke all on table public.paywall_views from authenticated;
grant insert on table public.paywall_views to authenticated;
grant select, insert, update, delete on table public.paywall_views to service_role;
