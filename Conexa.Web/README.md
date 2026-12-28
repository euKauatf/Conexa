# Conexa: front-end

Painel da equipe e página de resposta do ex-aluno, em React 19, TypeScript, Vite e Tailwind CSS 4.

Hoje usa dados fictícios, então roda sem a API.

| Comando | Para quê |
|---|---|
| `npm install` | Instala as dependências |
| `npm run dev` | Sobe em `http://localhost:5173` |
| `npm run build` | Checa os tipos e gera o `dist/` |
| `npm run lint` | Roda o ESLint |

```
src/
├── app/         rotas, menu, layout, tema e serviços
├── domain/      entidades, enums e rótulos
├── features/    uma pasta por seção
├── mocks/       dados fictícios e regras que a API vai assumir
├── shared/      componentes, hooks e utilitários em comum
└── styles/      cores, fontes e temas
```

As regras de cada tela estão em [Como o Conexa funciona](../docs/APLICACAO.md).
