# Como o Conexa funciona

Mapa da aplicação para quem vai mexer em qualquer seção, pessoa ou assistente. Leia as seções 1 a 4 antes de editar qualquer coisa e depois vá direto para a parte em que vai trabalhar. **Egressos** (seção 5) está detalhada; as outras seções trazem o necessário para entender como se ligam a ela.

Conferido com o código em 22/12/2026, incluindo mudanças que ainda não tinham commit (modo escuro, perguntas ativas/desativadas e resumos que seguem o filtro).

| Documento | O que responde |
|---|---|
| [PRODUCT.md](../PRODUCT.md) | Para quem é, por que existe, vocabulário e tom |
| Este arquivo | Como cada parte funciona hoje |
| [ARQUITETURA.md](ARQUITETURA.md) | Análise do back-end, segurança, LGPD e plano de evolução |
| [README.md](../README.md) | Como rodar a API e quais endpoints existem |

**Sumário:** [1. Visão geral](#1-visão-geral) · [2. Estrutura do front](#2-estrutura-do-front) · [3. Dados e regras em comum](#3-dados-e-regras-em-comum) · [4. Visual](#4-visual) · [5. Egressos](#5-egressos) · [6. Outras seções](#6-outras-seções) · [7. Back-end de egressos](#7-back-end-de-egressos) · [8. Receitas](#8-receitas) · [9. Pontos de atenção](#9-pontos-de-atenção)

---

## 1. Visão geral

O Conexa acompanha ex-alunos da UGB para entender a evasão. Só o Marketing usa o painel. O egresso vê apenas a página de resposta, que abre por um link individual.

```
Perguntas ──► Formulários ──► Disparos ──► Página de resposta ──► Resultados
                                 ▲                 │
Egressos ──► Etiquetas (público) ┘                 └──► ficha do Egresso
```

- **Front-end** (`Conexa.Web/`): React 19, TypeScript, Vite, Tailwind 4, React Router e TanStack Query.
- **Back-end** (`Conexa.API` e projetos vizinhos): C# com EF Core e SQL Server, mantido por outro setor.
- **Os dois ainda não conversam.** O front usa dados fictícios em memória, atrás de interfaces de serviço.

### Rodar o front

Dentro de `Conexa.Web/`:

| Comando | Para quê |
|---|---|
| `npm run dev` | Sobe em `http://localhost:5173` |
| `npm run build` | Checa os tipos e gera o `dist/` |
| `npm run lint` | ESLint |

O Vite aceita só um servidor por projeto. Se já houver um aberto, use o endereço dele. Não há testes automatizados.

---

## 2. Estrutura do front

```
Conexa.Web/src/
├── app/         casca: rotas, menu, layout, tema e injeção dos serviços
├── domain/      entidades, enums e rótulos em português
├── features/    uma pasta por seção (egressos, perguntas, formularios, …)
├── mocks/       banco fictício e regras que o back-end vai assumir
├── shared/      componentes, hooks e utilitários sem dono
└── styles/      tokens, texturas de papel e tema claro
```

O atalho `@/` aponta para `src/`.

### Caminho de um dado

```
Página ──► hook (TanStack Query) ──► useServices() ──► interface XService ──► XMockService ──► mocks/db.ts
```

1. A **página** guarda filtro e página atual (em Egressos, pelo hook `useFiltroEgressos`) e chama os hooks de consulta.
2. O **hook** define a `queryKey` e chama o serviço.
3. A **interface** (`EgressosService`, por exemplo) é o contrato. A página nunca sabe se o dado é fictício.
4. A troca pela API real acontece num lugar só: [services.ts](../Conexa.Web/src/app/services/services.ts), hoje com `criarServicosMock()`.

### O que há dentro de uma feature

| Pasta ou arquivo | Conteúdo |
|---|---|
| `pages/` | Telas ligadas a uma rota |
| `components/` | Partes visuais da seção |
| `hooks/` | Consultas e mutações, uma responsabilidade por arquivo |
| `services/` | Interface e implementação fictícia |
| `types.ts` | Filtros, itens de lista, resumo e rascunhos |
| `validacao.ts`, `regras.ts`, `rascunho.ts` | Lógica pura, sem React (só onde há formulário) |

### Rotas

Definidas em [router.tsx](../Conexa.Web/src/app/router.tsx). Menu e abas vêm de [navegacao.ts](../Conexa.Web/src/app/navegacao.ts): uma tela nova com aba precisa aparecer nos dois.

| Rota | Tela |
|---|---|
| `/` | Redireciona para `/egressos/lista` |
| `/egressos/lista` | Lista de egressos. `?egresso=ID` abre a ficha |
| `/perguntas/lista`, `/criar`, `/:id/editar` | Banco de perguntas |
| `/formularios/lista`, `/criar`, `/:id/editar` | Formulários |
| `/disparos/criar` | Criar disparo |
| `/disparos/lista` | Em construção |
| `/etiquetas/lista`, `/criar`, `/:id/editar` | Etiquetas |
| `/resultados/lista`, `/:id` | Resultados anônimos |
| `/responder/:codigo` | Página do egresso, fora do layout do painel |
| Qualquer outra | "Esta página não existe", com o menu |

Se uma tela quebrar, aparece `TelaComErro` (em `app/erros/`) no lugar dela, com o menu funcionando. O roteador só aceita um `useBlocker` por vez: use um `ConfirmarSaida` por tela.

---

## 3. Dados e regras em comum

### Entidades

Tipos em [domain/](../Conexa.Web/src/domain/index.ts).

```
Curso 1─N Turma 1─N Pessoa (egresso)
                       │
                       1
                       N
Formulario 1─N Disparo 1─N EnvioFormulario 1─N Resposta N─1 Pergunta
Formulario N─N Pergunta
Etiqueta   N─N Formulario, Pergunta e Disparo
```

- **Pessoa não guarda curso nem período.** Os dois vêm da turma.
- **Pessoa não guarda etiqueta.** O encaixe é calculado (veja abaixo).
- `EnvioFormulario` liga uma pessoa a um disparo e carrega o `codigo` do link.

### Enums mais usados

Os números são os mesmos dos enums do C#. Os rótulos ficam em [enums.ts](../Conexa.Web/src/domain/enums.ts).

| Enum | Valores |
|---|---|
| `Situacao` | 1 Formado · 2 Transferido · 3 Trancado · 4 Não renovado · 5 Desistente |
| `StatusEnvio` | 1 Pendente (rótulo "Na fila") · 2 Enviado · 3 Falhou · 4 Respondido |
| `StatusFormulario` | 1 Rascunho · 2 Publicado · 3 Arquivado |
| `TipoPergunta` | 1 Escolha única · 2 Múltipla escolha · 3 Nota · 4 Sim ou não · 5 Texto livre |

**Situação não é motivo.** A situação vem do sistema acadêmico; o motivo é o que o egresso respondeu.

### Quem uma etiqueta alcança

A regra está em [mocks/regras.ts](../Conexa.Web/src/mocks/regras.ts), na função `pessoaNaEtiqueta`. O egresso entra quando as três condições valem:

1. o curso está na lista da etiqueta, ou a lista está vazia (todos);
2. o período letivo está na lista, ou a lista está vazia (todos);
3. a situação está na lista. Esta é obrigatória.

A mesma função é usada no filtro e na ficha de Egressos, na contagem de público de Etiquetas e na geração dos envios fictícios. Mudar a regra muda os quatro.

### Banco fictício

[mocks/db.ts](../Conexa.Web/src/mocks/db.ts) tem 4 cursos, 9 turmas, 125 egressos, 10 perguntas, 5 formulários, 6 etiquetas e 4 disparos. Envios e respostas são gerados por um sorteio fixo, então saem sempre iguais.

- **Vive na memória da aba.** Recarregar desfaz tudo.
- **Cada aba tem o seu.** Responder pelo botão "Abrir" da ficha, que usa outra aba, não muda a ficha na aba do painel.
- Cada chamada espera de 400 a 800 ms para simular a rede.

### Convenções

- **Paginação:** `PaginaRequest { pagina, tamanho }` e `PaginaResultado { itens, pagina, tamanho, total, totalPaginas }`, começando em 1. Egressos usa 10 por página; perguntas, formulários e etiquetas usam 8.
- **Cache:** `queryKey` começa pelo nome da seção (`['egressos', 'lista', filtro, pagina]`). Vale por 30 segundos.
- **Depois de editar ou excluir**, use [useAtualizarCadastros](../Conexa.Web/src/shared/hooks/useAtualizarCadastros.ts). Ele invalida etiquetas, perguntas, formulários, egressos, disparos e resultados juntos, porque uma seção aparece dentro da outra.
- **Aviso depois de salvar:** a lista lê a mensagem e o destaque com [useDestaque](../Conexa.Web/src/shared/hooks/useDestaque.ts), que limpa o estado da navegação. Assim o aviso não volta ao recarregar.
- **Erros:** `ErroDeCampo` aparece no campo; `ErroDeRegra` aparece como aviso geral. Ficam em [erros.ts](../Conexa.Web/src/shared/utils/erros.ts).
- **Busca tolerante:** `pontuarBusca` em [similaridade.ts](../Conexa.Web/src/shared/utils/similaridade.ts) ignora acentos e aceita erros de digitação.
- **Texto rico:** guardado com marcadores (`**negrito**`, `*itálico*`, `__sublinhado__`, `~~riscado~~`) e desenhado por `TextoRico`. Nunca use `dangerouslySetInnerHTML`.
- **Código sem comentários**, com nomes em português.

---

## 4. Visual

A tela imita uma **pasta organizadora**: menu lateral escuro, abas no topo e o conteúdo numa folha clara. O visual é limpo e institucional, com as cores da UGB. Não use pontilhado, textura, cartão inclinado nem post-it.

- **Cores da marca:** azul UGB `#0F2B5C` (títulos, botão principal e logo), ouro UGB `#F2A900` (avisos e destaques) e azul Conexão `#0077FF` (item escolhido, foco, passar o mouse). Texto e links usam um azul mais escuro (`aero-600`/`aero-700`), porque o `#0077FF` não tem contraste para texto pequeno.
- **Moldura escura:** menu `#121B2A` e fundo `#1C2A40`, quase pretos. O azul UGB não vai no menu: em área grande fica saturado demais.
- **Fundos:** folha `#F8FAFC`, cartões e tabelas `#FFFFFF`, bordas `#E2E8F0`.
- **Cor por seção** (campo `cor` de [navegacao.ts](../Conexa.Web/src/app/navegacao.ts)): aparece na tarjinha do menu, na aba colorida e na faixa atrás da folha. O conteúdo da folha não usa essa cor.
- **Abas coloridas** (`AtalhosDasSecoes`): são as outras seções, com o ícone do menu, e abrem com um clique. Somem em janelas com menos de 860 px. São um atalho para o mouse; teclado e leitor de tela usam o menu.
- **Filtros com contagem:** contorno cinza; o ativo ganha contorno azul Conexão.
- **Amarelo é aviso:** classe `recado`.
- Fonte mono só para código e atalhos.
- **Só há abas que levam a algum lugar.** Não desenhe abas de enfeite.
- **As cinco listas usam a mesma estrutura:** `CabecalhoDaPagina`, `BarraDeFiltros` e `TabelaDaLista`. A meta é mostrar pelo menos 6 linhas em 1366 × 768.
- O menu abre recolhido em janelas com menos de 1200 px.

| Arquivo | Papel |
|---|---|
| [tokens.css](../Conexa.Web/src/styles/tokens.css) | Cores, fontes, tamanhos e sombras (tema escuro: pasta escura, folha clara) |
| [tema-claro.css](../Conexa.Web/src/styles/tema-claro.css) | Troca os valores dos mesmos tokens |
| [componentes.css](../Conexa.Web/src/styles/componentes.css) | Classes `recado` e `rotulo`, e animações |
| [PastaLayout.module.css](../Conexa.Web/src/app/layout/PastaLayout.module.css) | Menu lateral, abas e folha |

### Tokens

| Token | Uso |
|---|---|
| `aero-50…900` | Azuis da marca: `800` é o azul UGB e `500` é o azul Conexão |
| `pasta-50…700` | Ouro: destaques e avisos; `400` é o ouro UGB |
| `marca-azul`, `marca-ouro`, `marca-conexao` | Cores exatas da logo |
| `papel`, `papel-2`, `papel-3`, `ficha` | Fundos de folha e cartão |
| `campo` | Fundo de inputs e botões claros. Use no lugar de `bg-white` |
| `sobre-cor` | Texto sobre botão escuro. Use no lugar de `text-white` |
| `div-1…8` | Cores das seções (menu, abas e faixas) e das etiquetas |
| `ok`, `info`, `alerta`, `perigo`, `neutro` (e `-fundo`) | Estados |
| `texto`, `texto-suave`, `borda`, `borda-forte` | Texto e linhas |
| `text-mini` | Menor tamanho de texto (12 px) |

Cor fixa quebra um dos temas. O tema fica em `data-tema` no `<html>` e na chave `conexa:tema` do `localStorage`; na primeira visita segue o sistema.

### Classes

- `recado`: aviso amarelo, nos avisos de edição e nas telas em construção.
- `rotulo`: selo ao lado do título, com a contagem da lista ou o que está sendo feito.
- `entrar`, `entrar-linha`: animação de entrada, escalonada por `--ordem`. A redução de movimento do sistema é respeitada em `index.css`.

### Componentes compartilhados

Em `shared/components/`. Procure aqui antes de criar outro.

| Componente | Para quê |
|---|---|
| `CabecalhoDaPagina` | Título, contagem, "Limpar filtros" e botão de criar |
| `BarraDeFiltros` | Busca, listas de escolha, filtro por data, filtro suspenso e filtros rápidos com contagem |
| `TabelaDaLista` | Moldura da tabela, carregamento, lista vazia e destaque da linha nova |
| `LogoConexa` | Ícone da marca, no menu e na página do egresso. O mesmo desenho está em `public/favicon.svg` |
| `FichaIndice` | Cartão com número, usado em Resultados |
| `Paginacao` | Rodapé da tabela |
| `SeletorDeChips` | Escolha múltipla curta |
| `SeletorPesquisavel` | Escolha múltipla longa, com busca |
| `PainelLateral` | Gaveta à direita, sobre `<dialog>` |
| `Dialogo`, `ConfirmarExclusao` | Janela central e confirmação |
| `Campo`, `SecaoFormulario`, `Interruptor`, `EditorTextoRico` | Formulários |
| `AcoesDaLinha` | Editar e excluir numa linha |
| `AvisoSucesso`, `AvisoDeEdicao`, `EstadoDaEdicao` | Mensagens e estados |
| `ConfirmarSaida` | Pergunta antes de sair com mudanças não salvas; também cobre voltar e recarregar |
| `FalhaAoCarregar` | Erro de carregamento com "Tentar de novo" |
| `ConfirmarDescarte` | Pergunta antes de fechar uma janela com algo preenchido |
| `FolhaDeAviso` | Folha central com ícone, título e texto: página de erro, endereço inexistente e avisos do egresso |

---

## 5. Egressos

Consulta aos ex-alunos vindos do sistema acadêmico. É **somente leitura**: não há criar, editar, excluir nem importar no front.

O botão "Novo disparo" ainda não faz nada.

### Arquivos

```
features/egressos/
├── pages/ListaEgressosPage.tsx        tela inteira: filtros, tabela e ficha
├── components/
│   ├── FichaEgressoPainel.tsx         gaveta com os dados de um egresso
│   ├── LinkDeResposta.tsx             copiar ou abrir o link do envio
│   ├── SituacaoBadge.tsx              selo colorido da situação
│   └── ContatoBadge.tsx               ícone e texto do contato
├── hooks/
│   ├── useFiltroEgressos.ts           filtro e página, lembrados ao trocar de seção
│   ├── useFichaAberta.ts              abre e fecha a ficha pela URL
│   └── …                              useEgressos, useResumoEgressos, useOpcoesEgressos, useFichaEgresso
├── services/                          EgressosService (contrato) e EgressosMockService
├── contato.ts                         rótulos do contato
└── types.ts                           filtro, item da lista, resumo, opções e ficha
```

### Contrato

[EgressosService.ts](../Conexa.Web/src/features/egressos/services/EgressosService.ts):

| Método | Devolve | Usado em |
|---|---|---|
| `listar(filtro, pagina)` | Página de `EgressoResumo` | Tabela |
| `obterResumo(filtro)` | `total`, `totalGeral` e `porSituacao` | Contagem do título e chips de situação |
| `obterOpcoes()` | Cursos, períodos letivos, etiquetas e disparos | Selects |
| `obterFicha(idPessoa)` | `FichaEgresso` ou `null` | Gaveta |

E-mail e telefone só vêm em `obterFicha`. A lista não os recebe, e deve continuar assim.

### Colunas da lista

Egresso, curso, escolaridade, período letivo, situação, contato, respostas e último envio.

- **Respostas:** formulários respondidos do total recebido, como "1 de 2". É só a quantidade, nunca o conteúdo.
- **Último envio:** data do envio mais recente que chegou à pessoa.
- As duas ignoram envios na fila ou que falharam e mostram "—" quando nada chegou.

### Filtros

Todos se somam (E lógico). Qualquer mudança volta para a página 1.

Filtro e página são lembrados ao ir para outra seção e voltar. Ficam só na memória da aba: recarregar limpa, e o nome buscado não vai para a URL nem para o navegador guardar. Se a etiqueta filtrada for excluída, o filtro dela é ignorado.

| Campo | Comportamento |
|---|---|
| `busca` | Nome com tolerância a erro, ou começo da matrícula |
| `idCurso` | Um curso |
| `idEtiqueta` | Quem se encaixa nas regras da etiqueta |
| `contato` | Um dos três status abaixo |
| `idDisparo` | Quem está num disparo. Com ele, o filtro de contato e as colunas de contato, respostas e último envio consideram **só esse disparo** |
| `unidade`, `turno`, `escolaridade` | Dados do curso. Ficam em "Mais filtros", junto com o disparo ([MaisFiltros.tsx](../Conexa.Web/src/features/egressos/components/MaisFiltros.tsx)) |
| `ultimoEnvio` | Intervalo de datas do último envio, com início e fim inclusivos. Quem nunca recebeu fica de fora |
| `periodoDe`, `periodoAte` | Intervalo inclusivo. Compara texto, então depende do formato `AAAA.S` |
| `situacoes` | Uma ou mais; vazio significa todas |

A ordem é pela qualidade da busca e depois pelo nome.

### Contagens

- Os números **acompanham os filtros**. Com o curso Direito, o título mostra "41 de 125".
- Os chips de situação **ignoram só o filtro de situação**, para continuar comparáveis entre si.
- Dá para marcar várias situações; clicar de novo desmarca. "Todas" limpa só a situação.
- "Limpar filtros", ao lado do título, limpa **todos** e só aparece quando há filtro.

### Status de contato

Não é um campo salvo. É calculado a partir de todos os envios da pessoa, nesta ordem:

| Status | Quando |
|---|---|
| `respondeu` | Algum envio foi respondido |
| `aguardando` | Nenhum respondido, mas algum enviado |
| `semContato` | Nenhum envio, ou só envios na fila ou que falharam |

Por isso um egresso pode aparecer como "Respondeu" e ainda ter outro formulário em aberto na ficha.

### Ficha do egresso

Abre ao clicar no nome e fica na URL (`?egresso=26`), então dá para compartilhar o endereço. Fecha com X, Esc ou clique fora.

Fechar desfaz o passo que a abertura criou no histórico, então o "voltar" do navegador não abre a ficha de novo. Quem chegou pelo link direto continua na lista ao fechar. Se a ficha não carregar, aparece um aviso com "Tentar de novo"; "Egresso não encontrado" só aparece quando o ID não existe.

Mostra:

1. **Contato:** e-mail, telefone e o lembrete da LGPD.
2. **Curso:** nome, escolaridade, unidade, turno e turma.
3. **Etiquetas em que se encaixa:** calculadas na hora.
4. **Formulários recebidos:** do mais recente para o mais antigo, com status e datas.

O link de resposta aparece quando o envio **não foi respondido e o prazo não venceu**, inclusive quando o envio falhou. Assim o Marketing pode mandar o link por outro meio.

### Quem depende de Egressos

- **Etiquetas** conta pessoas com a mesma regra de público.
- **Responder** invalida `['egressos']` e `['formularios']` ao enviar e usa o `codigo` mostrado na ficha.
- **Resultados** usa os mesmos envios, mas **nunca** deve apontar para uma pessoa. Não crie ligação entre a ficha e as respostas dadas.
- A ficha importa `EtiquetaVisual` da seção Etiquetas.

---

## 6. Outras seções

### Perguntas

Banco de perguntas reutilizáveis. Serviço: [PerguntasService.ts](../Conexa.Web/src/features/perguntas/services/PerguntasService.ts).

- Enunciado de 5 a 500 caracteres, sem repetir o de outra pergunta ativa. Escolhas têm de 2 a 15 opções.
- Ao digitar, a tela mostra perguntas parecidas para evitar duplicatas.
- **Editar uma pergunta já disparada cria outra.** A antiga é desativada e fica nos formulários disparados com as respostas dela; a nova entra nos formulários ainda não disparados. Mudar só etiquetas não cria outra.
- Desativar tira do banco sem apagar. Excluir só é possível se ela não está em nenhum formulário.
- **Filtros:** texto, etiquetas, uso, ativas ou desativadas e tipo. Em "Mais filtros" ([MaisFiltros.tsx](../Conexa.Web/src/features/perguntas/components/MaisFiltros.tsx)): formulário, envio aos egressos, resposta obrigatória, último envio e data de criação. Todos se somam.
- **Último envio**, na lista, é a data do disparo mais recente de um formulário que contém a pergunta. "—" significa que ela nunca foi enviada, então editar não cria outra.

### Formulários

Conjunto ordenado de perguntas. Serviço: [FormulariosService.ts](../Conexa.Web/src/features/formularios/services/FormulariosService.ts).

- Título único de 3 a 120 caracteres e até 40 perguntas. **Publicar exige ao menos uma; o rascunho pode ficar sem nenhuma.**
- Enter num campo do editor não salva nem publica: só os botões fazem isso. Limpar o editor pede confirmação.
- O banco não oferece criar uma pergunta que já está no formulário ou escondida pelos filtros.
- A lista lembra os filtros ao trocar de seção ([useFiltroFormularios](../Conexa.Web/src/features/formularios/hooks/useFiltroFormularios.ts)). Criar um formulário e clicar em "Ver na lista" limpa os filtros, para ele aparecer.
- O tempo estimado soma segundos por tipo de pergunta ([regras.ts](../Conexa.Web/src/features/formularios/regras.ts)).
- **Depois de disparado:** perguntas e ordem travam, e não volta para rascunho. Título, abertura e etiquetas continuam editáveis.
- Só exclui se nunca foi disparado; caso contrário, arquiva.
- **Mais filtros:** pergunta contida, quantidade de perguntas, último disparo e data de criação.
- **Respostas**, na lista, é o total respondido sobre o entregue, somando os disparos. É a mesma conta de Resultados.

### Etiquetas

Tema e público. Serviço: [EtiquetasService.ts](../Conexa.Web/src/features/etiquetas/services/EtiquetasService.ts).

- Título único de 3 a 60 caracteres, tipo, cor (1 a 8) e pelo menos uma situação.
- `SeletorDeEtiquetas` permite criar uma etiqueta sem sair do formulário de pergunta.
- Editar muda o público calculado. Excluir só é possível se ela nunca foi usada em disparo.
- A edição sempre busca a etiqueta de novo ao abrir (`gcTime: 0` em `useEtiqueta`). Com o cache, salvar apagava vínculos feitos em outra tela.
- Se duas pessoas editarem a mesma etiqueta ao mesmo tempo, ainda vale o último salvamento. Impedir isso depende de um controle de versão no back.
- A contagem de perguntas considera só as ativas; o formulário mostra as desativadas à parte ("2 vinculadas + 1 desativada").
- O título é salvo sem espaços sobrando, e a comparação de repetidos ignora acento, maiúscula e espaço duplo.
- **Mais filtros:** situação e período letivo do público, último disparo e data de criação. Etiqueta sem período definido vale para todos, então passa em qualquer período.
- A diferença prática entre Genérica e Específica ainda não foi decidida.

### Disparos

Envio de um formulário a um público, com prazo. Serviço: [DisparosService.ts](../Conexa.Web/src/features/disparos/services/DisparosService.ts). A tela Criar está pronta; a Lista está em construção.

- Só formulários publicados. Nome único de 3 a 80 caracteres.
- **Público:** quem se encaixa em pelo menos uma das etiquetas, sem repetir pessoa. **Quem já respondeu o formulário fica de fora.**
- Quem tem um link anterior ainda aberto recebe outro. A tela avisa quantos são.
- Prazo de amanhã até 1 ano, valendo até as 23h59 do dia.
- O envio é imediato, pede confirmação e não pode ser desfeito. Não há agendamento.
- Os destinatários ficam congelados nos `EnvioFormulario`: mudar a etiqueta depois não muda o disparo.
- No mock todo envio nasce como "Enviado" e nenhum e-mail sai.

### Página de resposta

`/responder/:codigo`, pública e pensada para celular. Serviço: [RespostasService.ts](../Conexa.Web/src/features/responder/services/RespostasService.ts).

- O link pode estar `aberto`, `respondido`, `encerrado` ou `invalido`.
- O rascunho fica em `sessionStorage` até o envio.
- Mostra só o primeiro nome do egresso. Aceita uma resposta por link.
- Texto livre de até 2.000 caracteres.

### Resultados

Leitura anônima por formulário. Serviço: [ResultadosService.ts](../Conexa.Web/src/features/resultados/services/ResultadosService.ts).

- **Na lista:** busca, status, prazo, taxa de resposta e último disparo. Os cartões do topo somam só o que está filtrado. Esses filtros escolhem formulários inteiros e nunca recortam pessoas; não acrescente curso ou situação ali sem passar pela regra de anonimato.
- **Dentro de um formulário:** filtra por disparo e por curso.
- **Mínimo de 5 pessoas** (`MINIMO_PESSOAS_VISIVEIS`), contando pessoas e não respostas. Vale para o recorte inteiro e para cada pergunta.
- **Recortes que revelariam um grupo pequeno por subtração também ficam ocultos.** A regra está em [anonimato.ts](../Conexa.Web/src/features/resultados/anonimato.ts) e o motivo vem no campo `protecao`. A API precisa aplicar a mesma regra.
- Exporta dois CSVs: resumo e respostas anônimas em ordem embaralhada. O que está oculto na tela também fica oculto nos arquivos.
- Quem recebe dois disparos pode responder duas vezes. Os totais contam respostas e a tela informa de quantas pessoas elas vieram.
- A taxa de resposta é respostas ÷ envios entregues. Envios "Na fila" e que falharam não contam como entregues.
- As consultas não usam os 30 segundos de cache: os números são buscados de novo a cada visita.

---

## 7. Back-end de egressos

Endpoints atuais, em [EgressosController.cs](../Conexa.API/Controllers/EgressosController.cs) e [CadastroService.cs](../Conexa.Application/Services/CadastroService.cs):

| Endpoint | O que faz |
|---|---|
| `GET /api/egressos?idCurso=&situacao=&respondeu=` | Lista tudo, sem paginar |
| `POST /api/egressos/importar` | Importa em lote; matrícula existente é atualizada |
| `GET /api/cursos`, `GET /api/turmas` | Dados para os filtros |

### O que falta para ligar o front

| O front espera | O back tem hoje |
|---|---|
| Paginação, busca, período, etiqueta e contato em três estados | Só curso, situação e respondeu (sim/não) |
| Resumo por situação | Não existe |
| Ficha de um egresso, com envios e etiquetas | Não existe |
| Lista sem dados de contato | `EgressoDto` devolve e-mail, telefone, cor e necessidade especial de todos |
| Enums como número (`1`) | Enviados como texto (`"Formado"`), por causa do `JsonStringEnumConverter` |
| `periodoLetivo` | `Perletivo` |
| Login por cookie | Nenhuma autenticação |

Os riscos estão detalhados na [análise de segurança](ARQUITETURA.md#12-achados-de-segurança-por-gravidade). Cor, necessidade especial, idade e sexo existem no back e **ficam fora do front de propósito**.

---

## 8. Receitas

### Novo filtro em Egressos

1. Campo em `FiltroEgressos` ([types.ts](../Conexa.Web/src/features/egressos/types.ts)).
2. Valor inicial em `FILTRO_INICIAL` ([useFiltroEgressos.ts](../Conexa.Web/src/features/egressos/hooks/useFiltroEgressos.ts)), se não for opcional.
3. Condição na função `filtrar` do `EgressosMockService`. Lista e contagens usam a mesma.
4. Controle na `ListaEgressosPage`, chamando `filtrar('campo', valor)`.

### Novo dado na ficha

1. Campo em `FichaEgresso`.
2. Preenchimento em `obterFicha`.
3. `Bloco` ou `Dado` no `FichaEgressoPainel`.

Se for dado pessoal, pergunte antes se o Marketing precisa mesmo dele.

### Nova aba

1. Página em `pages/`.
2. Rota em `router.tsx`.
3. Aba em `navegacao.ts`.

### Trocar o mock pela API

1. Criar `EgressosApiService implements EgressosService`.
2. Usá-lo em `services.ts` no lugar do mock.
3. Hooks e telas não mudam.

---

## 9. Pontos de atenção

Ainda **não corrigidos**.

- **O painel não cabe no celular.** Com 375 px de largura e o menu aberto, a folha fica com cerca de 70 px. O uso previsto é no computador; a página de resposta tem layout próprio.
- **Em janelas de 1024 px, as cinco tabelas rolam para o lado**, até cerca de 150 px, para mostrar as últimas colunas.
- **Falta a lista de disparos.** Dá para criar, mas ainda não para acompanhar um disparo depois de feito.
- **PRODUCT.md ainda descreve a regra antiga** das perguntas já disparadas ("duplicar ou arquivar"). O código agora cria uma pergunta nova.
- **DESIGN.md é citado no PRODUCT.md, mas não existe.** Até lá, vale a seção 4.
