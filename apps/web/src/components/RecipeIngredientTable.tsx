import type { RecipeGroup } from '@papazilla/nutrition-engine';
import { formatGrams } from '../lib/recipeDisplay.js';

/**
 * "O que pesar" — uma linha por ingrediente, nunca agrupada por carne/
 * carboidrato/vegetal: com mais de um item no mesmo grupo, juntar os rótulos
 * com vírgula e somar os valores com "+" numa linha só ficava confuso e
 * quebrava feio em telas estreitas. Cru e pronto viram colunas próprias em
 * vez de um texto combinado.
 *
 * Compartilhado entre o resultado do wizard (`RecipeResultCard`) e a receita
 * salva (`RecipeDetailScreen`) — fica sempre visível, nunca dentro de um
 * acordeão, porque é a informação mais acionável da receita (Flay, 2026-09).
 */
export function RecipeIngredientTable({ groups, format }: { groups: RecipeGroup[]; format: string }) {
  const rows = groups.filter((g) => g.key !== 'herbs').flatMap((g) => g.rows.map((row) => ({ ...row, groupKey: g.key })));
  const showRaw = format !== 'Quantidade dos alimentos prontos';
  const showCooked = format !== 'Quantidade dos alimentos crus';
  const columns = (showRaw ? 1 : 0) + (showCooked ? 1 : 0);
  // Ervas não têm peso: aparecem à parte, com a dose por dia (Flay, 2026-12-01).
  const herbs = groups.find((g) => g.key === 'herbs');

  return (
    <div className="ingredient-table">
      <h3>O que pesar</h3>
      {columns === 2 ? (
        <div className="ingredient-table__row ingredient-table__row--head" aria-hidden="true">
          <span />
          <small>Cru</small>
          <small>Pronto</small>
        </div>
      ) : null}
      {rows.map((row) => (
        <div key={row.id} className={`ingredient-table__row ingredient-table__row--${row.groupKey}${columns === 1 ? ' ingredient-table__row--single' : ''}`}>
          <span>{row.label}</span>
          {showRaw ? <strong>{row.rawGrams !== undefined ? `≈ ${formatGrams(row.rawGrams)}` : 'Não se aplica'}</strong> : null}
          {showCooked ? <strong>{row.cookedGrams !== undefined ? `≈ ${formatGrams(row.cookedGrams)}` : 'Não se aplica'}</strong> : null}
        </div>
      ))}
      {herbs && herbs.rows.length > 0 ? (
        <div className="ingredient-table__herbs">
          <h4>Ervas e especiarias (opcional)</h4>
          <p>Adições opcionais: use só uma pitada e fique atento às preferências do seu cão. Não entram no peso da receita.</p>
          {herbs.rows.map((row) => (
            <div key={row.id} className="ingredient-table__row ingredient-table__row--herbs ingredient-table__herb">
              <span>{row.label}</span>
              {row.note ? <small>Por dia: {row.note}</small> : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
