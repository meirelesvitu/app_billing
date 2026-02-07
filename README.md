# App Billing (React + Firebase)

Aplicativo web de faturamento com **React + TypeScript + Material UI + Recharts** no frontend e **Firebase Authentication + Firestore + Cloud Functions** no backend.

## Estrutura

- `web/`: frontend (Vite + React + TS)
- `functions/`: backend (Cloud Functions v2 + Admin SDK)
- `firestore.rules`: regras de segurança com RBAC (admin/standard)
- `firestore.indexes.json`: índices compostos para performance

## Funcionalidades

- Autenticação com e-mail/senha (Firebase Auth)
- RBAC:
  - `admin`: acesso ao painel administrativo + gestão de roles
  - `standard`: acesso completo ao app, sem acesso admin
- Dashboard com:
  - filtros de período (mês atual, 3/6/12 meses)
  - cards de KPI
  - gráficos (linha, pizza, barra)
- Lançamentos:
  - listagem com paginação (`limit` + `nextPageToken`)
  - criação/edição/exclusão lógica
- Categorias:
  - CRUD + ativação/desativação
- Administração:
  - listar usuários
  - alterar role
  - auditoria

## Modelo de dados (Firestore)

- `users/{uid}`: `{ role, name, email, createdAt }`
- `categories/{id}`: `{ name, group, active, createdAt, updatedAt }`
- `transactions/{id}`:
  - `date`, `type`, `flow`, `amountCents`, `categoryId`, `description`
  - `paymentMethod?`, `status?`, `createdBy`, `createdAt`, `updatedAt`, `isDeleted?`
- `audit/{id}` (opcional): `{ timestamp, uid, action, entity, entityId, details }`
- `aggregates/{YYYY-MM}` (opcional, atualizado por trigger)

## Setup

### 1) Pré-requisitos

- Node 20+
- Firebase CLI (`npm i -g firebase-tools`)

### 2) Configurar frontend

```bash
cd web
npm install
cp .env.example .env
```

Crie `web/.env` com:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### 3) Configurar functions

```bash
cd ../functions
npm install
npm run build
```

### 4) Rodar emuladores

```bash
cd ..
firebase emulators:start
```

### 5) Subir frontend

```bash
cd web
npm run dev
```

## Deploy

```bash
cd web && npm run build && cd ..
firebase deploy --only functions,firestore,hosting
```

## Endpoints (Callable Functions)

- `transactionsUpsert`
- `transactionsDelete`
- `transactionsList`
- `dashboardSummary`
- `categoriesList`
- `categoriesUpsert`
- `adminSetRole` (admin-only)
- `adminListUsers` (admin-only)
- `adminGetAudit` (admin-only)

## Testes mínimos (Functions)

```bash
cd functions
npm test
```

Testes implementados:
- validação de schema de transação
- validação de schema de categoria

