import type { VercelRequest, VercelResponse } from '@vercel/node';
import { appUrl, sendEmail } from './_lib/email.js';
import { findSeedContent } from './_lib/seedContent.js';
import { supabaseAdmin } from './_lib/supabaseAdmin.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  return text ? text.slice(0, max) : null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' });

  try {
    // Campo invisível preenchido por robôs. A resposta neutra evita ensinar o bypass.
    if (cleanText(req.body?.company, 200)) return res.status(200).json({ ok: true });

    const slug = cleanText(req.body?.slug, 100) ?? '';
    const content = findSeedContent(slug);
    if (!content) return res.status(404).json({ error: 'Material não encontrado.' });

    const email = (cleanText(req.body?.email, 254) ?? '').toLowerCase();
    if (!EMAIL_PATTERN.test(email)) return res.status(400).json({ error: 'Digite um e-mail válido.' });
    if (req.body?.consent !== true) return res.status(400).json({ error: 'Confirme o envio do material e das comunicações do Papazilla.' });

    const admin = supabaseAdmin();
    const now = new Date().toISOString();
    const { error: saveError } = await admin.from('seed_leads').upsert({
      email,
      seed_slug: slug,
      marketing_consent: true,
      consented_at: now,
      last_requested_at: now,
      source_url: cleanText(req.body?.sourceUrl, 1000),
      utm_source: cleanText(req.body?.utmSource, 200),
      utm_medium: cleanText(req.body?.utmMedium, 200),
      utm_campaign: cleanText(req.body?.utmCampaign, 200),
    }, { onConflict: 'email,seed_slug' });
    if (saveError) throw saveError;

    let emailSent = true;
    try {
      await sendEmail(email, {
        subject: content.email.subject,
        title: content.email.title,
        paragraphs: content.email.paragraphs,
        button: { label: content.download.label, href: `${appUrl()}${content.download.href}` },
        footer: 'Conheça o Papazilla em <a href="https://papazilla.app" style="color:#b84726">papazilla.app</a>. Para parar de receber comunicações ou pedir a exclusão dos seus dados, escreva para hello@papazilla.app.',
      }, 'Papazilla <hello@papazilla.app>');
    } catch (error) {
      emailSent = false;
      console.error('[seed-capture-email]', error instanceof Error ? error.message : error);
    }

    return res.status(200).json({
      ok: true,
      emailSent,
      download: { href: content.download.href, filename: content.download.filename },
    });
  } catch (error) {
    console.error('[seed-capture]', error instanceof Error ? error.message : error);
    return res.status(500).json({ error: 'Não foi possível liberar o material agora. Tente novamente.' });
  }
}
