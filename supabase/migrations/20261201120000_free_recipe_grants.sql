-- Primeira receita grátis (Flay, 2026-12-01). Sem assinatura, cada conta
-- gera uma receita. Contar só as receitas salvas não basta: a pessoa poderia
-- excluir a receita e gerar outra. Este registro marca que a receita grátis
-- já foi usada e só a Vercel Function `api/recipes-create.ts` (service_role)
-- escreve aqui; o app só lê a própria linha.
create table if not exists public.free_recipe_grants (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  recipe_id uuid,
  created_at timestamptz not null default now()
);

comment on table public.free_recipe_grants is
  'Receita grátis já usada pela conta. Só server-side (service_role) grava; o app só lê a própria linha.';

alter table public.free_recipe_grants enable row level security;
drop policy if exists "free_recipe_grants_select_own" on public.free_recipe_grants;
create policy "free_recipe_grants_select_own" on public.free_recipe_grants
  for select using (auth.uid() = user_id);

revoke all on table public.free_recipe_grants from anon;
revoke all on table public.free_recipe_grants from authenticated;
grant select on table public.free_recipe_grants to authenticated;
grant select, insert, update, delete on table public.free_recipe_grants to service_role;

-- Contas que já têm receita salva contam como receita grátis usada.
insert into public.free_recipe_grants (user_id, recipe_id, created_at)
select distinct on (owner_id) owner_id, id, created_at
from public.recipes
order by owner_id, created_at
on conflict (user_id) do nothing;
