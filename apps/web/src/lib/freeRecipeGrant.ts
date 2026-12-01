/**
 * Marca de "receita grátis já usada" da conta (tabela `free_recipe_grants`,
 * escrita só pela API). Carregada por `session.ts` junto com o resto da conta;
 * `access.ts` soma com as receitas salvas para que excluir a receita não
 * libere outra grátis. Sem Supabase, vale só a contagem local de receitas.
 */
import { isSupabaseConfigured } from './env.js';
import { supabase } from './supabase.js';

let used = false;

export async function loadFreeRecipeGrantForOwner(userId: string | null): Promise<void> {
  used = false;
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const { data, error } = await supabase
    .from('free_recipe_grants')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) {
    console.error('[freeRecipeGrant] Falha ao carregar a receita grátis', error);
    return;
  }
  used = Boolean(data);
}

export function hasFreeRecipeGrant(): boolean {
  return used;
}

/** Chamado depois de salvar uma receita: o servidor já registrou a marca. */
export function markFreeRecipeUsed(): void {
  used = true;
}
