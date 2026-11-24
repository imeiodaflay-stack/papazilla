# Assets das páginas-semente

Cada material publicado ganha uma pasta com o mesmo `slug` cadastrado em
`api/_lib/seedContent.ts`:

```text
seed-assets/
  nome-curto-do-material/
    capa.webp
    arquivo.pdf
```

- Prefira capa WebP em orientação 4:5, com pelo menos 1200 px de largura.
- Use nomes sem espaços, acentos ou caracteres especiais.
- O arquivo pode ser PDF, planilha, checklist ou outro formato baixável.
- Esses arquivos são públicos por URL. O formulário controla a entrega e a
  captura do lead, não funciona como DRM.
