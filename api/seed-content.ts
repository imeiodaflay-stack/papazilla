import type { VercelRequest, VercelResponse } from '@vercel/node';
import { findSeedContent, publicSeedContent } from './_lib/seedContent.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método não permitido.' });
  const slug = typeof req.query.slug === 'string' ? req.query.slug.trim() : '';
  const content = findSeedContent(slug);
  if (!content) return res.status(404).json({ error: 'Material não encontrado.' });
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400');
  return res.status(200).json(publicSeedContent(content));
}
