# Páginas-semente do Papazilla

As páginas usam uma única base visual e não aparecem no menu. A URL pública é:

```text
https://papazilla.app/conteudos/<slug>
```

## Criar um material novo

1. Crie `apps/web/public/seed-assets/<slug>/` e adicione a capa e o arquivo.
2. Copie o objeto de exemplo no fim de `api/_lib/seedContent.ts` para dentro de
   `SEED_CONTENTS`.
3. Preencha título, descrição, três benefícios, textos do e-mail e caminhos dos
   assets. Mantenha `published: false` enquanto estiver preparando.
4. Troque para `published: true`, rode `npm run typecheck`, `npm test` e
   `npm run build`, depois faça o deploy normal do Papazilla.
5. Teste a URL com um e-mail real e confirme: registro no Supabase, download e
   e-mail do Resend.

Antes de publicar o primeiro material, atualizar as versões pública e interna
da Política de Privacidade para mencionar a captura de e-mail dessas páginas,
a finalidade de entrega/comunicação e o Resend como operador. A política atual
foi escrita apenas para dados de conta e ainda não cobre este fluxo.

## O que é compartilhado entre todas as páginas

- branding, layout responsivo e acessibilidade;
- formulário, consentimento e parâmetros UTM;
- gravação na tabela `seed_leads`;
- download imediato e e-mail de entrega;
- seção de venda com o preço lido das constantes oficiais do app;
- rodapé legal e ausência de indexação por buscadores.

Antes do primeiro deploy, aplique a migration
`supabase/migrations/20261113150000_seed_leads.sql`. O ambiente já precisa ter
`RESEND_API_KEY`, `VITE_SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`.

## Prévia local do template

Depois do build, sirva `apps/web/dist` e abra
`/seed/landing.html?preview=1`. A prévia fictícia só funciona em `localhost` e
não cadastra nem publica um material.
