import { useState } from 'react';
import type { CatalogItem } from '@papazilla/nutrition-engine';
import { isFavoriteIngredient, listFavoriteIngredients, toggleFavoriteIngredient } from '../lib/favoriteIngredients.js';

/** Pequenas notas por ingrediente — só os alertas que já existem no catálogo do motor. */
function ingredientHint(item: CatalogItem): string | undefined {
  if (item.hint) return item.hint;
  if (item.id === 'peixe') return 'Fonte de ômega-3';
  if (item.highFat) return 'Alto teor de gordura';
  if (item.muscularOrgan) return 'Víscera muscular';
  if (item.vegAlert) return 'Atenção aos oxalatos';
  if (item.vegLoosens) return 'Máx. 5% dos vegetais';
  return undefined;
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M12 3.2l2.62 5.31 5.86.85-4.24 4.13 1 5.84L12 16.58l-5.24 2.75 1-5.84-4.24-4.13 5.86-.85L12 3.2z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Grade de seleção múltipla de ingredientes — fiel à tela de receita de
 * `papazilla-prototype`, com estrela para favoritar (Flay, 2026-12-01).
 *
 * Favoritos aparecem primeiro, num grupo próprio. A ordem é calculada quando a
 * tela abre e não muda enquanto a pessoa toca nas estrelas: um card que pula
 * de lugar debaixo do dedo faz errar o toque. A nova ordem vale na próxima vez.
 */
export function IngredientPicker({
  items,
  selected,
  onToggle,
}: {
  items: readonly CatalogItem[];
  selected: Set<string>;
  onToggle: (id: string) => void;
}) {
  const [favoriteIdsAtOpen] = useState(() => new Set(listFavoriteIngredients()));
  const [, setVersion] = useState(0);
  const pinned = items.filter((item) => favoriteIdsAtOpen.has(item.id));
  const others = items.filter((item) => !favoriteIdsAtOpen.has(item.id));
  const hasAnyFavorite = items.some((item) => isFavoriteIngredient(item.id));

  function toggleFavorite(id: string) {
    toggleFavoriteIngredient(id);
    setVersion((v) => v + 1);
  }

  function renderGrid(list: readonly CatalogItem[]) {
    return (
      <div className="ingredient-grid">
        {list.map((item) => {
          const isSelected = selected.has(item.id);
          const isFavorite = isFavoriteIngredient(item.id);
          const hint = ingredientHint(item);
          return (
            <div key={item.id} className="ingredient-item">
              <button
                type="button"
                className={`ingredient-card${isSelected ? ' is-selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => onToggle(item.id)}
              >
                <strong>{item.label}</strong>
                {hint ? <small>{hint}</small> : null}
                <i aria-hidden="true">✓</i>
              </button>
              <button
                type="button"
                className={`ingredient-fav${isFavorite ? ' is-favorite' : ''}`}
                aria-pressed={isFavorite}
                aria-label={isFavorite ? `Tirar ${item.label} dos favoritos` : `Favoritar ${item.label}`}
                onClick={() => toggleFavorite(item.id)}
              >
                <StarIcon filled={isFavorite} />
              </button>
            </div>
          );
        })}
      </div>
    );
  }

  /** Agrupa pelas seções do catálogo (Frango, Peixes, Folhas…), na ordem do catálogo. */
  function renderSections(list: readonly CatalogItem[], fallbackLabel: string | null) {
    if (!list.some((item) => item.section)) {
      return (
        <>
          {fallbackLabel ? <p className="ingredient-section-label">{fallbackLabel}</p> : null}
          {renderGrid(list)}
        </>
      );
    }
    const groups: { label: string; items: CatalogItem[] }[] = [];
    for (const item of list) {
      const label = item.section ?? 'Outros';
      const last = groups[groups.length - 1];
      if (last && last.label === label) last.items.push(item);
      else groups.push({ label, items: [item] });
    }
    return groups.map((group) => (
      <section key={group.label} aria-label={group.label}>
        <p className="ingredient-section-label">{group.label}</p>
        {renderGrid(group.items)}
      </section>
    ));
  }

  return (
    <div className="ingredient-picker">
      {pinned.length > 0 ? (
        <>
          <p className="ingredient-section-label">Seus favoritos</p>
          {renderGrid(pinned)}
          {renderSections(others, 'Todos os alimentos')}
        </>
      ) : (
        <>
          <p className="ingredient-fav-hint">
            {hasAnyFavorite
              ? 'Pronto! Seus favoritos aparecem primeiro na próxima receita.'
              : 'Toque na estrela para guardar os alimentos que você mais usa. Eles aparecem primeiro nas próximas receitas.'}
          </p>
          {renderSections(others, null)}
        </>
      )}
    </div>
  );
}
