(() => {
  const page = document.querySelector('#seed-page');
  const notFound = document.querySelector('#seed-not-found');
  const form = document.querySelector('#seed-form');
  const status = document.querySelector('#seed-status');
  const submit = document.querySelector('#seed-submit');
  const slug = decodeURIComponent(location.pathname.split('/').filter(Boolean).pop() || '');
  const localPreview = location.hostname === 'localhost' && new URLSearchParams(location.search).has('preview');

  const showNotFound = () => { notFound.hidden = false; };
  const setText = (selector, value) => { document.querySelector(selector).textContent = value; };

  function renderContent(content) {
    document.title = `${content.title} · Papazilla`;
    setText('#seed-eyebrow', content.eyebrow);
    setText('#seed-title', content.title);
    setText('#seed-description', content.description);
    setText('#offer-card-price', content.offer.cardHeadline);
    setText('#offer-card-detail', content.offer.cardDetail);
    setText('#offer-pix-price', content.offer.pixHeadline);
    submit.textContent = content.downloadLabel;
    const image = document.querySelector('#seed-image');
    image.src = content.image.src;
    image.alt = content.image.alt;
    const list = document.querySelector('#seed-benefits');
    content.benefits.forEach((benefit) => {
      const item = document.createElement('li');
      item.textContent = benefit;
      list.append(item);
    });
    page.hidden = false;
  }

  async function loadContent() {
    if (localPreview) {
      renderContent({
        eyebrow: 'Material gratuito',
        title: 'Um guia simples para organizar a próxima fornalha',
        description: 'Veja como transformar uma tarefa que vive na cabeça em uma rotina mais leve, previsível e possível de repetir.',
        benefits: ['Saiba o que decidir antes de cozinhar', 'Organize compras, preparo e porções', 'Evite improvisos quando a comida estiver acabando'],
        image: { src: '/landing/v2/hero.jpg', alt: 'Pessoa preparando comida natural para cães em uma cozinha' },
        downloadLabel: 'Baixar o guia grátis',
        offer: { cardHeadline: 'Até 12x de R$ 9,90', cardDetail: 'R$ 118,80 por 12 meses', pixHeadline: 'R$ 97,00 no Pix' },
      });
      return;
    }
    const response = await fetch(`/api/seed-content?slug=${encodeURIComponent(slug)}`);
    if (!response.ok) throw new Error('not-found');
    renderContent(await response.json());
  }

  function startDownload(download) {
    const link = document.createElement('a');
    link.href = download.href;
    link.download = download.filename;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    submit.disabled = true;
    status.textContent = 'Preparando o seu material…';
    const data = new FormData(form);
    const params = new URLSearchParams(location.search);
    try {
      const response = await fetch('/api/seed-capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          email: data.get('email'),
          consent: data.get('consent') === 'on',
          company: data.get('company'),
          sourceUrl: location.href,
          utmSource: params.get('utm_source'),
          utmMedium: params.get('utm_medium'),
          utmCampaign: params.get('utm_campaign'),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Não foi possível liberar o material.');
      if (!result.download) throw new Error('Não foi possível liberar o material.');
      startDownload(result.download);
      status.textContent = result.emailSent
        ? 'Pronto! O download começou e o link também foi enviado por e-mail.'
        : 'O download começou. Não conseguimos enviar o e-mail agora, mas você já pode abrir o arquivo.';
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : 'Não foi possível liberar o material.';
    } finally {
      submit.disabled = false;
    }
  });

  loadContent().catch(showNotFound);
})();
