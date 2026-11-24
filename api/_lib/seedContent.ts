import { CARD_INSTALLMENT_VALUE, CARD_MAX_INSTALLMENTS, CARD_TOTAL, PIX_PRICE } from '../../apps/web/src/lib/pricing.js';

export interface SeedContent {
  slug: string;
  published: boolean;
  eyebrow: string;
  title: string;
  description: string;
  benefits: string[];
  image: { src: string; alt: string };
  download: { href: string; filename: string; label: string };
  email: { subject: string; title: string; paragraphs: string[] };
}

/**
 * Catálogo das páginas-semente.
 *
 * Para publicar um material novo, copie o exemplo comentado no fim do arquivo,
 * coloque a capa e o arquivo em `apps/web/public/seed-assets/<slug>/` e troque
 * `published` para true somente quando texto e assets estiverem finais.
 */
export const SEED_CONTENTS: readonly SeedContent[] = [
  {
    slug: 'guia-rapido-dieta-cozida',
    published: true,
    eyebrow: 'Guia gratuito · PDF',
    title: 'Comida cozida pro seu cão, sem chute.',
    description: 'Um guia rápido de 5 páginas com a receita base, quanto servir por dia, o que completa o prato e o que nunca vai pra panela. As proporções costumam atender bem cães adultos saudáveis; as do seu cão quem indica é o veterinário.',
    benefits: [
      'A proporção de carnes, vísceras, carboidratos e vegetais, com exemplos',
      'Quanto servir por dia de acordo com o porte, com exemplo de conta',
      'Suplementos, óleos, preparo, freezer e o que fica de fora do prato',
    ],
    image: {
      src: '/seed-assets/guia-rapido-dieta-cozida/capa.webp',
      alt: 'Capa do guia rápido do Papazilla: "Comida cozida pro seu cão, sem chute.", com a Zilla e o aviso de que as proporções do cão são indicadas pelo veterinário',
    },
    download: {
      href: '/seed-assets/guia-rapido-dieta-cozida/papazilla-guia-rapido-dieta-cozida.pdf',
      filename: 'papazilla-guia-rapido-dieta-cozida.pdf',
      label: 'Baixar o guia grátis',
    },
    email: {
      subject: 'Seu guia rápido de comida cozida chegou',
      title: 'Aqui está o seu guia',
      paragraphs: [
        'O guia rápido de dieta cozida está no botão abaixo. Vale salvar no celular ou imprimir e deixar na cozinha.',
        'Lembre: as proporções do guia costumam atender bem cães adultos saudáveis, mas quem define as do seu cão é o veterinário.',
        'Quando quiser parar de fazer conta, o Papazilla calcula a receita na porção certa do seu cão, monta a lista de compras e lembra você do preparo.',
      ],
    },
  },
];

export function findSeedContent(slug: string): SeedContent | undefined {
  return SEED_CONTENTS.find((content) => content.published && content.slug === slug);
}

export function publicSeedContent(content: SeedContent) {
  return {
    slug: content.slug,
    eyebrow: content.eyebrow,
    title: content.title,
    description: content.description,
    benefits: content.benefits,
    image: content.image,
    downloadLabel: content.download.label,
    offer: {
      cardHeadline: `Até ${CARD_MAX_INSTALLMENTS}x de R$ ${CARD_INSTALLMENT_VALUE.toFixed(2).replace('.', ',')}`,
      cardDetail: `R$ ${CARD_TOTAL.toFixed(2).replace('.', ',')} por 12 meses`,
      pixHeadline: `R$ ${PIX_PRICE.toFixed(2).replace('.', ',')} no Pix`,
    },
  };
}

/* Exemplo — mantenha fora de SEED_CONTENTS enquanto for apenas um modelo:
{
  slug: 'nome-curto-do-material',
  published: true,
  eyebrow: 'Material gratuito',
  title: 'Título que diz exatamente o que a pessoa vai receber',
  description: 'Uma explicação curta e concreta sobre o material e para quem ele serve.',
  benefits: [
    'Primeiro benefício específico',
    'Segundo benefício específico',
    'Terceiro benefício específico',
  ],
  image: {
    src: '/seed-assets/nome-curto-do-material/capa.webp',
    alt: 'Descrição objetiva da imagem do material',
  },
  download: {
    href: '/seed-assets/nome-curto-do-material/arquivo.pdf',
    filename: 'nome-do-arquivo.pdf',
    label: 'Baixar o material grátis',
  },
  email: {
    subject: 'Aqui está o seu material do Papazilla',
    title: 'Seu material chegou',
    paragraphs: [
      'Conforme prometido, o material está no botão abaixo.',
      'O Papazilla ajuda a transformar a rotina de alimentação natural do seu cão em receitas, porções e listas organizadas em um só lugar.',
    ],
  },
},
*/
