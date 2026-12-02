import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import type { FormulationId, FormulationSplit, SupplementId } from '@papazilla/nutrition-engine';
import { CARBS, FORMULATIONS, HERBS, isValidCustomFormulation, MUSCULAR_ORGANS_GUIDANCE, ORGANS, PROTEINS, VEGETABLES, findItem } from '@papazilla/nutrition-engine';
import potinhoIcon from '../assets/icons/potinho.png';
import infoIcon from '../assets/icons/info.png';
import { getActivePet, getActivePetId, listPets } from '../lib/petsStore.js';
import { describePet, joinPt } from '../lib/petLabel.js';
import { recipeAccess } from '../lib/access.js';
import { derivePredominantProtein } from '../lib/engineMapping.js';
import { hasSignificantMuscleLoss } from '../lib/muscleCondition.js';
import { buildPetPlan, buildSharedRecipe } from '../lib/recipeEngine.js';
import { RecipeSaveError, saveRecipe } from '../lib/recipeRepository.js';
import { clearRecipeDraft, peekRecipeDraft, saveRecipeDraft } from '../lib/recipeDraft.js';
import {
  FORMULATION_LABELS,
  FORMULATION_ORDER,
  SUPPLEMENT_LABELS,
  SUPPLEMENT_ORDER,
  formatGrams,
  formulationSummary,
  mealsCount,
  recipeTitle,
  supplementReference,
} from '../lib/recipeDisplay.js';
import { IngredientPicker } from '../components/IngredientPicker.js';
import { RecipeResultCard } from '../components/RecipeResultCard.js';
import { RecipePetSelector } from '../components/RecipePetSelector.js';
import { useScrollAwareFooter } from '../hooks/useScrollAwareFooter.js';
import type { SavedRecipe } from '../lib/recipeRepository.js';
import { EditingBanner, FreeRecipeBanner, PencilIcon, RecipeNextActions } from '../components/FornalhaUi.js';

/**
 * Wizard da receita — fiel à tela "recipe" de `papazilla-prototype` (9 etapas:
 * matilha → proporção → proteína → carboidrato → vegetal → víscera (opcional)
 * → suplemento → dias/formato → resultado), mas com números REAIS do
 * `@papazilla/nutrition-engine` no lugar dos valores ilustrativos do protótipo.
 *
 * Diferenças conscientes do protótipo:
 * - Etapa de ervas (opcional) desde 2026-12-01, depois das vísceras; antes
 *   `selection.herbs` ficava
 *   sempre vazio.
 * - Vísceras começam SEM pré-seleção (o protótipo pré-selecionava "Fígado" mas
 *   o botão "pular" não limpava a seleção — um comportamento inconsistente do
 *   protótipo). Aqui, pular de fato resulta em vísceras vazias (soma na
 *   proteína), e o tutor escolhe ativamente se quiser incluir alguma.
 * - O controle de formato (cru/pronto/os dois) é usado de verdade na tela de
 *   resultado — no protótipo ele existia mas não alterava o texto exibido.
 * - "Cadastrar outro Monstrinho" salva um rascunho do progresso do wizard
 *   (`recipeDraft.ts`, sessionStorage) antes de ir pra anamnese; ao concluir
 *   o cadastro, volta pra cá com o rascunho recarregado e o Monstrinho novo
 *   já incluído na seleção — fiel ao "recipeStep = 0; showScreen('recipe')"
 *   do protótipo.
 * - `season` vem do país informado na Anamnese + data do servidor
 *   (`deriveSeason`, `engineMapping.ts`); sem país ou perto do equador cai em
 *   "mild" (sem ajuste). `predominantProtein` é derivada da seleção de
 *   proteínas do próprio wizard, não é uma pergunta separada (mesma regra do
 *   protótipo).
 */

const FORMAT_OPTIONS = ['Quantidade dos alimentos crus', 'Quantidade dos alimentos prontos', 'Os dois'];

const BATCH_DAY_OPTIONS = [1, 3, 7];

export function ReceitaScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const pets = listPets();
  // Acesso lido na entrada: a receita grátis é salva ao gerar a receita pronta,
  // e a tela não deve se bloquear sozinha logo depois.
  const [entryAccess] = useState(() => recipeAccess());
  const onFreeRecipe = entryAccess === 'free';
  const draft = peekRecipeDraft();
  const entryState = location.state as { editing?: boolean; petIds?: string[] } | null;
  const [editing, setEditing] = useState(() => Boolean(entryState?.editing));
  const [savedRecipe, setSavedRecipe] = useState<SavedRecipe | null>(null);

  const [step, setStep] = useState(0);
  const [selectedPetIds, setSelectedPetIds] = useState<Set<string>>(() => {
    if (draft) {
      const ids = new Set(draft.selectedPetIds);
      const activeId = getActivePetId();
      if (activeId) ids.add(activeId);
      return ids;
    }
    const fromPapa = entryState?.petIds?.filter((id) => pets.some((p) => p.id === id));
    if (fromPapa && fromPapa.length > 0) return new Set(fromPapa);
    const active = getActivePet();
    return new Set(active ? [active.id] : pets[0] ? [pets[0].id] : []);
  });
  const [formulation, setFormulation] = useState<FormulationId>(() => draft?.formulation ?? 'padrao');
  // Proporção personalizada (Flay, 2026-12-01): parte dos números da padrão.
  const [customSplit, setCustomSplit] = useState<FormulationSplit>(() => draft?.customFormulation ?? { meat: 35, organs: 5, carb: 35, vegetables: 25 });
  const [proteins, setProteins] = useState<Set<string>>(() => new Set(draft?.proteins ?? ['frango_peito']));
  const [carbs, setCarbs] = useState<Set<string>>(() => new Set(draft?.carbs ?? ['batata_doce']));
  const [vegetables, setVegetables] = useState<Set<string>>(() => new Set(draft?.vegetables ?? ['cenoura']));
  const [organs, setOrgans] = useState<Set<string>>(() => new Set(draft?.organs ?? []));
  const [herbs, setHerbs] = useState<Set<string>>(() => new Set(draft?.herbs ?? []));
  const [supplement, setSupplement] = useState<SupplementId>(() => draft?.supplement ?? 'food-dog');
  const [days, setDays] = useState(() => draft?.days ?? 7);
  const [customDaysText, setCustomDaysText] = useState('');
  const [customSelected, setCustomSelected] = useState(false);
  const [format, setFormat] = useState(() => {
    if (draft?.format) return draft.format;
    const preferred = getActivePet()?.recipeFormat;
    return preferred && FORMAT_OPTIONS.includes(preferred) ? preferred : 'Os dois';
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number>();
  const { bodyRef, dividerVisible, onBodyScroll } = useScrollAwareFooter();

  function toast(message: string) {
    window.clearTimeout(toastTimer.current);
    setToastMsg(message);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2600);
  }

  useEffect(() => {
    clearRecipeDraft();
  }, []);

  useEffect(() => {
    const state = location.state as { toast?: string } | null;
    if (state?.toast) {
      toast(state.toast);
      navigate('.', { replace: true, state: null });
    }
  }, []);

  const predominantProtein = useMemo(
    () => derivePredominantProtein([...proteins].map((id) => findItem(id)).filter((it): it is NonNullable<typeof it> => Boolean(it))),
    [proteins],
  );
  const choices = useMemo(
    () => ({
      formulation,
      customFormulation: formulation === 'personalizada' ? customSplit : undefined,
      supplement,
      predominantProtein,
    }),
    [formulation, customSplit, supplement, predominantProtein],
  );

  const selectedPets = pets.filter((p) => selectedPetIds.has(p.id));
  const petsWithMuscleLoss = selectedPets.filter(hasSignificantMuscleLoss);
  const hasSelectedMuscularOrgan = PROTEINS.some((item) => item.muscularOrgan && proteins.has(item.id));
  const petPlans = useMemo(
    () => selectedPets.map((pet) => ({ pet, plan: buildPetPlan(pet, choices) })),
    [selectedPets.map((p) => p.id).join(','), choices],
  );
  const petSelectorEntries = useMemo(
    () => pets.map((pet) => {
      const plan = buildPetPlan(pet, choices);
      return {
        pet,
        detail: `${pet.weight ? `${pet.weight} kg · ` : ''}${pet.goal || (pet.lifeStage === 'Filhote' ? 'Filhote' : 'Adulto')}`,
        amount: `${formatGrams(plan.totalGramsPerDay)} por dia · ${mealsCount(plan, pet)} refeições`,
      };
    }),
    [pets.map((pet) => `${pet.id}:${pet.updatedAt}`).join('|'), choices],
  );

  if (pets.length === 0) return <Navigate to="/zilla" replace />;
  if (entryAccess === 'locked') return <Navigate to="/assinatura" state={{ returnTo: 'recipe' }} replace />;

  const STEPS_COUNT = 10;
  const isResultStep = step === STEPS_COUNT - 1;

  function goToStep(index: number) {
    setStep(Math.max(0, Math.min(STEPS_COUNT - 1, index)));
    bodyRef.current?.scrollTo({ top: 0 });
  }

  function togglePet(id: string) {
    setSelectedPetIds((prev) => {
      if (prev.has(id) && prev.size === 1) {
        toast('Escolha pelo menos um Monstrinho para continuar.');
        return prev;
      }
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleInSet(setter: (fn: (prev: Set<string>) => Set<string>) => void, id: string) {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function pickBatchDays(value: number) {
    setDays(value);
    setCustomSelected(false);
    setCustomDaysText('');
  }

  function onCustomDaysChange(raw: string) {
    setCustomDaysText(raw);
    setCustomSelected(true);
    const n = Math.max(1, Math.min(30, Number(raw) || 1));
    setDays(n);
  }

  function goRegisterAnotherPet() {
    saveRecipeDraft({
      selectedPetIds: [...selectedPetIds],
      formulation,
      customFormulation: formulation === 'personalizada' ? customSplit : undefined,
      proteins: [...proteins],
      carbs: [...carbs],
      vegetables: [...vegetables],
      organs: [...organs],
      herbs: [...herbs],
      supplement,
      days,
      format,
    });
    navigate('/anamnese', { state: { returnTo: 'recipe' } });
  }

  const nextDisabled =
    (step === 0 && selectedPetIds.size === 0) ||
    (step === 1 && formulation === 'personalizada' && !isValidCustomFormulation(customSplit)) ||
    (step === 2 && proteins.size === 0) ||
    (step === 3 && carbs.size === 0) ||
    (step === 4 && vegetables.size === 0);

  async function onNext() {
    if (isResultStep) {
      if (!recipe || saving) return;
      setSaving(true);
      try {
        await saveRecipe({
          petIds: [...selectedPetIds], formulation, supplement,
          customFormulation: formulation === 'personalizada' ? customSplit : undefined,
          selection: { proteins: [...proteins], organs: [...organs], carbs: [...carbs], vegetables: [...vegetables], herbs: [...herbs] },
          days, format, result: recipe, petPlans,
        });
        setSaved(true);
        toast('Receita salva para futuras fornalhas!');
        window.setTimeout(() => navigate('/receitas'), 900);
      } catch (error) {
        if (error instanceof RecipeSaveError && error.status === 403) {
          toast(error.message);
          window.setTimeout(() => navigate('/assinatura', { state: { returnTo: 'recipe' } }), 900);
          return;
        }
        toast(error instanceof Error ? error.message : 'Não foi possível salvar a receita.');
      } finally {
        setSaving(false);
      }
      return;
    }
    const reachingResult = step === STEPS_COUNT - 2;
    goToStep(step + 1);
    // Receita grátis: gerar a receita pronta já a salva (ver `recipeAccessRule.ts`).
    if (reachingResult && onFreeRecipe) void ensureSaved();
  }

  async function ensureSaved(): Promise<SavedRecipe | null> {
    if (savedRecipe) return savedRecipe;
    if (!recipe) return null;
    setSaving(true);
    try {
      const created = await saveRecipe({
        petIds: [...selectedPetIds], formulation, supplement,
          customFormulation: formulation === 'personalizada' ? customSplit : undefined,
        selection: { proteins: [...proteins], organs: [...organs], carbs: [...carbs], vegetables: [...vegetables], herbs: [...herbs] },
        days, format, result: recipe, petPlans,
      });
      setSavedRecipe(created);
      setSaved(true);
      return created;
    } catch (error) {
      if (error instanceof RecipeSaveError && error.status === 403) {
        toast(error.message);
        window.setTimeout(() => navigate('/assinatura', { state: { returnTo: 'recipe' } }), 900);
        return null;
      }
      toast(error instanceof Error ? error.message : 'Não foi possível salvar a receita.');
      return null;
    } finally {
      setSaving(false);
    }
  }

  function onBack() {
    if (isResultStep && onFreeRecipe) {
      navigate('/receitas');
      return;
    }
    if (step > 0) goToStep(step - 1);
    else navigate('/papa');
  }

  const recipe = petPlans.length > 0
    ? buildSharedRecipe(
        petPlans.map((p) => p.plan),
        { proteins: [...proteins], organs: [...organs], carbs: [...carbs], vegetables: [...vegetables], herbs: [...herbs] },
        days,
      )
    : null;

  const contextLabel =
    selectedPets.length > 1
      ? `Receita de ${joinPt(selectedPets.map((p) => p.name))}`
      : selectedPets[0]
        ? `Receita ${describePet(selectedPets[0]).preposition} ${describePet(selectedPets[0]).displayName}`
        : 'Receita';

  const eyebrowByStep = [
    'A matilha à mesa',
    'Composição do potinho',
    'Base da receita',
    'Energia',
    'Cores no potinho',
    'Parte pequena, papel importante',
    'Toque final',
    'Finalização individual',
    'Sua fornalha',
    'Porção na medida',
  ];
  const titleByStep = [
    'Para quem vamos cozinhar?',
    'Qual proporção você prefere?',
    'Escolha a proteína',
    'Escolha os carboidratos',
    'Escolha os vegetais',
    'Escolha as vísceras',
    'Quer adicionar ervas?',
    'Qual suplemento você vai usar?',
    'Para quantos dias é a receita?',
    'A fornalha está pronta!',
  ];
  const introByStep = [
    'Escolha um ou mais Monstrinhos. A base pode ser preparada junta; porções e finalizadores continuam individuais.',
    'Escolha como dividir a quantidade diária entre carnes, vísceras, carboidratos e vegetais.',
    'Primeiro a proteína: é o que mais importa para alergias e digestão. Pode escolher mais de uma; a gente divide em partes iguais.',
    'Pode escolher mais de um; a gente divide em partes iguais.',
    'Pode escolher mais de um; a gente divide em partes iguais.',
    'Pode pular esta etapa. Se não usar vísceras hoje, o valor delas é somado à proteína escolhida.',
    'Passo opcional: uma pitada de ervas dá aroma e sabor. Não muda as quantidades da receita.',
    'Escolha o vitamínico-mineral que entrará nesta receita. A dose final muda conforme o produto.',
    'Quanto você vai preparar de uma vez? Se cozinha porções para a semana toda, por exemplo, escolha 7 dias. A gente multiplica as quantidades pra você.',
    'Receita pronta para a matilha.',
  ];

  let resultTitle = titleByStep[titleByStep.length - 1]!;
  let recipeIntro = introByStep[step]!;
  if (isResultStep && selectedPets.length > 0) {
    resultTitle =
      selectedPets.length > 1
        ? 'A fornalha da matilha está pronta!'
        : `A fornalha ${describePet(selectedPets[0]!).preposition} ${describePet(selectedPets[0]!).displayName} está pronta!`;
    const sharedTotal = recipe ? recipe.cookedGramsPerDay : 0;
    recipeIntro =
      selectedPets.length > 1
        ? `Receita compartilhada para ${joinPt(selectedPets.map((p) => p.name))} · ${days} ${days === 1 ? 'dia' : 'dias'} · ${formatGrams(sharedTotal)} prontos por dia.`
        : `Receita para ${days} ${days === 1 ? 'dia' : 'dias'} · ${formatGrams(sharedTotal)} prontos por dia · divididos em ${mealsCount(petPlans[0]!.plan, petPlans[0]!.pet)} refeições.`;
  }

  return (
    <div className="flow-screen recipe-flow">
      <header className="flow-header recipe-config-header">
        <button type="button" className="flow-header__back" aria-label="Fechar receita" onClick={() => navigate('/papa')}>
          ←
        </button>
        <div>
          <span className="flow-header__eyebrow">{isResultStep ? contextLabel : 'Receita personalizada'}</span>
          <strong>{isResultStep ? 'Receita pronta' : 'Configurar receita'}</strong>
        </div>
        <span className="flow-header__avatar">
          <img src={potinhoIcon} alt="" />
        </span>
      </header>

      <div className="flow-progress">
        <span style={{ width: `${((step + 1) / STEPS_COUNT) * 100}%` }} />
      </div>

      <div className="flow-body" ref={bodyRef} onScroll={onBodyScroll}>
        {editing && !isResultStep ? <EditingBanner /> : null}
        {onFreeRecipe && !savedRecipe && !saved && (step === 0 || step === STEPS_COUNT - 2) ? <FreeRecipeBanner /> : null}
        <div className={`flow-intro${step === 1 && petsWithMuscleLoss.length > 0 ? ' flow-intro--with-note' : ''}`}>
          <p className="eyebrow">{eyebrowByStep[step]}</p>
          <h1>{isResultStep ? resultTitle : titleByStep[step]}</h1>
          <p>{recipeIntro}</p>
          {isResultStep ? (
            <button type="button" className="pz-button pz-button--outline" style={{ marginTop: '0.75rem', minHeight: 40, padding: '0 0.9rem', fontSize: '0.875rem' }} onClick={() => {
              if (onFreeRecipe) { navigate('/assinatura?returnTo=recipe'); return; }
              setEditing(true); setSavedRecipe(null); setSaved(false); goToStep(0);
            }}>
              <PencilIcon size={14} /> Alterar receita
            </button>
          ) : null}
        </div>

        {step === 0 ? (
          <>
            <RecipePetSelector entries={petSelectorEntries} selectedIds={selectedPetIds} onToggle={togglePet} />
            <div className="shared-recipe-note">
              <img src={infoIcon} alt="" />
              <p>
                {selectedPets.length > 1 ? (
                  <>
                    <strong>Uma base, porções separadas</strong>Vamos somar os ingredientes e marcar quanto pertence a{' '}
                    {joinPt(selectedPets.map((p) => p.name))}.
                  </>
                ) : (
                  <>
                    <strong>Uma receita para {selectedPets[0]?.name ?? 'o Monstrinho'}</strong>Você também pode incluir outro
                    Monstrinho nesta fornalha.
                  </>
                )}
              </p>
            </div>
            <button type="button" className="add-recipe-pet" onClick={goRegisterAnotherPet}>
              <span>＋</span>
              <div>
                <strong>Cadastrar outro Monstrinho</strong>
                <small>Ele aparecerá aqui nas próximas receitas</small>
              </div>
            </button>
          </>
        ) : null}

        {step === 1 ? (
          <>
            {petsWithMuscleLoss.length > 0 ? (
              <div className="shared-recipe-note">
                <img src={infoIcon} alt="" />
                <p>
                  <strong>Musculatura pede mais proteína</strong>
                  {joinPt(petsWithMuscleLoss.map((p) => p.name))} {petsWithMuscleLoss.length > 1 ? 'mostraram' : 'mostrou'} perda de músculo moderada ou bem
                  evidente na Anamnese. "Mais proteína" ajuda a preservar massa muscular. Você decide se quer usar.
                </p>
              </div>
            ) : null}
            <p className="ingredient-section-label">Recomendações para cães saudáveis</p>
            <div className="recipe-preset-list">
              {FORMULATION_ORDER.map((id) => {
                const f = FORMULATIONS[id];
                const isSelected = formulation === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`recipe-preset-card${isSelected ? ' is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => setFormulation(id)}
                  >
                    <span>
                      {id === 'mais-proteina' && petsWithMuscleLoss.length > 0 ? (
                        <em className="pz-badge pz-badge--success">Recomendado pela musculatura</em>
                      ) : null}
                      <strong>{FORMULATION_LABELS[id]}</strong>
                      <small>{formulationSummary(id)}</small>
                    </span>
                    <i>
                      <b style={{ ['--preset-size' as string]: `${f.meat}%`, ['--preset-color' as string]: 'var(--pz-coral)' }} />
                      <b style={{ ['--preset-size' as string]: `${f.organs}%`, ['--preset-color' as string]: 'var(--pz-chocolate)' }} />
                      <b style={{ ['--preset-size' as string]: `${f.carb}%`, ['--preset-color' as string]: '#d3a038' }} />
                      <b style={{ ['--preset-size' as string]: `${f.vegetables}%`, ['--preset-color' as string]: 'var(--pz-verde)' }} />
                    </i>
                  </button>
                );
              })}
            </div>
            <div className="preset-legend">
              <span>
                <i className="is-meat" />
                Carnes
              </span>
              <span>
                <i className="is-organ" />
                Vísceras
              </span>
              <span>
                <i className="is-carb" />
                Carboidratos
              </span>
              <span>
                <i className="is-veg" />
                Vegetais
              </span>
            </div>
            <p className="ingredient-section-label">Ou defina a sua</p>
            <div className="recipe-preset-list">
              <button
                type="button"
                className={`recipe-preset-card${formulation === 'personalizada' ? ' is-selected' : ''}`}
                aria-pressed={formulation === 'personalizada'}
                onClick={() => setFormulation('personalizada')}
              >
                <span>
                  <strong>{FORMULATION_LABELS.personalizada}</strong>
                  <small>Você define a porcentagem de cada grupo.</small>
                </span>
              </button>
            </div>
            {formulation === 'personalizada' ? (
              <CustomSplitEditor value={customSplit} onChange={setCustomSplit} />
            ) : null}
          </>
        ) : null}

        {step === 2 ? (
          <>
            {hasSelectedMuscularOrgan ? (
              <div className="shared-recipe-note">
                <img src={infoIcon} alt="" />
                <p><strong>Vísceras musculares: até 1/3 das carnes</strong>{MUSCULAR_ORGANS_GUIDANCE}</p>
              </div>
            ) : null}
            <IngredientPicker items={PROTEINS} selected={proteins} onToggle={(id) => toggleInSet(setProteins, id)} />
          </>
        ) : null}
        {step === 3 ? <IngredientPicker items={CARBS} selected={carbs} onToggle={(id) => toggleInSet(setCarbs, id)} /> : null}
        {step === 4 ? (
          <>
            <IngredientPicker items={VEGETABLES} selected={vegetables} onToggle={(id) => toggleInSet(setVegetables, id)} />
          </>
        ) : null}
        {step === 5 ? (
          <>
            <IngredientPicker items={ORGANS} selected={organs} onToggle={(id) => toggleInSet(setOrgans, id)} />
            <button type="button" className="skip-card" onClick={() => { setOrgans(new Set()); goToStep(step + 1); }}>
              <span>Hoje não vou usar vísceras</span>
              <small>A porção será somada à proteína</small>
            </button>
          </>
        ) : null}

        {step === 6 ? (
          <>
            <div className="shared-recipe-note">
              <img src={infoIcon} alt="" />
              <p>
                <strong>Adições opcionais</strong>Use só uma pitada e fique atento às preferências do seu cão. A receita
                continua completa sem nenhuma erva.
              </p>
            </div>
            <IngredientPicker items={HERBS} selected={herbs} onToggle={(id) => toggleInSet(setHerbs, id)} />
            <button type="button" className="skip-card" onClick={() => { setHerbs(new Set()); goToStep(step + 1); }}>
              <span>Hoje sem ervas</span>
              <small>A receita fica completa do mesmo jeito</small>
            </button>
          </>
        ) : null}

        {step === 7 ? (
          <div className="recipe-preset-list supplement-choice-list">
            {SUPPLEMENT_ORDER.map((id) => {
              const isSelected = supplement === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`recipe-preset-card supplement-choice-card${isSelected ? ' is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => setSupplement(id)}
                >
                  <span>
                    <strong>{SUPPLEMENT_LABELS[id]}</strong>
                    <small>{supplementReference(id)}</small>
                  </span>
                </button>
              );
            })}
            <div className="shared-recipe-note supplement-choice-note">
              <img src={infoIcon} alt="" />
              <p>
                <strong>Dose calculada por pet</strong>A fase de vida de cada Monstrinho (adulto ou filhote) muda a dose final
                deste produto.
              </p>
            </div>
          </div>
        ) : null}

        {step === 8 ? (
          <>
            <div className="batch-choices">
              {BATCH_DAY_OPTIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`batch-card${!customSelected && days === d ? ' is-selected' : ''}`}
                  onClick={() => pickBatchDays(d)}
                >
                  <strong>{d}</strong>
                  <span>{d === 1 ? '1 dia' : `${d} dias`}</span>
                </button>
              ))}
            </div>
            <label className={`custom-days-field${customSelected ? ' is-selected' : ''}`}>
              <span>
                <strong>Outro período</strong>
                <small>Escolha de 1 a 30 dias</small>
              </span>
              <span className="custom-days-input">
                <input
                  type="number"
                  min={1}
                  max={30}
                  inputMode="numeric"
                  placeholder="Ex.: 14"
                  value={customDaysText}
                  onChange={(e) => onCustomDaysChange(e.target.value)}
                />
                <b>dias</b>
              </span>
            </label>
            <div className="profile-question">
              <h3>Como você gostaria de receber sua receita?</h3>
              <div className="option-stack compact-options">
                {FORMAT_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`select-card${format === opt ? ' is-selected' : ''}`}
                    onClick={() => setFormat(opt)}
                  >
                    <span className="select-card__radio" />
                    <span>{opt}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : null}

        {isResultStep && recipe ? (
          <RecipeResultCard
            recipe={recipe}
            petPlans={petPlans}
            formulation={formulation}
            days={days}
            format={format}
            title={recipeTitle({ proteins: [...proteins], carbs: [...carbs] })}
          />
        ) : null}
      </div>

      {isResultStep && recipe ? (
        <RecipeNextActions
          ensureSaved={ensureSaved}
          recipe={recipe}
          petPlans={petPlans}
          title={recipeTitle({ proteins: [...proteins], carbs: [...carbs] })}
          busy={saving}
          onSaveOnly={() => { void ensureSaved().then((r) => { if (r) { toast('Receita salva para futuras fornalhas!'); window.setTimeout(() => navigate('/receitas'), 900); } }); }}
        />
      ) : (
      <footer className={`flow-footer scroll-aware-footer${dividerVisible ? ' is-divider-visible' : ''}`}>
        {editing ? (
          <button type="button" className="pz-button pz-button--text" style={{ gridColumn: '1 / -1', justifySelf: 'center', minHeight: 36 }} disabled={nextDisabled} onClick={() => goToStep(STEPS_COUNT - 1)}>
            Pular para a receita atualizada
          </button>
        ) : null}
        <button type="button" className="pz-button pz-button--outline" onClick={onBack}>
          {step === 0 ? 'Cancelar' : 'Voltar'}
        </button>
        <button type="button" className="pz-button pz-button--primary" disabled={nextDisabled || saved || saving} onClick={() => { void onNext(); }}>
          {isResultStep ? saving ? 'Salvando…' : 'Salvar receita' : step === STEPS_COUNT - 2 ? 'Ver receita →' : 'Continuar →'}
        </button>
      </footer>
      )}

      {toastMsg ? (
        <div className="pz-toast is-visible" role="status">
          {toastMsg}
        </div>
      ) : null}
    </div>
  );
}

const SPLIT_GROUPS: { key: keyof FormulationSplit; label: string; color: string }[] = [
  { key: 'meat', label: 'Carnes', color: 'var(--pz-coral)' },
  { key: 'organs', label: 'Vísceras', color: 'var(--pz-chocolate)' },
  { key: 'carb', label: 'Carboidratos', color: '#d3a038' },
  { key: 'vegetables', label: 'Vegetais', color: 'var(--pz-verde)' },
];

/**
 * Proporção personalizada (Flay, 2026-12-01): os quatro grupos em %, com o
 * aviso de que essa é uma das partes mais importantes da alimentação natural.
 * "Continuar" fica bloqueado até a soma dar 100% (`isValidCustomFormulation`).
 */
function CustomSplitEditor({ value, onChange }: { value: FormulationSplit; onChange: (next: FormulationSplit) => void }) {
  const total = value.meat + value.organs + value.carb + value.vegetables;
  const valid = isValidCustomFormulation(value);

  function set(key: keyof FormulationSplit, raw: number) {
    const n = Math.max(0, Math.min(100, Math.round(Number.isFinite(raw) ? raw : 0)));
    onChange({ ...value, [key]: n });
  }

  let status = `Total: ${total}%`;
  if (total !== 100) status += total < 100 ? ` · faltam ${100 - total}%` : ` · passou ${total - 100}%`;
  else if (!valid) status += ' · carnes, carboidratos e vegetais precisam ser maiores que 0%';

  return (
    <>
      <div className="shared-recipe-note shared-recipe-note--warning" role="note">
        <img src={infoIcon} alt="" />
        <p>
          <strong>Antes de personalizar, fale com o veterinário</strong>
          A proporção entre carnes, vísceras, carboidratos e vegetais é uma das partes mais importantes da alimentação
          natural para uma receita equilibrada. Consulte o veterinário que acompanha o seu cão antes de mudar esses números.
        </p>
      </div>
      <div className="custom-split" role="group" aria-label="Proporção personalizada">
        {SPLIT_GROUPS.map((group) => (
          <div key={group.key} className="custom-split__row">
            <span className="custom-split__label">
              <i style={{ background: group.color }} aria-hidden="true" />
              {group.label}
            </span>
            <div className="custom-split__control">
              <button type="button" aria-label={`Diminuir ${group.label}`} onClick={() => set(group.key, value[group.key] - 5)}>−</button>
              <label>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100}
                  value={value[group.key]}
                  aria-label={`${group.label}, em porcentagem`}
                  onChange={(event) => set(group.key, Number(event.target.value))}
                />
                <span aria-hidden="true">%</span>
              </label>
              <button type="button" aria-label={`Aumentar ${group.label}`} onClick={() => set(group.key, value[group.key] + 5)}>+</button>
            </div>
          </div>
        ))}
        <p className={`custom-split__total${valid ? ' is-valid' : ''}`} aria-live="polite">
          {valid ? 'Total: 100% ✓' : status}
        </p>
      </div>
    </>
  );
}
