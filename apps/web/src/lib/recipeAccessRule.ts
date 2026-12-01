/**
 * Regra de acesso às receitas (Flay, 2026-12-01): a primeira receita é grátis.
 *
 * - Quem assina tem acesso completo.
 * - Quem não assina pode gerar UMA receita (personalizada ou refeição
 *   Original). Ela é salva no momento em que a tela de receita pronta é
 *   gerada; a partir daí, receitas novas e ajustes pedem a assinatura.
 * - Com a receita grátis a pessoa faz a primeira fornalha (lista, cozinha,
 *   estoque). Recozinhar depois da primeira fornada pronta pede a assinatura.
 *   A receita continua visível só para leitura.
 * - Petiscos Originals são só para assinantes (não ficam salvos, então não
 *   dá para contar quando foram vistos).
 *
 * Funções puras, sem navegador nem Supabase: usadas pelo app (`access.ts`)
 * e pela Vercel Function `api/recipes-create.ts`, para as duas pontas
 * aplicarem exatamente a mesma regra.
 */
export type RecipeAccessMode = 'paid' | 'free' | 'locked';

export interface RecipeAccessFacts {
  /** Assinatura ativa ou cancelada ainda dentro do período pago. */
  paid: boolean;
  /** Receitas geradas pela conta: as salvas e, se houver, a marca de receita grátis já usada. */
  recipeCount: number;
}

/** Quantas receitas a conta sem assinatura pode gerar. */
export const FREE_RECIPE_LIMIT = 1;

/** Pode gerar uma receita nova (inclui ajustar, que gera outra receita)? */
export function decideRecipeAccess(facts: RecipeAccessFacts): RecipeAccessMode {
  if (facts.paid) return 'paid';
  return facts.recipeCount < FREE_RECIPE_LIMIT ? 'free' : 'locked';
}

/** Pode começar uma fornalha com uma receita já salva? Sem assinatura, só até a primeira fornada pronta. */
export function canStartFornalha(facts: { paid: boolean; cooked: boolean }): boolean {
  return facts.paid || !facts.cooked;
}

export const LOCKED_RECIPE_MESSAGE = 'Sua receita grátis já foi gerada. Assine o Papazilla para criar novas receitas e ajustar as que você tem.';
