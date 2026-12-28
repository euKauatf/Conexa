# Conexa

Pesquisas com ex-alunos, para uma universidade entender por que eles saem, curso a curso.

A equipe monta as perguntas e os formulários, escolhe quem vai receber e lê os resultados. O ex-aluno recebe um link e responde uma vez, sem criar conta.

> **Em andamento.** O front-end funciona com dados fictícios. A API está sendo remodelada, e as duas partes ainda não estão ligadas.

## Quem fez o quê

| Parte | Pasta | Responsável |
|---|---|---|
| Front-end | `Conexa.Web` | Kauã Fernandes |
| API e banco de dados | `Conexa.API` e projetos vizinhos | Colegas da equipe da API |

## Front-end

React 19, TypeScript, Vite, Tailwind CSS 4, React Router e TanStack Query.

**Painel da equipe**

- **Egressos:** lista com busca que aceita erro de digitação, filtros que se somam e a ficha de cada pessoa.
- **Perguntas:** banco de perguntas reutilizáveis, com aviso quando já existe uma parecida.
- **Formulários:** editor com até 40 perguntas. Depois do envio, as perguntas travam para não misturar respostas.
- **Etiquetas:** definem o público por curso, período e situação.
- **Disparos:** envio com prazo, sem repetir pessoa e sem incluir quem já respondeu. A lista de disparos ainda está em construção.
- **Resultados:** gráficos e exportação em CSV, sem identificar ninguém.

**Página do ex-aluno**

- Abre pelo link individual e foi pensada para o celular.

**Decisões que valem ver no código**

- **Pronto para a API real:** cada tela conversa com uma interface. A troca dos dados fictícios acontece em [`services.ts`](Conexa.Web/src/app/services/services.ts).
- **Uma pasta por assunto:** telas, componentes, consultas e regras de cada seção ficam juntos em `src/features`.

### Rodar o front-end

Precisa só do Node.js. Não depende da API nem de banco.

```bash
cd Conexa.Web
npm install
npm run dev
```

Abra `http://localhost:5173`. Os dados são inventados e voltam ao início quando a página é recarregada.

## API

.NET 8, Entity Framework Core e SQL Server.

| Projeto | Responsabilidade |
|---|---|
| `Conexa.Domain` | Entidades e enums |
| `Conexa.Application` | DTOs e regras de negócio (`CadastroService`) |
| `Conexa.Infra` | `ConexaDbContext`, configurações e migrations |
| `Conexa.CrossCutting` | Injeção de dependências (`AddConexa`) |
| `Conexa.API` | Controllers REST, tratamento de erros e Swagger |

Endpoints atuais:

| Endpoint | O que faz |
|---|---|
| `GET` e `POST /api/cursos` | Lista e cria cursos |
| `GET /api/cursos/{idCurso}/turmas` | Turmas de um curso |
| `GET` e `POST /api/turmas` | Lista e cria turmas |
| `GET /api/egressos` | Lista egressos |
| `POST /api/egressos/importar` | Importa um lote e atualiza pela matrícula |

As entidades de perguntas, formulários, etiquetas, disparos e respostas já estão no domínio. Os endpoints delas ainda não existem.

### Rodar a API

Requisitos: .NET 8 SDK e SQL Server. Ajuste `ConnectionStrings:Conexa` em `Conexa.API/appsettings.json`.

```bash
dotnet tool install --global dotnet-ef --version 8.0.*
dotnet ef database update --project Conexa.Infra --startup-project Conexa.API
dotnet run --project Conexa.API
```

Swagger: `http://localhost:5042/swagger`.

## Documentação

- [Como o Conexa funciona](docs/APLICACAO.md): telas, regras e organização do front-end.
- [Análise de arquitetura e segurança](docs/ARQUITETURA.md): propostas para o back-end.
- [Produto](PRODUCT.md): para quem é e por que existe.
