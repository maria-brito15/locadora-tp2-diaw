# 🚗 Sistema Web de Aluguel de Automóveis 👨‍💻

> [!NOTE]
> Sistema web para gerir pedidos de aluguel de automóveis: clientes solicitam o aluguel e agentes (empresas ou bancos) fazem a análise financeira e atualizam o status do pedido.

<table>
  <tr>
    <td width="800px">
      <div align="justify">
        Projeto da disciplina de <b>Desenvolvimento e Integração de Aplicações Web</b> (Trabalho Prático 2 - Aplicação Final). Reúne <i>cadastro de usuários, automóveis e pedidos de aluguel</i>, além da <i>avaliação financeira</i> feita por agentes e do <i>contrato de crédito</i> opcional concedido por bancos. A aplicação segue a arquitetura <b>MVC</b>, persiste os dados em <b>MongoDB</b> (driver oficial `mongodb`) e foi desenvolvida em três sprints, combinando modelagem UML e implementação.
      </div>
    </td>
  </tr>
</table>

## 🚧 Status do Projeto

![Versão](https://img.shields.io/badge/Versão-v1.0.0-blue?style=for-the-badge) ![Node.js](https://img.shields.io/badge/Node.js-22+-007ec6?style=for-the-badge&logo=nodedotjs&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-5.6-007ec6?style=for-the-badge&logo=typescript&logoColor=white) ![React](https://img.shields.io/badge/React-18-007ec6?style=for-the-badge&logo=react&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-5-007ec6?style=for-the-badge&logo=vite&logoColor=white) ![Express](https://img.shields.io/badge/Express-5-007ec6?style=for-the-badge&logo=express&logoColor=white) ![MongoDB](https://img.shields.io/badge/MongoDB-7-007ec6?style=for-the-badge&logo=mongodb&logoColor=white) ![Docker](https://img.shields.io/badge/Docker_Compose-007ec6?style=for-the-badge&logo=docker&logoColor=white) ![ESLint](https://img.shields.io/badge/ESLint-9-007ec6?style=for-the-badge&logo=eslint&logoColor=white)

**Sprint 3 concluída** (protótipo funcional). Pendências conhecidas em [Limitações e Pendências](#-limitações-e-pendências).

---

## 📚 Índice
- [Links Úteis](#-links-úteis)
- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Regras de Negócio](#-regras-de-negócio)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
  - [Diagramas UML](#diagramas-uml)
  - [Evolução dos diagramas entre as sprints](#evolução-dos-diagramas-entre-as-sprints)
- [Instalação e Execução](#-instalação-e-execução)
  - [Pré-requisitos](#pré-requisitos)
  - [Variáveis de Ambiente](#-variáveis-de-ambiente)
  - [Instalação de Dependências](#-instalação-de-dependências)
  - [Inicialização do Banco de Dados (MongoDB)](#-inicialização-do-banco-de-dados-mongodb)
  - [Como Executar a Aplicação](#-como-executar-a-aplicação)
  - [Dados de Exemplo](#-dados-de-exemplo)
- [Deploy](#-deploy)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Qualidade de Código](#-qualidade-de-código)
- [Testes](#-testes)
- [Limitações e Pendências](#-limitações-e-pendências)
- [Documentações utilizadas](#-documentações-utilizadas)
- [Autores](#-autores)
- [Contribuição](#-contribuição)
- [Licença](#-licença)

---

## 🔗 Links Úteis
* 💻 **Repositório:** [GitHub](https://github.com/maria-brito15/locadora-TP)
* 📖 **Documentação de modelagem:** [`docs/`](./docs/README.md)
* 🌐 **Aplicação local:** <http://localhost:3000>

---

## 📝 Sobre o Projeto

Empresas e bancos precisam analisar a situação financeira de quem deseja alugar um automóvel antes de liberar o contrato. Este sistema centraliza esse fluxo:

- o **cliente** se cadastra, escolhe um automóvel, informa o período e acompanha o status do pedido;
- o **agente** (empresa ou banco) consulta pedidos pendentes, registra o parecer financeiro com justificativa e, quando for um banco, pode conceder um contrato de crédito;
- o pedido percorre os status **Em análise → Aprovado/Reprovado → Contrato em execução**, ou **Cancelado** pelo cliente.

O projeto tem contexto acadêmico e demonstra coerência entre requisitos, modelagem UML e código.

---

## ✨ Funcionalidades Principais

- 🔐 **Autenticação:** login/logout com senha criptografada (bcrypt) e sessão; acesso somente com cadastro prévio e perfil (cliente ou agente).
- 👤 **Clientes:** cadastro público, consulta, edição e exclusão do próprio cadastro, com CPF (11 dígitos, único), e-mail único e até 3 vínculos empregatícios com rendimentos.
- 🚘 **Automóveis:** CRUD (agentes) com proprietário cliente, empresa ou banco.
- 🏦 **Agentes:** CRUD (agentes) do tipo empresa ou banco, com login próprio.
- 📄 **Pedidos de aluguel:** o cliente cria, consulta, edita (em análise) e cancela os próprios pedidos e vê o status e as avaliações.
- 📊 **Avaliação financeira:** o agente lista pedidos pendentes e aprova ou reprova com justificativa; o status é atualizado e o agente fica registrado.
- 💳 **Contrato de crédito:** opcional (na aprovação ou depois, pela tela de contratos), concedido somente por agente do tipo banco, com CRUD de valor, prazo e situação.
- ▶️ **Execução do contrato:** o agente coloca pedidos aprovados em "Contrato em execução".

---

## 📏 Regras de Negócio

1. Apenas usuários cadastrados utilizam o sistema.
2. O cliente cria, edita, consulta e cancela somente os próprios pedidos.
3. Pedido cancelado não pode ser aprovado nem colocado em execução.
4. Apenas agentes realizam avaliações financeiras, e a avaliação registra o agente.
5. Um cliente possui no máximo 3 vínculos de empregador/rendimento.
6. Um contrato de crédito só pode ser concedido por agente do tipo banco.
7. Todo automóvel possui proprietário identificado (cliente, empresa ou banco); o proprietário (cliente ou agente) não pode ser excluído enquanto possuir automóveis, e automóvel com pedidos não pode ser excluído.
8. Alterações no modelo e nas regras são refletidas nos diagramas UML (`docs/`) e no código.

### Status do pedido

| Status | Significado |
|---|---|
| Em análise | Criado pelo cliente e aguardando avaliação |
| Aprovado | Aprovado financeiramente pelo agente |
| Reprovado | Recusado na análise financeira |
| Cancelado | Cancelado pelo cliente (permitido em "Em análise" e "Aprovado") |
| Contrato em execução | Aprovado e confirmado para execução |

Nenhum status adicional foi criado além dos sugeridos no enunciado.

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end

* **Biblioteca:** React 18
* **Linguagem:** TypeScript 5.6
* **Roteamento:** React Router 6
* **Build Tool:** Vite 5
* **Estilização:** CSS próprio, minimalista e responsivo, com tema claro/escuro automático (`frontend/src/styles.css`)

### 🖥️ Back-end

* **Linguagem/Runtime:** TypeScript 5.6 sobre Node.js 22+
* **Framework:** Express 5 (API JSON em `/api`)
* **Sessão:** express-session (cookie)
* **Autenticação:** bcryptjs (hash de senha) e sessão
* **Banco de Dados:** MongoDB 7, acessado pelo driver oficial `mongodb`
* **Execução em desenvolvimento:** tsx

### ⚙️ Infraestrutura & DevOps

* **Containerização:** Docker Compose (frontend, API e MongoDB)

### ✨ Qualidade

* **Lint:** ESLint 9 com typescript-eslint e @stylistic (regras de espaçamento entre instruções)

---

## 🏗 Arquitetura

A aplicação adota o padrão **MVC** com front-end React (View) separado de uma API Express (Controller e Model). O Model acessa o MongoDB pelo driver oficial por meio de um repositório genérico por coleção.

| Camada | Pasta | Responsabilidade |
|---|---|---|
| Model | `src/models.ts`, `src/mongo.ts` | Entidades, tipos, coleções e repositório genérico sobre o MongoDB |
| View | `frontend/src/**` | Telas React (SPA) que consomem a API JSON |
| Controller | `src/controllers/*.ts`, `src/middleware.ts` | Rotas `/api`, validação, autorização por perfil e regras de negócio |

**Fluxo de dados:** React (fetch `/api`) → Express (sessão e middlewares `logado`, `soCliente`, `soAgente`) → controller → model/repositório → MongoDB → resposta JSON → React.

**Decisões e trade-offs:**
- O driver oficial do MongoDB, sem ODM, mantém o acesso simples; os documentos usam `_id` em UUID.
- No modo de desenvolvimento, o Vite faz proxy de `/api` para o Express; no Docker Compose, o Express serve o frontend React já compilado.
- Autorização feita nos controllers por perfil e por posse do recurso (o cliente só mexe no que é dele).
- Sessões em memória, suficientes para o protótipo.

### Diagramas UML

Todos os modelos estão em [`docs/`](./docs/README.md) e são renderizados pelo GitHub (Mermaid).

| Diagrama | Sprint | Arquivo |
|---|---|---|
| Casos de uso | 1 | [docs/casos-de-uso.md](./docs/casos-de-uso.md) |
| Histórias de usuário e estados do pedido | 1 | [docs/historias-de-usuario.md](./docs/historias-de-usuario.md) |
| Classes | 1 | [docs/diagrama-de-classes.md](./docs/diagrama-de-classes.md) |
| Pacotes | 1 | [docs/diagrama-de-pacotes.md](./docs/diagrama-de-pacotes.md) |
| Componentes | 2 | [docs/diagrama-de-componentes.md](./docs/diagrama-de-componentes.md) |

Resumo do modelo de classes:

```mermaid
classDiagram
  class Usuario{email; senha; perfil}
  class Cliente{nome; cpf; rg; endereco; profissao}
  class Emprego{entidade; rendimento}
  class Agente{nome; cnpj; endereco; tipo}
  class Automovel{marca; modelo; ano; placa; matricula}
  class Pedido{inicio; fim; criadoEm; status}
  class Avaliacao{data; parecer; observacao}
  class Contrato{valor; prazo; situacao}
  Usuario --> Cliente
  Usuario --> Agente
  Cliente "1" *-- "0..3" Emprego
  Cliente "1" -- "*" Pedido
  Pedido "*" -- "1" Automovel
  Pedido "*" -- "0..1" Agente : responsável
  Pedido "1" -- "0..*" Avaliacao
  Avaliacao "*" -- "1" Agente
  Pedido "1" -- "0..1" Contrato
  Contrato "*" -- "1" Agente : banco
  Automovel "*" -- "1" Cliente : proprietário (se cliente)
  Automovel "*" -- "1" Agente : proprietário (se empresa/banco)
```

### Evolução dos diagramas entre as sprints

| Sprint | Alteração | Motivo |
|---|---|---|
| 1 | Casos de uso, histórias, classes e pacotes | Modelagem inicial do domínio |
| 2 | Diagramas revisados e diagrama de componentes | Feedback recebido e estrutura MVC com MongoDB |
| 3 | Front-end migrado para React (SPA) consumindo API JSON; relação `Pedido → Agente (responsável)`, caso de uso "Colocar pedido em execução", estados do pedido e execução integrada com Docker Compose | Alinhamento com a implementação final e preparação da demonstração local |

O histórico detalhado fica em [docs/README.md](./docs/README.md) e nos commits do repositório.

Para entender a organização dos arquivos e acompanhar o caminho de uma funcionalidade do React até o MongoDB, consulte o [Guia de leitura do código](./docs/guia-do-codigo.md).

---

## 🔧 Instalação e Execução

### Pré-requisitos

Para executar o projeto completo com Docker Compose, basta ter:

- **Docker Desktop** (Windows/macOS) ou **Docker Engine** com o plugin Docker Compose (Linux).
- Docker em execução antes de iniciar os comandos.

Não é necessário instalar Node.js, npm ou MongoDB na máquina para a demonstração com Docker.

### 🐳 Execução completa com Docker Compose (recomendada)

Na pasta raiz do projeto, execute:

```bash
docker compose up --build
```

O Compose faz o seguinte automaticamente:

1. Inicia o MongoDB e aguarda o banco ficar saudável.
2. Cria os dados de demonstração, caso ainda não existam.
3. Inicia a API Express e disponibiliza o frontend React compilado.

Quando os serviços estiverem prontos, acesse:

- **Sistema web:** <http://localhost:3000>
- **Verificação da API:** <http://localhost:3000/api/health>

Para deixar os containers executando em segundo plano:

```bash
docker compose up --build -d
```

Para acompanhar a inicialização e os logs:

```bash
docker compose ps
docker compose logs -f app
```

Para encerrar os containers, sem apagar os dados cadastrados:

```bash
docker compose down
```

Para apagar também o banco e começar uma apresentação do zero:

```bash
docker compose down -v
docker compose up --build
```

> **Importante:** a primeira execução precisa baixar as imagens do Docker e instalar as dependências durante o build. Por isso, é necessário estar conectado à internet nesse primeiro momento.

### 🔑 Variáveis de ambiente

O arquivo [`.env.example`](./.env.example) apresenta as variáveis utilizadas pela aplicação. Para uma execução local simples, não é obrigatório criar um `.env`: o Docker Compose já fornece valores padrão para a demonstração. Para personalizar a chave de sessão ou a porta do MongoDB, copie `.env.example` para `.env` e edite os valores.

| Variável | Descrição | Valor no Docker Compose |
|---|---|---|
| `PORT` | Porta HTTP da aplicação | `3000` |
| `SESSION_SECRET` | Chave usada para assinar a sessão | Valor local padrão; pode ser alterado no `.env` |
| `MONGO_URL` | Endereço de conexão com o MongoDB | `mongodb://mongo:27017` |
| `MONGO_DB` | Nome do banco de dados | `locadora` |
| `MONGO_PORT` | Porta local para acessar o MongoDB pelo host | `27017` |

O nome `mongo` é o endereço do serviço do banco dentro da rede do Docker. Não o substitua por `localhost` na configuração dos containers. A porta `27017` é publicada apenas em `127.0.0.1` para permitir testes e desenvolvimento local; ela pode ser alterada com `MONGO_PORT` no arquivo `.env`.

### 🌱 Dados e contas de demonstração

O serviço `seed` cria os dados iniciais automaticamente na primeira execução. O processo é idempotente: se a conta de demonstração já existir, os dados não são duplicados.

| Perfil | E-mail | Senha |
|---|---|---|
| Cliente | `cliente@demo.com` | `123456` |
| Agente (banco) | `banco@demo.com` | `123456` |
| Agente (empresa) | `empresa@demo.com` | `123456` |

Novos clientes também podem se cadastrar pela opção de registro. Novos agentes são cadastrados por um agente já autenticado, na tela **Agentes**.

### 💻 Execução para desenvolvimento sem container (opcional)

Para alterar o código e usar o Vite com atualização automática, é possível executar o banco pelo Docker e iniciar frontend e backend com Node.js 22 ou superior:

```bash
# Terminal 1: inicia somente o MongoDB
docker compose up -d mongo

# Terminal 2: instala as dependências (uma vez)
npm run install:all

# Terminal 2: inicia a API
npm run dev

# Terminal 3: inicia o frontend
npm run web
```

Nesse modo, acesse o frontend em <http://localhost:5173>. O Vite encaminha as chamadas `/api` para a API em `http://localhost:3000`.

---

## 🚀 Deploy

O projeto é um protótipo acadêmico e não foi publicado em nenhum provedor. A demonstração local completa é feita pelo Docker Compose, que compila o React, prepara a API e inicia o MongoDB. Consulte [Execução completa com Docker Compose](#-execução-completa-com-docker-compose-recomendada).

Em um ambiente publicado, configure um segredo de sessão próprio, autenticação no MongoDB, HTTPS e um armazenamento de sessões adequado; os valores e serviços deste Compose são destinados à demonstração local.

---

## 📂 Estrutura de Pastas

```
.
├── .gitignore
├── .env.example                 # 🔑 Variáveis de ambiente (modelo).
├── README.md                    # 📘 Documentação principal.
├── Dockerfile                   # 🐳 Build da API e do frontend.
├── docker-compose.yml           # 🐳 API, frontend e MongoDB.
├── .dockerignore                # Arquivos não enviados ao build Docker.
├── eslint.config.mjs            # ✨ Regras do ESLint.
├── package.json                 # 📦 Dependências e scripts.
├── tsconfig.json
├── tsconfig.build.json          # Configuração de build da API.
│
├── /docs                        # 📚 Modelagem UML e histórias de usuário.
│   ├── README.md
│   ├── casos-de-uso.md
│   ├── historias-de-usuario.md
│   ├── diagrama-de-classes.md
│   ├── diagrama-de-pacotes.md
│   ├── diagrama-de-componentes.md
│   └── /img                     # 🖼️ Capturas de tela usadas no README.
│
├── /src                         # 🖥️ API Express (Controller e Model)
│   ├── server.ts                # 🚀 Inicialização do Express.
│   ├── middleware.ts            # 🛡️ logado, soCliente, soAgente.
│   ├── models.ts                # 🧬 Entidades e coleções.
│   ├── validacao.ts             # ✅ Helpers de validação de entrada.
│   ├── mongo.ts                 # 🔌 Repositório genérico sobre o MongoDB.
│   ├── seed.ts                  # 🌱 Dados de exemplo.
│   └── /controllers             # 🎮 auth, clientes, agentes, automoveis, pedidos, contratos.
│
├── /e2e                         # 🧪 Testes end-to-end (Playwright)
├── playwright.config.ts
│
└── /frontend                    # 💻 React + Vite (View)
    ├── package.json
    ├── package-lock.json
    ├── index.html
    ├── vite.config.ts           # 🔁 Proxy de /api para o Express.
    └── /src
        ├── main.tsx, App.tsx    # 🚪 Entrada e rotas.
        ├── api.ts, auth.tsx     # 🔌 Cliente HTTP e contexto de login.
        ├── types.ts, styles.css
        ├── /components          # 🧱 Layout, Campo.
        └── /pages               # 📄 Login, Clientes, Agentes, Automóveis, Pedidos, Avaliar e Contratos.
```

---

## 🎥 Demonstração

Fluxos principais para a apresentação:

1. **Cliente:** registrar-se → login → listar automóveis → criar pedido → consultar status → editar/cancelar.
2. **Agente:** login → filtrar pedidos "Em análise" → avaliar (aprovar/reprovar com justificativa) → opcionalmente registrar crédito (banco) → colocar pedido aprovado em execução.
3. **Regras:** tentar aprovar pedido cancelado, cadastrar 4º vínculo empregatício e conceder crédito com agente do tipo empresa (todos bloqueados).

| Tela | Captura de Tela |
| :---: | :---: |
| **Login** | **Cadastro de cliente** |
| ![Login](./docs/img/login.png) | ![Cadastro de cliente](./docs/img/cadastro-cliente.png) |
| **Pedidos do cliente** | **Avaliação financeira** |
| ![Pedidos do cliente](./docs/img/pedidos-cliente.png) | ![Avaliação financeira](./docs/img/avaliacao-financeira.png) |

---

## ✨ Qualidade de Código

```bash
npm run check      # verificação de tipos do back-end (tsc)
npm run lint       # ESLint
npm run lint:fix   # corrige o espaçamento automaticamente
npm run format     # Prettier
```

O ESLint usa `typescript-eslint` e `@stylistic/padding-line-between-statements`, que exige linha em branco antes de `return`, entre declarações (`const`/`let`) e estruturas de controle, e entre instruções e declarações.

## 🧪 Testes

Testes **end-to-end** com [Playwright](https://playwright.dev/) simulam usuários reais em navegador (cliente e agentes em sessões separadas). Ficam em `e2e/` e cobrem 44 cenários (24 de interface + 20 de API):

- **Cliente:** cadastro, login (com erro), senha curta, e-mail repetido, limite de 3 vínculos, edição e exclusão da conta, criar/editar/cancelar pedido, período inválido, isolamento entre clientes e bloqueio de telas de agente.
- **Agente:** aprovar com contrato de crédito, reprovar, campos de crédito só para banco, justificativa obrigatória, filtro "Em análise", CRUD de automóveis e de agentes, login do agente criado e impedimento de excluir a si mesmo.
- **API (sem navegador, `e2e/api.spec.ts`):** rotas protegidas, isolamento de pedidos/clientes (IDOR), cliente sem permissão de avaliar/executar/gerenciar agentes e automóveis, impossibilidade de forçar status, limite de 3 vínculos (cadastro e edição), validação de CPF/e-mail/tipos/datas/automóvel inexistente, avaliação financeira (agente, data, parecer, status), contrato somente por banco, pedido cancelado não aprovado/executado/editado e regras de integridade na exclusão.
- **Jornadas:** pedido de Em análise até Contrato em execução, cancelamento de pedido aprovado, pedido cancelado que não pode ser aprovado (aba desatualizada) e privacidade entre dois clientes.

Pré-requisito: `docker compose up -d`. O Playwright sobe a API e o React sozinho (ou reaproveita os que já estiverem rodando) e popula o banco com o seed.

```bash
npx playwright install chromium   # uma vez
npm run test:e2e                  # roda a suíte
npm run test:e2e:ui               # modo interativo
npx playwright show-report        # relatório HTML
```

Sem baixar o Chromium, use o Edge instalado no Windows: `PW_CHANNEL=msedge npm run test:e2e` (PowerShell: `$env:PW_CHANNEL="msedge"; npm run test:e2e`).

---

## ⚠️ Limitações e Pendências

- **Contrato de crédito:** CRUD completo na tela "Contratos" (criar, editar e excluir apenas pelo banco concedente); quando o pedido é cancelado, a situação do contrato passa a "Cancelado". Não há testes e2e específicos para essa tela.
- **Disponibilidade:** não há verificação de conflito de datas entre pedidos do mesmo automóvel.
- **Validação de documentos:** CPF é validado por quantidade de dígitos e unicidade (sem dígito verificador); CNPJ, RG e placa não têm validação de formato.
- **Perfis de agente:** todo agente (empresa ou banco) pode gerenciar agentes e automóveis; a única diferença de permissão é a concessão de crédito, restrita a bancos.
- **Listagens:** as listagens retornam todos os documentos da coleção, sem paginação.
- **Segurança:** não há token CSRF (cookie `SameSite=Lax`) nem limite de tentativas de login; o MongoDB de desenvolvimento não usa autenticação.
- **Sessões em memória:** reiniciar o servidor desloga os usuários.
- **Sem painel administrativo** (opcional no enunciado).
- **Sem testes unitários** (apenas E2E).
- A primeira conta de agente é disponibilizada pelo seed de demonstração; novos agentes podem ser cadastrados por um agente autenticado na tela **Agentes**.

---

## 🔗 Documentações utilizadas

* 📖 [Express](https://expressjs.com/)
* 📖 [React](https://react.dev/) e [React Router](https://reactrouter.com/)
* 📖 [Vite](https://vite.dev/guide/)
* 📖 [Driver MongoDB para Node.js](https://www.mongodb.com/docs/drivers/node/current/)
* 📖 [MongoDB](https://www.mongodb.com/docs/)
* 📖 [Docker](https://docs.docker.com/)
* 📖 [typescript-eslint](https://typescript-eslint.io/) e [ESLint Stylistic](https://eslint.style/)
* 📖 [Mermaid](https://mermaid.js.org/)
* 📖 [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/)

---

## 👥 Autores

| 👤 Nome | :octocat: GitHub | 📤 E-mail |
|---------|-----------------|-----------|
| Maria Eduarda de Paula Brito | [GitHub](https://github.com/maria-brito15) | [mariaeduardadepaulabrito@gmail.com](mailto:mariaeduardadepaulabrito@gmail.com) |

---

## 🤝 Contribuição

1. Faça um `fork` do projeto.
2. Crie uma branch (`git checkout -b feature/minha-feature`).
3. Commit suas mudanças seguindo [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) (`git commit -m 'feat: adiciona X'`).
4. Execute `npm run check` e `npm run lint` antes do push.
5. Faça o `push` e abra um **Pull Request**.

---

## 📄 Licença

Projeto acadêmico. Defina a licença antes de publicar (ex.: MIT).

---
