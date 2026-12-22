# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primário: equipe pequena do setor de Marketing da UGB.** Poucas pessoas, sem perfil técnico, trabalhando no computador do escritório (desktop). O trabalho delas: montar perguntas e formulários, definir o público com etiquetas, fazer disparos para egressos e ler os resultados. O Conexa é uma ferramenta interna; nenhum outro setor opera o painel.

**Secundário: o egresso (ex-aluno da UGB), de fora da instituição.** Ele só vê a página de resposta (`/responder/:codigo`). Na maioria das vezes chega pelo link do e-mail e abre no celular. Não tem conta nem login, e responde uma vez.

## Product Purpose

O Conexa acompanha ex-alunos da UGB para **entender a evasão**: por que os alunos saem, curso a curso, para a instituição agir sobre isso. O sistema envia formulários, guarda as respostas e gera indicadores sobre os motivos do desligamento, a satisfação e a intenção de retorno.

Sucesso é o Marketing conseguir responder com dados, sem planilha paralela, a perguntas como "quais são os principais motivos de evasão em tal curso?" ou "trancados por dificuldade financeira". A taxa de resposta importa porque sustenta essa leitura, mas é meio, não fim.

## Positioning

É um instrumento próprio da UGB, ligado aos dados acadêmicos dela. A situação acadêmica (Formado, Trancado, Desistente, etc.) vem do sistema acadêmico e o motivo vem do que o egresso respondeu. Os dois ficam separados para poderem ser cruzados. A segmentação usa as regras da instituição (curso, período letivo, situação). Um Google Forms solto não faz esse cruzamento nem protege os dados como a LGPD exige.

## Operating Context

- Fluxo do Marketing: **Perguntas → Formulários → Etiquetas (público) → Disparos → Resultados**, com a lista de **Egressos** como base.
- O egresso recebe um e-mail com um link de código único e responde em uma página própria do sistema.
- Os resultados são lidos de forma anônima e podem ser exportados em CSV.
- O back-end em C# (.NET 8, SQL Server) é de outro setor. Por enquanto o front usa dados mockados atrás de interfaces de serviço, seguindo o domínio planejado pelo back.

## Capabilities and Constraints

**Seções do painel:** Egressos, Perguntas, Formulários, Disparos, Etiquetas e Resultados.

**Terminologia (usar exatamente):** egresso, pergunta, formulário, disparo, envio, resposta, etiqueta, resultado. Situação acadêmica ≠ motivo.

**Domínio:**
- Formulário tem status: Rascunho, Publicado ou Arquivado.
- Tipos de pergunta: Escolha única, Múltipla escolha, Nota 1–5, Sim/Não e Texto livre.
- Um disparo é uma rodada de um formulário publicado, com data limite.
- Cada envio tem status: Pendente, Enviado, Falhou ou Respondido.

**Etiquetas:**
- Ficam em perguntas, formulários e disparos, nunca em pessoas.
- O público de uma etiqueta sai das regras dela: cursos, períodos letivos e situações.

**Travas de edição e exclusão:**
- Proteger o sentido das respostas já recebidas.
- Pergunta ou formulário que já foi disparado não muda o enunciado nem as opções. Nesse caso a saída é duplicar ou arquivar.
- Toda exclusão pede confirmação.

**Publicação:** exige pelo menos 1 pergunta, e cada pergunta de escolha precisa de pelo menos 2 opções.

**Contrato da API:**
- Login por SSO (OIDC) com cookie HttpOnly. O token nunca vai para o localStorage.
- Erros chegam como ProblemDetails com `traceId`.
- Paginação com `?pagina=&tamanho=` (máximo 200).
- Texto livre dos egressos nunca é renderizado como HTML.

**Stack existente:**
- React 19 + TypeScript + Vite em `Conexa.Web/`, com React Compiler.
- Estilo com Tailwind 4 + CSS Modules + tokens em `styles/tokens.css`.
- React Router, TanStack Query e lucide-react.

**Em aberto:**
- Lembretes de disparo.
- Se o canal será só e-mail.
- O que muda na prática entre etiqueta Genérica e Específica.
- A tela de Disparos, que ainda está "em construção".

## Brand Commitments

- Nome: **Conexa**. A instituição é a **UGB**.
- Idioma da interface: **português do Brasil** (`lang="pt-BR"`).
- O tom é **sério e profissional**. O usuário rejeitou duas vezes um visual cartoon, então não pode haver nada infantil ou caricato.
- A metáfora do produto é uma **pasta organizadora**: seções como divisórias e conteúdo numa folha. O usuário escolheu essa metáfora. Os detalhes visuais ficam no DESIGN.md.

## Evidence on Hand

- O `README.md` da raiz descreve o fluxo, os motivos de desligamento coletados, as notas de 1 a 5 e os indicadores.
- `docs/ARQUITETURA.md` traz a análise de arquitetura, segurança e LGPD, a classificação dos dados sensíveis e o k-anonimato nos agregados.
- `Conexa.Web/src/mocks/` tem dados **sintéticos**.
- Não existem dados reais de egressos, números de resultado, depoimentos nem métricas de adoção. Não inventar nenhum deles.

## Product Principles

1. **O dado de evasão é o produto.** Cada tela deve ajudar a coletar respostas confiáveis ou a ler os motivos com clareza.
2. **Proteger o sentido das respostas.** O que já foi respondido não pode mudar de significado depois. As travas ficam visíveis e explicadas, nunca silenciosas.
3. **Privacidade por padrão.** Os resultados são anônimos e os dados sensíveis (cor, saúde, texto livre) só aparecem agregados. A LGPD orienta as decisões.
4. **Simples para quem não é técnico.** É uma equipe pequena do Marketing: a linguagem é do domínio e as ações ficam claras, com confirmação antes de qualquer coisa irreversível.
5. **Responder tem que ser leve.** O egresso não deve nada à UGB. A página de resposta é rápida no celular, curta e sem atrito.

## Accessibility & Inclusion

- Nenhuma necessidade específica foi levantada ainda. Base proposta (ainda não confirmada): WCAG 2.2 AA, sobretudo na página de resposta, que é pública e acessada principalmente no celular.
- A pesquisa pode tocar em temas sensíveis (saúde, finanças). O texto precisa ser respeitoso e sem julgamento.
