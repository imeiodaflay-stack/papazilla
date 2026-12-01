/**
 * Ingredientes favoritos (estrela no assistente de receita). Ficam na conta
 * (`profiles.favorite_ingredients`) com uma cópia local, para a leitura
 * síncrona das telas, como em `petsStore.ts`. Se a coluna ainda não existir
 * no banco ou a gravação falhar, os favoritos continuam valendo no aparelho.
 */
import { isSupabaseConfigured } from './env.js';
import { supabase } from './supabase.js';

const LOCAL_KEY = 'papazilla.favoriteIngredients';
const MAX_FAVORITES = 80;

let ownerId: string | null = null;
let favorites: string[] = readLocal();

function readLocal(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function writeLocal(ids: string[]): void {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(ids));
  } catch {
    /* storage indisponível: segue só em memória */
  }
}

/** Chamada por `session.ts` a cada mudança de sessão. */
export async function loadFavoriteIngredientsForOwner(userId: string | null): Promise<void> {
  ownerId = userId;
  if (!isSupabaseConfigured || !supabase) return;
  if (!userId) {
    favorites = [];
    writeLocal([]);
    return;
  }
  const { data, error } = await supabase
    .from('profiles')
    .select('favorite_ingredients')
    .eq('id', userId)
    .maybeSingle();
  if (error) {
    console.error('[favoriteIngredients] Falha ao carregar os favoritos', error);
    return;
  }
  const remote = (data as { favorite_ingredients?: unknown } | null)?.favorite_ingredients;
  if (Array.isArray(remote) && remote.length > 0) {
    favorites = remote.filter((id): id is string => typeof id === 'string');
    writeLocal(favorites);
  } else if (favorites.length > 0) {
    // Favoritos marcados no aparelho antes da conta ter a coluna: sobem agora.
    void persist();
  }
}

export function listFavoriteIngredients(): string[] {
  return favorites;
}

export function isFavoriteIngredient(id: string): boolean {
  return favorites.includes(id);
}

async function persist(): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !ownerId) return;
  const { error } = await supabase.from('profiles')
    .update({ favorite_ingredients: favorites }).eq('id', ownerId);
  if (error) console.error('[favoriteIngredients] Falha ao salvar os favoritos', error);
}

/** Marca ou desmarca. Devolve se ficou favorito. */
export function toggleFavoriteIngredient(id: string): boolean {
  const nowFavorite = !favorites.includes(id);
  favorites = nowFavorite
    ? [...favorites, id].slice(-MAX_FAVORITES)
    : favorites.filter((item) => item !== id);
  writeLocal(favorites);
  void persist();
  return nowFavorite;
}
