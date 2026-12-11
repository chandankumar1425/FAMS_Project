# Financial Asset Management System (FAMS)

ABC Private Limited

## Contents

- [Overview](#overview)
- [Features](#features)
- [Technology stack](#technology-stack)
- [Application architecture](#application-architecture)
- [Installation and setup](#installation-and-setup)
- [Demo credentials](#demo-credentials)
- [Role permissions](#role-permissions)
- [Role-wise testing](#role-wise-testing)
- [Project structure](#project-structure)
- [Backend structure and request flow](#backend-structure-and-request-flow)
- [Frontend structure](#frontend-structure)
- [Database design](#database-design)
- [REST API reference](#rest-api-reference)
- [Depreciation and disposal logic](#depreciation-and-disposal-logic)
- [Build and deployment](#build-and-deployment)
- [Troubleshooting](#troubleshooting)
- [Submission documents](#submission-documents)
- [Security and operational notes](#security-and-operational-notes)

## Overview

FAMS replaces spreadsheet-based asset tracking with a centralized application for asset registration, approval, straight-line depreciation, financial valuation, reporting and disposal. PostgreSQL stores persistent records, while role-based access controls protect financial operations.

## Features

- Login and role-based access for administrators, finance managers and finance executives.
- Asset category management and default useful life.
- Asset registration, approval, rejection and resubmission.
- Monthly depreciation schedules, accumulated depreciation and net book value (NBV).
- Dashboard with approved asset totals and category summaries.
- Asset register, valuation and depreciation reporting; client-side CSV/PDF export.
- Asset disposal with gain/loss calculation and audit history for recorded mutations.
- Administrative user creation and activation/deactivation.

## Technology stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React, TypeScript, Vite | Responsive single-page application |
| UI | Material UI, Tailwind CSS, Recharts | Forms, tables and dashboard charts |
| Data fetching | TanStack Query, Axios | API requests and cached server state |
| Backend | Node.js, Express, TypeScript | REST API and business logic |
| Database | PostgreSQL, Prisma 6 | Relational storage, migrations and transactions |
| Security | JWT, HttpOnly cookies, bcryptjs, Helmet | Authentication and security controls |
| Financial calculations | decimal.js | Decimal arithmetic |
| Reports | jsPDF, jsPDF-AutoTable, Papa Parse | PDF and CSV export |

## Application architecture

```mermaid
flowchart LR
    U[Browser] --> F[React frontend]
    F -->|REST / JSON / cookie| B[Express API]
    B --> A[Authentication and authorization]
    A --> S[Business logic and depreciation]
    S --> P[Prisma ORM]
    P --> D[(PostgreSQL)]
```

## Installation and setup

### Prerequisites

- Node.js 24 LTS (recommended).
- npm, bundled with Node.js.
- PostgreSQL 16 recommended; a running local instance and database credentials.
- pgAdmin 4 or PostgreSQL `psql` command-line client.
- A terminal and web browser. Git is optional when using the supplied ZIP.

Check installation:

```bash
node -v
npm -v
psql --version
```

`psql` is optional if using pgAdmin. Run commands from the indicated directories. Extract the source ZIP and open the directory containing `backend` and `frontend`.

### Step 1: Backend installation

```bash
cd backend
npm ci
```

If `backend/.env.example` is included, copy it to `.env` using PowerShell:

```powershell
Copy-Item .env.example .env
```

On Linux/macOS use `cp .env.example .env` instead. Do not overwrite an existing working `.env` without backing it up.

If the example file is missing, create `backend/.env` manually. Set the following values:

```dotenv
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/fams_db?schema=public"
JWT_SECRET=REPLACE_WITH_RANDOM_SECRET
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Generate a random JWT secret and paste the output into `.env`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

| Variable | Purpose |
|---|---|
| DATABASE_URL | PostgreSQL connection URL; URL-encode special characters in credentials |
| JWT_SECRET | Secret used to sign authentication tokens |
| PORT | Backend HTTP port, default 5000 |
| NODE_ENV | Runtime environment; development locally |
| FRONTEND_URL | Allowed frontend CORS origin |

Never commit real `.env` files or secrets.

### Step 2: Database setup

Choose **one** of the following options. Use a new empty database for a fresh installation. Do not reset an existing database containing important records.

#### Option A — Import the supplied SQL file (recommended for demonstration)

Create `fams_db` in pgAdmin, or run:

```bash
psql -U postgres -c "CREATE DATABASE fams_db;"
```

In pgAdmin select the new database, open Query Tool, load `04_FAMS_Database.sql` and execute it. Alternatively:

```bash
psql -U postgres -d fams_db -v ON_ERROR_STOP=1 -f "../04_FAMS_Database.sql"
```

Run this command from the backend directory. The SQL includes schema and fictional sample records. With `DATABASE_URL` pointing to the imported database, run from `backend`:

```bash
npx prisma migrate resolve --applied 20261209181355_initial_setup
npx prisma generate
npx prisma migrate status
```

The resolve command records the existing migration without recreating its tables. Use it only after a successful import of the matching schema. Do not seed again unless needed.

#### Option B — Prisma migrations and demo users

Create a new empty `fams_db` using pgAdmin or the command above, then from `backend` run:

```bash
npx prisma migrate deploy
npx prisma generate
npx tsx prisma/seed.ts
```

The active seed script creates three demo users only. Create categories and assets through the UI, or use Option A for prepopulated financial records. Existing users are not overwritten by the seed script.

Inspect records using:

```bash
npx prisma studio
```

### Step 3: Start the backend

From `backend`:

```bash
npm run dev
```

API base URL: `http://localhost:5000/api/v1`

Health check: <http://localhost:5000/api/v1/health>

Expected response:

```json
{"success":true,"message":"FAMS backend is running"}
```

### Step 4: Frontend installation and startup

Open a second terminal in the project root:

```bash
cd frontend
npm ci
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux/macOS: `cp .env.example .env`.

Set `frontend/.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Start Vite:

```bash
npm run dev
```

Open <http://localhost:5173>. Keep both terminals running. Use `localhost` consistently to avoid cookie/origin mismatches. If Vite selects a different port, update `FRONTEND_URL` accordingly and restart the backend.

## Demo credentials

| Role | Email | Password |
|---|---|---|
| Administrator | admin@fams.com | Fams@123 |
| Finance Manager | manager@fams.com | Fams@123 |
| Finance Executive (`ACCOUNTANT`) | executive@fams.com | Fams@123 |

These are local demonstration credentials only. Replace or disable them before production deployment.

## Role permissions

| Operation | Administrator | Finance Manager | Finance Executive |
|---|---|---|---|
| View assets, categories, dashboard and valuation | Yes | Yes | Yes |
| Create/update categories | Yes | Yes | No |
| Delete categories | Yes | No | No |
| Register assets | No | No | Yes |
| Edit own pending/rejected assets | No | No | Yes |
| Approve/reject pending assets | No | Yes | No |
| Dispose approved assets | Yes | Yes | No |
| Manage users | Yes | No | No |
| View audit logs | Yes | Yes | No |

Categories associated with existing assets must not be deleted, to maintain database integrity.

## Role-wise testing

Use the demo accounts above. Log out before switching roles, or use separate browser sessions.

### Administrator

1. Log in with the administrator account.
2. Create an asset category and set its default useful life.
3. Edit the category and check that the changes are saved.
4. Delete an unused category. A category linked to an asset should not be deleted.
5. Create a demo user and deactivate it. Check that the inactive user cannot log in.
6. Check the dashboard, asset register and audit logs.

### Finance Executive

1. Log in with the executive account.
2. Register an asset using an existing category, purchase cost of 100,000, residual value of 10,000 and useful life of 5 years.
3. Check that the asset has PENDING status.
4. Edit the pending asset and save it.
5. After a manager rejects an asset, correct the details and resubmit it. Check that it returns to PENDING.
6. Verify that approval, disposal and user management are not permitted.

### Finance Manager

1. Log in with the manager account.
2. Open the pending asset registered by the executive and approve it.
3. Check that the asset has APPROVED status and appears in valuation and depreciation reports.
4. Verify the monthly depreciation of 1,500 for the example asset. After 24 completed months, the expected NBV is 64,000.
5. Reject another pending asset with remarks and verify the rejection status.
6. Dispose an approved asset using a valid disposal date and sale value. Verify the gain or loss against NBV at disposal.
7. Check the audit logs and export available reports in CSV and PDF formats.

### Common checks

- Verify that all roles can access the permitted dashboard, asset register and valuation screens.
- Check search, filters and report exports against the displayed data.
- Send protected API requests without a login cookie; expect 401.
- Send requests using a role without the required permission; expect 403.
- Verify that invalid financial inputs and duplicate asset codes are rejected.

Follow these steps to verify application functionality and role-based access.

## Project structure

```text
FAMS_Project/
├── README.md
├── 01_Technology_Stack.pdf
├── 02_Application Architecture.png
├── 03_Database ER Diagram.pdf
├── 04_FAMS_Database.sql
├── 06_Server_Configuration.pdf
├── 07_FAMS_Software_Testing.pdf
├── FAMS_Technical_Presentation.pptx
├── backend/
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.ts
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── config/
│       ├── controllers/
│       ├── middlewares/
│       ├── routes/
│       ├── services/
│       ├── types/
│       └── utils/
└── frontend/
    ├── .gitignore
    ├── .env.example
    ├── package.json
    ├── package-lock.json
    ├── vite.config.ts
    ├── public/
    └── src/
        ├── App.tsx
        ├── main.tsx
        ├── api/
        ├── assets/
        ├── components/
        ├── context/
        ├── layouts/
        ├── pages/auth/
        ├── routes/
        ├── types/
        └── utils/
```

## Backend structure and request flow

| File or directory | Responsibility |
|---|---|
| `src/server.ts` | Server entry point |
| `src/app.ts` | Express application setup |
| `src/config/` | Application configuration |
| `src/routes/` | API endpoint definitions |
| `src/controllers/` | Request handling and responses |
| `src/middlewares/` | Authentication, authorization and request middleware |
| `src/services/` | Business logic and financial calculations |
| `src/types/`, `src/utils/` | Shared types and helper functions |
| `prisma/schema.prisma` | Database models and relationships |
| `prisma/migrations/` | Database schema changes |
| `prisma/seed.ts` | Demo user setup |

A protected request passes through the Express routes and authentication/role checks before the controller handles it. Business logic uses Prisma to read or update PostgreSQL records. The API returns JSON to the frontend.

## Frontend structure

| Directory | Responsibility |
|---|---|
| `src/api/` | API communication |
| `src/context/` | Shared application state, including authentication |
| `src/components/` | Reusable UI components |
| `src/layouts/` | Application layouts |
| `src/pages/auth/` | Login, dashboard and asset management pages |
| `src/routes/` | Navigation and route configuration |
| `src/types/`, `src/utils/` | Shared types and utilities |

## Database design

| Entity | Responsibility |
|---|---|
| User | Authentication and roles |
| Category | Classification and useful life |
| Asset | Financial and lifecycle details |
| Approval | Approval/rejection history |
| Disposal | Disposal valuation and gain/loss |
| AuditLog | User actions and change history |

Assets belong to a category and creator, can have multiple approvals and at most one disposal. Users are referenced by creation, review, disposal and audit records. Depreciation is calculated dynamically, not stored in a separate schedule table.

### Database relationships

| Relationship | Cardinality |
|---|---|
| User → Asset | One-to-many |
| Category → Asset | One-to-many |
| Asset → Approval | One-to-many |
| Asset → Disposal | One-to-zero-or-one |
| User → Approval | One-to-many |
| User → Disposal | One-to-many |
| User → AuditLog | One-to-many |

Primary keys uniquely identify records, while foreign keys maintain referential integrity.

## REST API reference

All paths below are relative to `/api/v1`. Authenticated requests use the `token` cookie issued by login. Axios sends credentials automatically. A = ADMIN, M = FINANCE_MANAGER, E = ACCOUNTANT.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Health check |
| POST | `/auth/login` | Public | Authenticate |
| GET | `/auth/me` | A/M/E | Current user |
| POST | `/auth/logout` | Public | Clear login cookie |
| GET | `/categories` | A/M/E | List categories |
| GET | `/categories/:id` | A/M/E | Category details |
| POST | `/categories` | A/M | Create category |
| PUT | `/categories/:id` | A/M | Update category |
| DELETE | `/categories/:id` | A | Delete category |
| GET | `/assets` | A/M/E | Asset register |
| GET | `/assets/:id` | A/M/E | Asset details and approvals |
| POST | `/assets` | E | Register asset |
| PUT | `/assets/:id` | E | Edit own pending/rejected asset |
| PATCH | `/assets/:id/approve` | M | Approve pending asset |
| PATCH | `/assets/:id/reject` | M | Reject pending asset with remarks |
| GET | `/assets/:id/depreciation` | A/M/E | Approved/disposed asset schedule |
| POST | `/assets/:id/dispose` | A/M | Dispose approved asset |
| GET | `/disposals` | A/M/E | Disposal history |
| GET | `/valuation` | A/M/E | Approved asset valuations |
| GET | `/dashboard` | A/M/E | Financial summary |
| GET | `/users` | A | List users |
| POST | `/users` | A | Create user |
| PATCH | `/users/:id` | A | Change active status |
| GET | `/audit-logs` | A/M | Recent audit history |

Reports are exported on the frontend; no separate CSV/PDF download API is required. API failures may return 400, 401, 403, 404, 409 or 500 depending on the route and condition.

### Example requests

Login (`POST /api/v1/auth/login`):

```json
{"email":"executive@fams.com","password":"Fams@123"}
```

Asset registration (`POST /api/v1/assets`):

```json
{
  "assetCode": "DEMO-001",
  "name": "Office Laptop",
  "categoryId": "REPLACE_WITH_EXISTING_CATEGORY_UUID",
  "purchaseDate": "2024-12-01",
  "capitalizationDate": "2024-12-01",
  "purchaseCost": 100000,
  "residualValue": 10000,
  "usefulLife": 5,
  "depreciationMethod": "STRAIGHT_LINE"
}
```

Approval/rejection body: `{"remarks":"Reviewed financial details"}`. Rejection requires nonempty remarks. Disposal body: `{"disposalDate":"2026-12-01","saleValue":70000}`; use a valid date not later than today.

## Depreciation and disposal logic

- Annual depreciation = (purchase cost − residual value) / useful life in years.
- Monthly depreciation = depreciable amount / (useful life × 12).
- Accumulated depreciation is based on completed months, capped at the depreciable amount.
- NBV = purchase cost − accumulated depreciation.
- Disposal gain/loss = sale value − NBV at disposal.

Example: cost INR 100,000; residual INR 10,000; life 5 years. Annual depreciation is INR 18,000 and monthly depreciation INR 1,500. After exactly 24 completed months, accumulated depreciation is INR 36,000 and NBV INR 64,000. Depreciation stops at disposal or the residual value floor. Dashboard financial totals include currently approved assets only.

## Build and deployment

Backend (from `backend`):

```bash
npx prisma generate
npm run build
npm start
```

Frontend (from `frontend`):

```bash
npm run build
npm run preview
```

Vite preview is for local build inspection, not production hosting. Production proposal: Ubuntu, Nginx serving `frontend/dist`, reverse proxy for `/api/v1`, PM2 running `backend/dist/server.js`, and PostgreSQL with restricted access. Configure HTTPS, production environment variables and a same-origin API base such as `/api/v1` before building the frontend. Back up the database regularly and test restoration. See the server configuration document for deployment details.

## Troubleshooting

| Issue | Action |
|---|---|
| Database connection fails | Verify PostgreSQL service, port, credentials and DATABASE_URL |
| Prisma client missing | Run `npx prisma generate` from backend |
| Tables already exist | Do not rerun SQL; check migration status and use the correct setup option |
| Login fails | Verify seed/import, active account, JWT_SECRET and matching frontend origin |
| CORS or cookie errors | Use consistent localhost URLs and restart after env changes |
| Port already in use | Stop conflicting process or update ports and both environment files |
| Depreciation is zero | Check approval status, capitalization date and completed months |
| Dependency/build failure | Check Node compatibility, lockfile and compiler output; do not blindly upgrade dependencies |

## Submission documents

- Technology stack and selection rationale
- Application architecture diagram
- Database ER diagram
- `04_FAMS_Database.sql` — importable sample database
- Complete source ZIP
- Server configuration document
- Basic software testing document
- `README.md` — this guide
- Presentation (separate assignment deliverable)

## Security and operational notes

- Keep environment files and sensitive credentials outside source control.
- JWT authentication and role-based access control protect application resources.
- Restrict database access to authorized services.
- Configure HTTPS for production deployment.
- Replace or disable demo credentials before production use.
- Audit logs record supported application activities and financial operations for authorized review.
- Regular database backups, monitoring and additional integration testing are recommended before production deployment.
