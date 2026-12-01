import { describe, expect, it } from 'vitest';
import { FREE_RECIPE_LIMIT, canStartFornalha, decideRecipeAccess } from '../apps/web/src/lib/recipeAccessRule.js';

describe('primeira receita grátis', () => {
  it('assinante sempre tem acesso completo', () => {
    expect(decideRecipeAccess({ paid: true, recipeCount: 12 })).toBe('paid');
    expect(canStartFornalha({ paid: true, cooked: true })).toBe(true);
  });

  it('sem assinatura, libera só a geração da primeira receita', () => {
    expect(FREE_RECIPE_LIMIT).toBe(1);
    expect(decideRecipeAccess({ paid: false, recipeCount: 0 })).toBe('free');
    expect(decideRecipeAccess({ paid: false, recipeCount: 1 })).toBe('locked');
  });

  it('a receita grátis serve para a primeira fornalha, não para recozinhar', () => {
    expect(canStartFornalha({ paid: false, cooked: false })).toBe(true);
    expect(canStartFornalha({ paid: false, cooked: true })).toBe(false);
  });
});
