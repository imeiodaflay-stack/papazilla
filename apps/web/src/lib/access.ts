/**
 * Acesso às receitas no app. A regra em si fica em `recipeAccessRule.ts`
 * (a mesma que a API aplica); aqui só se juntam os fatos já carregados em
 * memória por `session.ts` (assinatura, receitas e fornalhas), de forma
 * síncrona, como as demais leituras das telas.
 */
import { listFornalhas } from './fornalhaStore.js';
import { listRecipes } from './recipeRepository.js';
import { hasFreeRecipeGrant } from './freeRecipeGrant.js';
import { getSubscription, hasActiveAccess } from './subscription.js';
import { canStartFornalha as canStartFornalhaRule, decideRecipeAccess, type RecipeAccessMode } from './recipeAccessRule.js';

export type { RecipeAccessMode } from './recipeAccessRule.js';

function isPaid(): boolean {
  return hasActiveAccess(getSubscription());
}

/** Primeira fornada pronta: fornalha guardada no estoque (ou já encerrada) ou preparo registrado. */
export function hasCookedOnce(): boolean {
  return listFornalhas().some((f) => f.stage === 'stocked' || f.stage === 'done') ||
    listRecipes().some((recipe) => recipe.cookLogs.length > 0);
}

/** 'paid', 'free' (receita grátis ainda não gerada) ou 'locked'. */
export function recipeAccess(): RecipeAccessMode {
  return decideRecipeAccess({ paid: isPaid(), recipeCount: listRecipes().length + (hasFreeRecipeGrant() ? 1 : 0) });
}

/** Pode gerar uma receita nova ou ajustar uma existente agora. */
export function canCreateRecipe(): boolean {
  return recipeAccess() !== 'locked';
}

/** Pode começar uma fornalha com uma receita já salva ("Usar na próxima fornalha"). */
export function canStartFornalha(): boolean {
  return canStartFornalhaRule({ paid: isPaid(), cooked: hasCookedOnce() });
}

/** Refeições Originals seguem a receita grátis; petiscos são só para assinantes. */
export function canOpenOriginal(kind: 'meal' | 'treat'): boolean {
  return kind === 'treat' ? isPaid() : canCreateRecipe();
}

/** Sem assinatura e com a receita grátis já gerada (para o texto do paywall). */
export function hasUsedFreeRecipe(): boolean {
  return !isPaid() && (listRecipes().length > 0 || hasFreeRecipeGrant());
}
