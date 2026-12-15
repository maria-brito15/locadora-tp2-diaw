# Sistema de aluguel de automóveis

**Português** · [English](README.en.md)

Sistema web em que clientes pedem o aluguel de automóveis e agentes (empresas ou bancos) fazem a análise financeira e acompanham o pedido. Trabalho da disciplina de Desenvolvimento e Integração de Aplicações Web (DIAW), da PUC Minas. Esta é a versão final, que acessa o MongoDB diretamente. A versão anterior, com RESTHeart, está em [locadora-TP](https://github.com/maria-brito15/locadora-TP).

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB 7](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![tests Playwright](https://img.shields.io/badge/tests-Playwright-2EAD33?logo=playwright&logoColor=white)

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Como executar](#como-executar)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Arquitetura](#arquitetura)
- [Regras de negócio](#regras-de-negócio)
- [Telas](#telas)
- [Testes](#testes)
- [Limitações](#limitações)

## Funcionalidades

- Login com dois perfis: cliente e agente (empresa ou banco)
- Cadastro de clientes, com até três vínculos de emprego
- Cadastro de automóveis e de agentes
- Pedidos de aluguel criados, editados e cancelados pelo cliente
- Avaliação financeira com justificativa
- Contrato de crédito opcional, concedido só por bancos

## Tecnologias

| Camada | Escolha |
|---|---|
| Interface | React 18, React Router 6 e Vite 5 |
| Back-end | Express 5 e TypeScript 5.6, em Node.js 22+ |
| Banco de dados | MongoDB 7, com o driver oficial |
| Autenticação | express-session e bcryptjs |
| Testes | Playwright |
| Infraestrutura | Docker Compose |

## Como executar

```bash
git clone https://github.com/maria-brito15/locadora-tp2-diaw.git
cd locadora-tp2-diaw
```

**Com Docker (recomendado):** sobe o banco, cria os dados de demonstração e inicia a aplicação em `http://localhost:3000`.

```bash
docker compose up --build
docker compose down -v      # apaga o banco, para recomeçar do zero
```

**Para desenvolver:** requer Node.js 22+. A interface fica em `http://localhost:5173`.

```bash
docker compose up -d mongo
npm run install:all
npm run seed
npm run dev                 # terminal 1: API
npm run web                 # terminal 2: interface
```

### Contas de demonstração

| Perfil | E-mail | Senha |
|---|---|---|
| Cliente | `cliente@demo.com` | `123456` |
| Agente (banco) | `banco@demo.com` | `123456` |
| Agente (empresa) | `empresa@demo.com` | `123456` |

Clientes podem se cadastrar sozinhos. Novos agentes são criados por um agente, na tela **Agentes**.

### Variáveis de ambiente

O Docker Compose já tem valores padrão. Para mudá-los, copie `.env.example` para `.env`.

| Variável | Descrição | Padrão no Docker |
|---|---|---|
| `PORT` | Porta da aplicação | `3000` |
| `SESSION_SECRET` | Chave da sessão | valor de demonstração |
| `MONGO_URL` | Conexão com o MongoDB | `mongodb://mongo:27017` |
| `MONGO_DB` | Nome do banco | `locadora` |
| `MONGO_PORT` | Porta do MongoDB na sua máquina | `27017` |

## Estrutura do projeto

```
src/
├── server.ts        # inicialização do Express
├── controllers/     # rotas da API e regras de negócio
├── middleware.ts    # login e permissões por perfil
├── models.ts        # entidades e coleções
├── mongo.ts         # acesso ao MongoDB
└── seed.ts          # dados de demonstração
frontend/src/        # interface em React
e2e/                 # testes com Playwright
docs/                # imagens das telas
```

## Arquitetura

A aplicação segue o padrão MVC, com a interface em React separada da API em Express:

```
React → /api (Express, sessão e permissões) → controller → model → MongoDB
```

```mermaid
classDiagram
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
  Automovel "*" -- "1" Agente : proprietário (se empresa ou banco)
```

## Regras de negócio

- O cliente só vê, edita e cancela os próprios pedidos.
- Só agentes avaliam pedidos, e a avaliação registra quem a fez.
- Um pedido cancelado não pode ser aprovado nem executado.
- Só agentes do tipo banco concedem contrato de crédito.
- Um proprietário não pode ser excluído enquanto tiver automóveis, nem um automóvel que tenha pedidos.

| Status | Significado |
|---|---|
| Em análise | Criado pelo cliente, aguarda avaliação |
| Aprovado | Aprovado pelo agente |
| Reprovado | Recusado na análise financeira |
| Cancelado | Cancelado pelo cliente, quando em análise ou aprovado |
| Contrato em execução | Aprovado e confirmado |

## Telas

**Login**

![Login](docs/img/login.png)

**Cadastro de cliente**

![Cadastro de cliente](docs/img/cadastro-cliente.png)

**Pedidos do cliente**

![Pedidos do cliente](docs/img/pedidos-cliente.png)

**Avaliação financeira**

![Avaliação financeira](docs/img/avaliacao-financeira.png)

## Testes

Os testes ponta a ponta usam o Playwright e cobrem 44 cenários, entre interface, API e permissões. Com o banco em execução (`docker compose up -d`):

```bash
npx playwright install chromium   # só na primeira vez
npm run test:e2e
npm run check                     # tipos
npm run lint                      # ESLint
```

## Limitações

- Não há verificação de conflito de datas entre pedidos do mesmo automóvel.
- O CPF é validado só pela quantidade de dígitos e por ser único. CNPJ, RG e placa não são validados.
- As listas não têm paginação, e as sessões ficam em memória.
- Não há token CSRF nem limite de tentativas de login.
- Não há testes unitários.

---

Desenvolvido por [Maria Brito](https://mariabdev.netlify.app/)
