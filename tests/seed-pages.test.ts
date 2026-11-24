import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { publicSeedContent, type SeedContent } from '../api/_lib/seedContent.js';

const fixture: SeedContent = {
  slug: 'guia-teste',
  published: true,
  eyebrow: 'Material gratuito',
  title: 'Guia de teste',
  description: 'Descrição',
  benefits: ['Um benefício'],
  image: { src: '/capa.webp', alt: 'Capa' },
  download: { href: '/privado.pdf', filename: 'guia.pdf', label: 'Baixar' },
  email: { subject: 'Assunto', title: 'Título', paragraphs: ['Parágrafo'] },
};

describe('páginas-semente', () => {
  it('a configuração pública não revela o arquivo antes da captura', () => {
    const publicData = publicSeedContent(fixture);
    expect(publicData).not.toHaveProperty('download');
    expect(publicData).not.toHaveProperty('email');
    expect(JSON.stringify(publicData)).not.toContain('privado.pdf');
  });

  it('a tabela de leads não pode ser acessada diretamente pelo navegador', () => {
    const sql = readFileSync(join(__dirname, '..', 'supabase', 'migrations', '20261113150000_seed_leads.sql'), 'utf8');
    expect(sql).toMatch(/enable row level security/i);
    expect(sql).toMatch(/revoke all on table public\.seed_leads from anon, authenticated/i);
  });
});
