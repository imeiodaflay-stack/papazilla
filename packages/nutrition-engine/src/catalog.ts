import type { CatalogItem } from './types.js';

/**
 * Catálogo de ingredientes — port fiel de `calculadora-an-cozida.html`,
 * ampliado em 2026-12-01 com a lista enviada por Flay (cortes, peixes, ovos,
 * vísceras glandulares, folhas, leguminosas e outros), com seções para a tela
 * e orientações (`guidance`) que viram notas na receita.
 * `id` preservado do original para rastreabilidade com o protótipo e a calculadora.
 *
 * Vísceras musculares (moela, coração, pulmão, bucho, língua) ficam no grupo de
 * PROTEÍNA, como no motor original. `ORGANS` são só as vísceras glandulares.
 */

// ---- Orientações compartilhadas (Flay, 2026-12-01) ----
// Viram uma nota na receita quando algum item com a mesma orientação é escolhido.

const FATTY_CUTS = {
  code: 'FATTY_CUTS',
  text:
    'Cortes mais gordurosos (acém, paleta, coxa e sobrecoxa de frango, pernil): retire toda a gordura ' +
    'e a pele visíveis antes de cozinhar.',
} as const;

const FISH_BONES = {
  code: 'FISH_BONES',
  text: 'Peixes: cuidado com as espinhas. Retire todas antes de servir.',
} as const;

const OILY_FISH = {
  code: 'OILY_FISH',
  text:
    'Sardinha, cavala, manjuba, arenque e anchova são uma boa opção uma vez por semana, ' +
    'em menor quantidade.',
} as const;

const LARGE_FISH = {
  code: 'LARGE_FISH',
  text:
    'Atum: peixes marinhos carnívoros de grande porte acumulam metais pesados. ' +
    'Restrinja a uma vez por mês.',
} as const;

const EGGS = {
  code: 'EGGS_FREQUENCY',
  text: 'Ovos: a recomendação é oferecer duas vezes por semana.',
} as const;

const MUSHROOMS = {
  code: 'MUSHROOMS',
  text: 'Cogumelos: sempre cozidos e até 5% da receita.',
} as const;

const GAS_LEAVES = {
  code: 'GAS_VEGETABLES',
  text: 'Repolho: é seguro, mas em excesso pode causar gases e desconforto abdominal pela fermentação.',
} as const;

const FISH_HINT = 'Cuidado com espinhas';
const OILY_FISH_HINT = '1x por semana, em menor quantidade';
const FATTY_HINT = 'Mais gorduroso · tire a gordura';
const RARE_HINT = 'Difícil de encontrar';
const EGG_HINT = '2x por semana';

export const PROTEINS: readonly CatalogItem[] = [
  // Frango
  { id: 'frango_peito', label: 'Peito de frango', common: true, rawGroup: 'carne', section: 'Frango' },
  {
    id: 'frango_coxa',
    label: 'Coxa/sobrecoxa de frango (desossada, sem pele)',
    common: true,
    rawGroup: 'carne',
    section: 'Frango',
    hint: FATTY_HINT,
    guidance: FATTY_CUTS,
  },
  { id: 'frango_moela', label: 'Moela de frango', common: true, muscularOrgan: true, rawGroup: 'carne', section: 'Frango' },
  { id: 'frango_coracao', label: 'Coração de frango', common: true, muscularOrgan: true, rawGroup: 'carne', section: 'Frango' },
  // Boi
  { id: 'boi_musculo', label: 'Músculo bovino', common: true, rawGroup: 'carne', section: 'Boi' },
  { id: 'boi_lagarto', label: 'Lagarto bovino', common: true, rawGroup: 'carne', section: 'Boi' },
  { id: 'boi_patinho', label: 'Patinho bovino', common: true, rawGroup: 'carne', section: 'Boi' },
  { id: 'boi_coxao', label: 'Coxão (mole ou duro) bovino', common: true, rawGroup: 'carne', section: 'Boi' },
  { id: 'boi_acem', label: 'Acém bovino', common: false, rawGroup: 'carne', section: 'Boi', hint: FATTY_HINT, guidance: FATTY_CUTS },
  { id: 'boi_paleta', label: 'Paleta bovina', common: false, rawGroup: 'carne', section: 'Boi', hint: FATTY_HINT, guidance: FATTY_CUTS },
  { id: 'boi_pulmao', label: 'Pulmão bovino', common: true, muscularOrgan: true, rawGroup: 'carne', section: 'Boi' },
  { id: 'boi_coracao', label: 'Coração bovino', common: true, muscularOrgan: true, rawGroup: 'carne', section: 'Boi' },
  { id: 'boi_bucho', label: 'Bucho bovino (dobradinha)', common: true, muscularOrgan: true, rawGroup: 'carne', section: 'Boi' },
  {
    id: 'boi_lingua',
    label: 'Língua bovina',
    common: true,
    muscularOrgan: true,
    highFat: true,
    rawGroup: 'carne',
    section: 'Boi',
  },
  // Porco
  { id: 'porco_lombo', label: 'Lombo suíno', common: true, rawGroup: 'carne', section: 'Porco' },
  { id: 'porco_file', label: 'Filé mignon suíno', common: true, rawGroup: 'carne', section: 'Porco' },
  { id: 'porco_pernil', label: 'Pernil suíno', common: false, rawGroup: 'carne', section: 'Porco', hint: FATTY_HINT, guidance: FATTY_CUTS },
  { id: 'porco_pulmao', label: 'Pulmão suíno (bofe)', common: true, muscularOrgan: true, rawGroup: 'carne', section: 'Porco' },
  { id: 'porco_coracao', label: 'Coração suíno', common: true, muscularOrgan: true, rawGroup: 'carne', section: 'Porco' },
  // Ovos e outras carnes
  { id: 'ovo', label: 'Ovo de galinha', common: false, rawGroup: 'ovo', section: 'Ovos e outras carnes', hint: EGG_HINT, guidance: EGGS },
  { id: 'ovo_pata', label: 'Ovo de pata', common: false, rawGroup: 'ovo', section: 'Ovos e outras carnes', hint: EGG_HINT, guidance: EGGS },
  { id: 'ovo_codorna', label: 'Ovo de codorna', common: false, rawGroup: 'ovo', section: 'Ovos e outras carnes', hint: EGG_HINT, guidance: EGGS },
  { id: 'peru', label: 'Peru', common: false, rawGroup: 'carne', section: 'Ovos e outras carnes' },
  { id: 'codorna', label: 'Codorna', common: false, rawGroup: 'carne', section: 'Ovos e outras carnes' },
  { id: 'coelho', label: 'Coelho', common: false, rawGroup: 'carne', section: 'Ovos e outras carnes' },
  { id: 'cabrito', label: 'Cabrito', common: false, rawGroup: 'carne', section: 'Ovos e outras carnes' },
  { id: 'cordeiro', label: 'Cordeiro', common: false, rawGroup: 'carne', section: 'Ovos e outras carnes' },
  { id: 'ra', label: 'Rã', common: false, rawGroup: 'carne', section: 'Ovos e outras carnes' },
  // Peixes
  {
    id: 'peixe',
    label: 'Peixe pequeno com espinha (ex. sardinha)',
    common: true,
    rawGroup: 'carne',
    section: 'Peixes',
    hint: OILY_FISH_HINT,
    guidance: OILY_FISH,
  },
  { id: 'peixe_cavala', label: 'Cavala (cavalinha)', common: false, rawGroup: 'carne', section: 'Peixes', hint: OILY_FISH_HINT, guidance: OILY_FISH },
  { id: 'peixe_manjuba', label: 'Manjuba', common: false, rawGroup: 'carne', section: 'Peixes', hint: OILY_FISH_HINT, guidance: OILY_FISH },
  { id: 'peixe_arenque', label: 'Arenque', common: false, rawGroup: 'carne', section: 'Peixes', hint: OILY_FISH_HINT, guidance: OILY_FISH },
  { id: 'peixe_anchova', label: 'Anchova', common: false, rawGroup: 'carne', section: 'Peixes', hint: OILY_FISH_HINT, guidance: OILY_FISH },
  { id: 'peixe_tilapia', label: 'Tilápia (saint peter)', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_merluza', label: 'Merluza (polaca do Alasca)', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_pescada', label: 'Pescada', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_salmao', label: 'Salmão', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_truta', label: 'Truta', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_bacalhau', label: 'Bacalhau fresco (não o salgado)', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_trilha', label: 'Trilha', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_porquinho', label: 'Peixe porquinho', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_tambaqui', label: 'Tambaqui', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_linguado', label: 'Linguado', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_abadejo', label: 'Abadejo', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_robalo', label: 'Robalo', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_namorado', label: 'Namorado', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_corvina', label: 'Corvina', common: false, rawGroup: 'carne', section: 'Peixes', hint: FISH_HINT, guidance: FISH_BONES },
  { id: 'peixe_atum', label: 'Atum', common: false, rawGroup: 'carne', section: 'Peixes', hint: 'No máximo 1x por mês', guidance: LARGE_FISH },
];

export const ORGANS: readonly CatalogItem[] = [
  { id: 'figado_bovino', label: 'Fígado bovino', common: true, rawGroup: 'viscera' },
  { id: 'figado_frango', label: 'Fígado de frango', common: true, rawGroup: 'viscera' },
  { id: 'figado_suino', label: 'Fígado suíno', common: false, rawGroup: 'viscera' },
  { id: 'rim_bovino', label: 'Rim bovino', common: true, rawGroup: 'viscera' },
  { id: 'rim_suino', label: 'Rim suíno', common: false, rawGroup: 'viscera' },
  { id: 'baco_bovino', label: 'Baço bovino (passarinha)', common: true, rawGroup: 'viscera' },
  { id: 'baco_suino', label: 'Baço suíno', common: false, rawGroup: 'viscera' },
  { id: 'miolo', label: 'Cérebro (miolo)', common: false, rawGroup: 'viscera' },
  { id: 'timo', label: 'Timo', common: false, rawGroup: 'viscera', hint: RARE_HINT },
  { id: 'ubere', label: 'Úbere', common: false, rawGroup: 'viscera', hint: RARE_HINT },
  { id: 'testiculos', label: 'Testículos', common: false, rawGroup: 'viscera', hint: RARE_HINT },
  { id: 'pancreas', label: 'Pâncreas', common: false, rawGroup: 'viscera', hint: RARE_HINT },
];

export const CARBS: readonly CatalogItem[] = [
  // Raízes e tubérculos
  { id: 'batata_doce', label: 'Batata-doce (roxa ou branca)', common: true, rawGroup: 'tuberculo', section: 'Raízes e tubérculos', note: '⭐ Muito comum · Boa fonte de amido e fibra' },
  { id: 'mandioquinha', label: 'Mandioquinha (batata-baroa)', common: false, rawGroup: 'tuberculo', section: 'Raízes e tubérculos' },
  { id: 'inhame', label: 'Inhame', common: false, rawGroup: 'tuberculo', section: 'Raízes e tubérculos', note: 'Comum · Cozido' },
  { id: 'cara', label: 'Cará', common: false, rawGroup: 'tuberculo', section: 'Raízes e tubérculos', note: 'Comum · Cozido' },
  {
    id: 'mandioca',
    label: 'Mandioca (aipim/macaxeira)',
    common: false,
    rawGroup: 'tuberculo',
    section: 'Raízes e tubérculos',
    note: 'Comum · Só bem cozida e corretamente preparada',
  },
  { id: 'batata_yacon', label: 'Batata yacón', common: false, rawGroup: 'tuberculo', section: 'Raízes e tubérculos' },
  { id: 'batata_inglesa', label: 'Batata inglesa', common: true, rawGroup: 'tuberculo', section: 'Raízes e tubérculos', note: '⭐ Muito comum · Sempre cozida' },
  // Grãos (milho, fubá/polenta e trigo-sarraceno retirados por Flay em 2026-12-01)
  { id: 'arroz_branco', label: 'Arroz branco', common: true, rawGroup: 'grao', section: 'Grãos', note: '⭐ Muito comum · Fácil digestão, sabor neutro' },
  {
    id: 'arroz_integral',
    label: 'Arroz integral',
    common: false,
    rawGroup: 'grao',
    section: 'Grãos',
    note: '⭐ Comum · Mais fibra; nem sempre ideal para cães sensíveis',
  },
  { id: 'arroz_parboilizado', label: 'Arroz parboilizado', common: false, rawGroup: 'grao', section: 'Grãos' },
  {
    id: 'aveia',
    label: 'Aveia em flocos',
    common: true,
    rawGroup: 'grao',
    section: 'Grãos',
    hint: 'Sempre cozida',
    note: '⭐ Muito comum · Boa fonte de fibra solúvel; oferecer cozida',
  },
  { id: 'quinoa', label: 'Quinoa', common: false, rawGroup: 'grao', section: 'Grãos', note: 'Boa opção · Cozida e bem lavada' },
  { id: 'painco', label: 'Painço', common: false, rawGroup: 'grao', section: 'Grãos' },
  { id: 'cevada', label: 'Cevadinha', common: false, rawGroup: 'grao', section: 'Grãos', note: 'Boa opção · Cozida' },
  {
    id: 'macarrao_simples',
    label: 'Macarrão simples',
    common: false,
    rawGroup: 'grao',
    section: 'Grãos',
    note: 'Permitido · Menos interessante nutricionalmente; sem molho/temperos',
  },
  // Leguminosas: usam o fator cru/cozido dos grãos como aproximação (ver handover 2026-12-01).
  { id: 'lentilha', label: 'Lentilha', common: false, rawGroup: 'grao', section: 'Leguminosas' },
  { id: 'ervilha', label: 'Ervilha', common: false, rawGroup: 'grao', section: 'Leguminosas' },
  { id: 'grao_de_bico', label: 'Grão-de-bico', common: false, rawGroup: 'grao', section: 'Leguminosas' },
];

export const VEGETABLES: readonly CatalogItem[] = [
  // Legumes
  { id: 'abobora', label: 'Abóbora (qualquer tipo)', common: true, vegLoosens: true, rawGroup: 'legume', section: 'Legumes' },
  { id: 'cenoura', label: 'Cenoura', common: true, rawGroup: 'legume', section: 'Legumes' },
  { id: 'abobrinha', label: 'Abobrinha', common: true, rawGroup: 'legume', section: 'Legumes' },
  { id: 'chuchu', label: 'Chuchu', common: true, rawGroup: 'legume', section: 'Legumes', hint: 'Não precisa descascar' },
  { id: 'vagem', label: 'Vagem (macarrão ou holandesa)', common: true, rawGroup: 'legume', section: 'Legumes' },
  { id: 'brocolis', label: 'Brócolis', common: false, rawGroup: 'legume', section: 'Legumes' },
  { id: 'couveflor', label: 'Couve-flor', common: false, rawGroup: 'legume', section: 'Legumes' },
  { id: 'beterraba', label: 'Beterraba', common: false, rawGroup: 'legume', section: 'Legumes' },
  { id: 'pepino', label: 'Pepino', common: false, rawGroup: 'legume', section: 'Legumes' },
  { id: 'pimentao', label: 'Pimentão', common: false, rawGroup: 'legume', section: 'Legumes', hint: 'Vermelho ou amarelo, sem sementes' },
  { id: 'tomate', label: 'Tomate', common: false, rawGroup: 'legume', section: 'Legumes' },
  { id: 'repolho', label: 'Repolho (verde ou roxo)', common: false, rawGroup: 'legume', section: 'Legumes', hint: 'Em excesso causa gases', guidance: GAS_LEAVES },
  { id: 'ervilha_torta', label: 'Ervilha-torta', common: false, rawGroup: 'legume', section: 'Legumes' },
  { id: 'aspargo', label: 'Aspargo', common: false, rawGroup: 'legume', section: 'Legumes' },
  { id: 'alcachofra', label: 'Alcachofra', common: false, rawGroup: 'legume', section: 'Legumes' },
  { id: 'palmito', label: 'Palmito pupunha ou açaí', common: false, rawGroup: 'legume', section: 'Legumes' },
  { id: 'aipo', label: 'Aipo/salsão (talos)', common: false, rawGroup: 'legume', section: 'Legumes' },
  { id: 'nabo', label: 'Nabo', common: false, rawGroup: 'legume', section: 'Legumes' },
  { id: 'maxixe', label: 'Maxixe', common: false, rawGroup: 'legume', section: 'Legumes' },
  { id: 'quiabo', label: 'Quiabo', common: false, vegLoosens: true, rawGroup: 'legume', section: 'Legumes' },
  { id: 'berinjela', label: 'Berinjela', common: false, vegLoosens: true, rawGroup: 'legume', section: 'Legumes' },
  { id: 'jilo', label: 'Jiló', common: false, vegLoosens: true, rawGroup: 'legume', section: 'Legumes' },
  // Folhas
  { id: 'couve', label: 'Couve-manteiga', common: false, rawGroup: 'folhosa', section: 'Folhas' },
  { id: 'agriao', label: 'Agrião', common: false, rawGroup: 'folhosa', section: 'Folhas' },
  { id: 'rucula', label: 'Rúcula', common: false, rawGroup: 'folhosa', section: 'Folhas' },
  { id: 'alface', label: 'Alface (crespa, lisa, americana ou romana)', common: false, rawGroup: 'folhosa', section: 'Folhas' },
  { id: 'acelga', label: 'Acelga', common: false, rawGroup: 'folhosa', section: 'Folhas' },
  { id: 'catalonia', label: 'Catalônia', common: false, rawGroup: 'folhosa', section: 'Folhas' },
  { id: 'chicoria', label: 'Chicória', common: false, rawGroup: 'folhosa', section: 'Folhas' },
  { id: 'escarola', label: 'Escarola', common: false, rawGroup: 'folhosa', section: 'Folhas' },
  { id: 'almeirao', label: 'Almeirão', common: false, rawGroup: 'folhosa', section: 'Folhas' },
  { id: 'folha_beterraba', label: 'Folhas de beterraba', common: false, rawGroup: 'folhosa', section: 'Folhas', hint: 'Bem higienizadas' },
  { id: 'folha_cenoura', label: 'Folhas de cenoura', common: false, rawGroup: 'folhosa', section: 'Folhas', hint: 'Bem higienizadas' },
  { id: 'espinafre', label: 'Espinafre', common: false, vegAlert: true, rawGroup: 'folhosa', section: 'Folhas' },
  // Brotos e cogumelos
  { id: 'brotos', label: 'Brotos germinados (alfafa, trevo, feijão ou brócolis)', common: false, rawGroup: 'legume', section: 'Brotos e cogumelos' },
  { id: 'cogumelos', label: 'Cogumelos', common: false, rawGroup: 'legume', section: 'Brotos e cogumelos', hint: 'Sempre cozidos · até 5%', guidance: MUSHROOMS },
];

/** Ervas e especiarias — 100% opcionais, não entram no cálculo de gramas. */
export const HERBS: readonly CatalogItem[] = [
  { id: 'salsinha', label: 'Salsinha', common: true, sourced: true },
  { id: 'alecrim', label: 'Alecrim', common: true, sourced: true },
  { id: 'tomilho', label: 'Tomilho', common: true, sourced: true },
  { id: 'oregano', label: 'Orégano', common: true, sourced: true },
  { id: 'dill', label: 'Dill / Endro', common: true, sourced: true },
  { id: 'manjericao', label: 'Manjericão', common: true, sourced: true },
  { id: 'salvia', label: 'Sálvia', common: true, sourced: true },
  { id: 'hortela', label: 'Hortelã', common: true, sourced: true },
  { id: 'canela', label: 'Canela', common: false, sourced: false },
  { id: 'acafrao', label: 'Açafrão-da-terra (cúrcuma)', common: false, sourced: false },
  { id: 'gengibre', label: 'Gengibre fresco ralado', common: false, sourced: false },
];

const ALL_ITEMS: readonly CatalogItem[] = [
  ...PROTEINS,
  ...ORGANS,
  ...CARBS,
  ...VEGETABLES,
  ...HERBS,
];

const BY_ID = new Map<string, CatalogItem>(ALL_ITEMS.map((it) => [it.id, it]));

export function findItem(id: string): CatalogItem | undefined {
  return BY_ID.get(id);
}

export const CATALOG = {
  proteins: PROTEINS,
  organs: ORGANS,
  carbs: CARBS,
  vegetables: VEGETABLES,
  herbs: HERBS,
} as const;
