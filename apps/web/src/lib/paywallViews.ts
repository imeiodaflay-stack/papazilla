/**
 * Registra que a tela de assinatura (paywall) abriu, para o painel de
 * performance (tabela `paywall_views`). Melhor esforço: se falhar, a pessoa
 * não percebe nada.
 */
import { isSupabaseConfigured } from './env.js';
import { supabase } from './supabase.js';
import { getUserId } from './session.js';
import { hasCookedOnce, hasUsedFreeRecipe } from './access.js';
import { getSubscription, hasActiveAccess } from './subscription.js';

export function recordPaywallView(returnTo: string | undefined): void {
  const userId = getUserId();
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const stage = hasActiveAccess(getSubscription())
    ? 'paid'
    : hasUsedFreeRecipe() ? (hasCookedOnce() ? 'cooked' : 'free_used') : 'new';
  void supabase.from('paywall_views')
    .insert({ user_id: userId, return_to: returnTo?.slice(0, 80) ?? null, stage })
    .then(({ error }) => {
      if (error) console.error('[paywallViews] Falha ao registrar a visualização', error);
    });
}
