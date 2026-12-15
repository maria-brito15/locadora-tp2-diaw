# Car rental system

[Português](README.md) · **English**

A web system where customers request car rentals and agents (companies or banks) carry out the financial assessment and follow the request. Assignment for the Web Application Development and Integration course (DIAW) at PUC Minas. The interface is in Portuguese. This is the final version, which accesses MongoDB directly. The earlier version, with RESTHeart, is in [locadora-TP](https://github.com/maria-brito15/locadora-TP).

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB 7](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![tests Playwright](https://img.shields.io/badge/tests-Playwright-2EAD33?logo=playwright&logoColor=white)

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [Business rules](#business-rules)
- [Screens](#screens)
- [Tests](#tests)
- [Limitations](#limitations)

## Features

- Login with two roles: customer and agent (company or bank)
- Customer registration, with up to three employment records
- Car and agent registration
- Rental requests created, edited and cancelled by the customer
- Financial assessment with a justification
- Optional credit contract, granted only by banks

## Tech stack

| Layer | Choice |
|---|---|
| Interface | React 18, React Router 6 and Vite 5 |
| Back end | Express 5 and TypeScript 5.6, on Node.js 22+ |
| Database | MongoDB 7, with the official driver |
| Authentication | express-session and bcryptjs |
| Tests | Playwright |
| Infrastructure | Docker Compose |

## Getting started

```bash
git clone https://github.com/maria-brito15/locadora-tp2-diaw.git
cd locadora-tp2-diaw
```

**With Docker (recommended):** starts the database, creates the demo data and runs the application at `http://localhost:3000`.

```bash
docker compose up --build
docker compose down -v      # deletes the database, to start over
```

**For development:** requires Node.js 22+. The interface runs at `http://localhost:5173`.

```bash
docker compose up -d mongo
npm run install:all
npm run seed
npm run dev                 # terminal 1: API
npm run web                 # terminal 2: interface
```

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Customer | `cliente@demo.com` | `123456` |
| Agent (bank) | `banco@demo.com` | `123456` |
| Agent (company) | `empresa@demo.com` | `123456` |

Customers can sign up on their own. New agents are created by an agent, on the **Agentes** screen.

### Environment variables

Docker Compose already has default values. To change them, copy `.env.example` to `.env`.

| Variable | Description | Docker default |
|---|---|---|
| `PORT` | Application port | `3000` |
| `SESSION_SECRET` | Session key | demo value |
| `MONGO_URL` | MongoDB connection | `mongodb://mongo:27017` |
| `MONGO_DB` | Database name | `locadora` |
| `MONGO_PORT` | MongoDB port on your machine | `27017` |

## Project structure

```
src/
├── server.ts        # Express startup
├── controllers/     # API routes and business rules
├── middleware.ts    # login and role permissions
├── models.ts        # entities and collections
├── mongo.ts         # MongoDB access
└── seed.ts          # demo data
frontend/src/        # React interface
e2e/                 # Playwright tests
docs/                # screenshots
```

## Architecture

The application follows the MVC pattern, with the React interface separate from the Express API:

```
React → /api (Express, session and permissions) → controller → model → MongoDB
```

```mermaid
classDiagram
  Usuario --> Cliente
  Usuario --> Agente
  Cliente "1" *-- "0..3" Emprego
  Cliente "1" -- "*" Pedido
  Pedido "*" -- "1" Automovel
  Pedido "*" -- "0..1" Agente : in charge
  Pedido "1" -- "0..*" Avaliacao
  Avaliacao "*" -- "1" Agente
  Pedido "1" -- "0..1" Contrato
  Contrato "*" -- "1" Agente : bank
  Automovel "*" -- "1" Cliente : owner (if customer)
  Automovel "*" -- "1" Agente : owner (if company or bank)
```

## Business rules

- Customers can only see, edit and cancel their own requests.
- Only agents assess requests, and the assessment records who made it.
- A cancelled request cannot be approved or executed.
- Only bank agents grant credit contracts.
- An owner cannot be deleted while they have cars, nor can a car that has requests.

| Status | Meaning |
|---|---|
| Em análise (under review) | Created by the customer, awaiting assessment |
| Aprovado (approved) | Approved by the agent |
| Reprovado (rejected) | Refused in the financial assessment |
| Cancelado (cancelled) | Cancelled by the customer, while under review or approved |
| Contrato em execução (contract in progress) | Approved and confirmed |

## Screens

**Login**

![Login](docs/img/login.png)

**Customer registration**

![Customer registration](docs/img/cadastro-cliente.png)

**Customer requests**

![Customer requests](docs/img/pedidos-cliente.png)

**Financial assessment**

![Financial assessment](docs/img/avaliacao-financeira.png)

## Tests

The end-to-end tests use Playwright and cover 44 scenarios across the interface, API and permissions. With the database running (`docker compose up -d`):

```bash
npx playwright install chromium   # first time only
npm run test:e2e
npm run check                     # types
npm run lint                      # ESLint
```

## Limitations

- There is no check for date conflicts between requests for the same car.
- The CPF (Brazilian tax ID) is only validated by digit count and uniqueness. CNPJ (company ID), RG (ID card) and license plates are not validated.
- Lists have no pagination, and sessions are kept in memory.
- There is no CSRF token or login attempt limit.
- There are no unit tests.

---

Developed by [Maria Brito](https://mariabdev.netlify.app/)
