import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Contas internas (Flay, sócio, testes) que ficam fora do painel de
 * performance. Configuradas na Vercel em `DASHBOARD_EXCLUDE_EMAILS`, e-mails
 * separados por vírgula. Sem a variável, nada é excluído.
 */
export function excludedEmails(): Set<string> {
  return new Set(
    (process.env.DASHBOARD_EXCLUDE_EMAILS ?? '')
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

/** IDs das contas internas, a partir dos e-mails configurados. */
export async function internalUserIds(admin: SupabaseClient): Promise<Set<string>> {
  const emails = excludedEmails();
  if (emails.size === 0) return new Set();
  const ids = new Set<string>();
  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error('listUsers: ' + error.message);
    for (const user of data.users) {
      if (user.email && emails.has(user.email.toLowerCase())) ids.add(user.id);
    }
    if (data.users.length < 1000) break;
  }
  return ids;
}
