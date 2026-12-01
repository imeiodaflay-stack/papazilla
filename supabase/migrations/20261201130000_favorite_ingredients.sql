-- Ingredientes favoritos (Flay, 2026-12-01). A pessoa marca com estrela os
-- alimentos que mais usa e eles aparecem primeiro nas telas de proteína,
-- carboidrato, vegetal e víscera do assistente de receita. Ficam na conta
-- para valer no app instalado e no navegador (mesmo motivo das fornalhas).
-- A política `profiles_update_own` já permite à pessoa atualizar a própria linha.
alter table public.profiles
  add column if not exists favorite_ingredients text[] not null default '{}';

alter table public.profiles
  drop constraint if exists profiles_favorite_ingredients_size;
alter table public.profiles
  add constraint profiles_favorite_ingredients_size
  check (cardinality(favorite_ingredients) <= 80);

comment on column public.profiles.favorite_ingredients is
  'IDs do catálogo do motor (ex.: frango_peito) marcados com estrela no assistente de receita.';
