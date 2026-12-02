import type { VercelRequest, VercelResponse } from '@vercel/node';
import { supabaseAdmin } from './_lib/supabaseAdmin.js';
import { internalUserIds } from './_lib/internalAccounts.js';

/**
 * GET /api/dashboard-stats?token=DASHBOARD_TOKEN
 *
 * Métricas de lançamento agregadas para o painel interno de Flay.
 * Protegido por `DASHBOARD_TOKEN` (variável de ambiente na Vercel).
 * Não exige sessão de usuário; a chave service_role ignora o RLS.
 *
 * Desde 2026-12-01:
 * - contas internas (e-mails em `DASHBOARD_EXCLUDE_EMAILS`) ficam fora de todos os números;
 * - cada métrica traz `trend` com o que aconteceu hoje e nos últimos 7 dias (horário de Brasília);
 * - ativação da receita grátis: quem começou uma fornalha e quem guardou a primeira fornada.
 */

type Row = Record<string, unknown>;
interface Trend { hoje: number; semana: number }

const DAY_MS = 24 * 60 * 60 * 1000;

/** Início de hoje em São Paulo (sem horário de verão desde 2019: UTC-3). */
function startOfTodaySaoPaulo(now: Date): number {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(now);
  return new Date(`${day}T00:00:00-03:00`).getTime();
}

function trendOf(dates: (string | null | undefined)[], todayStart: number): Trend {
  const weekStart = todayStart - 6 * DAY_MS;
  let hoje = 0;
  let semana = 0;
  for (const raw of dates) {
    if (!raw) continue;
    const t = new Date(raw).getTime();
    if (Number.isNaN(t)) continue;
    if (t >= todayStart) hoje += 1;
    if (t >= weekStart) semana += 1;
  }
  return { hoje, semana };
}

/** Primeira data de cada pessoa (para métricas de "pessoas que fizeram X"). */
function firstDateByUser(rows: { user: string; at: string | null | undefined }[]): Map<string, string> {
  const first = new Map<string, string>();
  for (const { user, at } of rows) {
    if (!at) continue;
    const current = first.get(user);
    if (!current || new Date(at).getTime() < new Date(current).getTime()) first.set(user, at);
  }
  return first;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método não permitido.' });

  const expected = process.env.DASHBOARD_TOKEN;
  if (!expected) return res.status(503).json({ error: 'DASHBOARD_TOKEN não configurado no servidor.' });

  const token = req.query.token ?? req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (token !== expected) return res.status(401).json({ error: 'Token inválido.' });

  try {
    const admin = supabaseAdmin();
    const internal = await internalUserIds(admin);

    const [
      profilesRes, petsRes, activeRes, activationsRes, recipesRes,
      grantsRes, paywallRes, fornalhasRes, preparationsRes,
    ] = await Promise.all([
      admin.from('profiles').select('id, created_at'),
      admin.from('pets').select('owner_id, created_at'),
      admin.from('subscriptions').select('user_id').eq('status', 'active'),
      admin.from('subscription_activations').select('user_id, created_at'),
      admin.from('recipes').select('owner_id, created_at'),
      admin.from('free_recipe_grants').select('user_id, created_at'),
      admin.from('paywall_views').select('user_id, viewed_at'),
      admin.from('fornalhas').select('owner_id, stage, created_at, updated_at'),
      admin.from('recipe_preparations').select('owner_id, prepared_at'),
    ]);

    for (const [name, r] of Object.entries({ profilesRes, petsRes, activeRes, recipesRes })) {
      if (r.error) throw new Error(`${name}: ${r.error.message}`);
    }
    // Tabelas opcionais: sem elas, o card correspondente mostra "—" em vez de quebrar.
    for (const [name, r] of Object.entries({ activationsRes, grantsRes, paywallRes, fornalhasRes, preparationsRes })) {
      if (r.error) console.error(`[dashboard-stats] ${name}`, r.error.message);
    }

    const keep = (id: unknown) => typeof id === 'string' && !internal.has(id);
    const rows = (data: Row[] | null | undefined, userKey: string) => (data ?? []).filter((r) => keep(r[userKey]));

    const profiles = rows(profilesRes.data as Row[], 'id');
    const pets = rows(petsRes.data as Row[], 'owner_id');
    const active = new Set(rows(activeRes.data as Row[], 'user_id').map((r) => r.user_id as string));
    const activations = rows(activationsRes.data as Row[], 'user_id');
    const recipes = rows(recipesRes.data as Row[], 'owner_id');
    const grants = rows(grantsRes.data as Row[], 'user_id');
    const paywall = rows(paywallRes.data as Row[], 'user_id');
    const fornalhas = rows(fornalhasRes.data as Row[], 'owner_id');
    const preparations = rows(preparationsRes.data as Row[], 'owner_id');

    const today = startOfTodaySaoPaulo(new Date());

    // Pessoas com pet: data do primeiro pet de cada dono.
    const firstPet = firstDateByUser(pets.map((r) => ({ user: r.owner_id as string, at: r.created_at as string })));
    // Quem gerou receita: dono de receita ou com a receita grátis registrada (conta mesmo se excluiu depois).
    const firstRecipe = firstDateByUser([
      ...recipes.map((r) => ({ user: r.owner_id as string, at: r.created_at as string })),
      ...grants.map((r) => ({ user: r.user_id as string, at: r.created_at as string })),
    ]);
    // Compras: assinantes ativos, datados pela primeira ativação.
    const firstActivation = firstDateByUser(activations.map((r) => ({ user: r.user_id as string, at: r.created_at as string })));
    const buyers = [...active];
    // Paywall: pessoas que viram, datadas pela primeira visualização.
    const firstPaywall = firstDateByUser(paywall.map((r) => ({ user: r.user_id as string, at: r.viewed_at as string })));
    const paywallAbandonoIds = [...firstPaywall.keys()].filter((id) => !active.has(id));
    // Ativação: começou uma fornalha (qualquer etapa) e guardou a primeira fornada
    // (fornalha no estoque/encerrada, datada pela última atualização, ou preparo registrado).
    const firstFornalha = firstDateByUser(fornalhas.map((r) => ({ user: r.owner_id as string, at: r.created_at as string })));
    const firstStocked = firstDateByUser([
      ...fornalhas.filter((r) => r.stage === 'stocked' || r.stage === 'done')
        .map((r) => ({ user: r.owner_id as string, at: r.updated_at as string })),
      ...preparations.map((r) => ({ user: r.owner_id as string, at: r.prepared_at as string })),
    ]);

    const receitas = recipes.length;
    const usuariosComReceita = firstRecipe.size;
    const paywallOk = !paywallRes.error;
    const fornalhaOk = !fornalhasRes.error;

    return res.status(200).json({
      cadastros: profiles.length,
      pets: firstPet.size,
      compras: buyers.length,
      receitas,
      usuariosComReceita,
      // Receitas por conta criada (Flay, 2026-12-01): divide pelo total de cadastros, não por quem criou receita.
      receitasPorUsuario: profiles.length ? Math.round((receitas / profiles.length) * 10) / 10 : 0,
      paywallViews: paywallOk ? paywall.length : null,
      paywallUsuarios: paywallOk ? firstPaywall.size : null,
      paywallAbandono: paywallOk ? paywallAbandonoIds.length : null,
      fornalhaIniciada: fornalhaOk ? firstFornalha.size : null,
      fornadaGuardada: fornalhaOk ? firstStocked.size : null,
      trend: {
        cadastros: trendOf(profiles.map((r) => r.created_at as string), today),
        pets: trendOf([...firstPet.values()], today),
        compras: trendOf(buyers.map((id) => firstActivation.get(id)), today),
        receitas: trendOf(recipes.map((r) => r.created_at as string), today),
        usuariosComReceita: trendOf([...firstRecipe.values()], today),
        paywallViews: trendOf(paywall.map((r) => r.viewed_at as string), today),
        paywallUsuarios: trendOf([...firstPaywall.values()], today),
        paywallAbandono: trendOf(paywallAbandonoIds.map((id) => firstPaywall.get(id)), today),
        fornalhaIniciada: trendOf([...firstFornalha.values()], today),
        fornadaGuardada: trendOf([...firstStocked.values()], today),
      },
      internos: internal.size,
      exclusaoConfigurada: Boolean(process.env.DASHBOARD_EXCLUDE_EMAILS?.trim()),
      ts: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[dashboard-stats]', err instanceof Error ? err.message : err);
    return res.status(500).json({ error: 'Erro ao consultar o banco.' });
  }
}
