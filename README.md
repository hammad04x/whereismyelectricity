# PowerGrid

### Electricity Outage, Maintenance & Restoration Information Platform

> A centralized, area-based communication platform that helps residents in Banaskantha District, Gujarat, find reliable information about power outages and helps authorized electricity department employees publish and manage outage updates.

**PowerGrid** connects three groups: residents, electricity department employees, and system administrators. Residents can search for their locality and view planned shutdowns or emergency outages without creating an account. Employees can publish outage announcements and update restoration progress. Administrators can manage users, departments, audit records, and soft-deleted data.

PowerGrid is a full-stack, integrated Next.js application. It is not a grid-monitoring or remote electricity-control system: it does not detect faults automatically or switch infrastructure. Authorized staff provide and update the public information.

---

## Table of Contents

- [Why PowerGrid Exists](#why-powergrid-exists)
- [Use in Daily Life](#use-in-daily-life)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [How the Application Works](#how-the-application-works)
- [User Roles](#user-roles)
- [Application Pages](#application-pages)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Development Accounts](#development-accounts)
- [REST API](#-rest-api-endpoints-apiv1)
- [Security](#security)
- [Testing](#-automated-testing)
- [Database and Data Policy](#database-and-data-policy)
- [Deployment](#deployment)
- [Current Scope and Limitations](#current-scope-and-limitations)

---

## Why PowerGrid Exists

When an electricity supply stops, people commonly need to know:

- Is this a planned maintenance shutdown or an unexpected emergency outage?
- Which towns, villages, or feeder areas are affected?
- What caused the disruption?
- When might the supply return?
- Has the restoration estimate changed?
- Has power been restored in my area?
- Where can I view the complete status history?

Traditional phone calls, notices, local groups, and word of mouth may provide incomplete or conflicting information. PowerGrid centralizes these updates into one searchable platform and preserves a chronological public status history.

## Use in Daily Life

### For Residents and Businesses

- Check whether a known locality is affected before leaving home.
- Plan household work around an announced maintenance shutdown.
- Prepare for possible disruptions in shops, hospitals, farms, and cold-storage facilities.
- Review an estimated restoration time while understanding that it is not a guarantee.
- Search for outages by city, village, taluka, feeder, priority, status, or outage type.
- Open an interactive map to see nearby affected and normal locations.
- View an outage timeline to see when the cause, expected restoration time, or status changed.

### For Field Employees

- Publish an urgent emergency outage with the affected locations and priority.
- Schedule planned maintenance in advance.
- Add or revise the estimated restoration time.
- Share progress updates and operational notes.
- Mark a feeder or area restored or cancel a schedule when required.
- View only the outages and areas covered by the employee's assigned department and jurisdiction.

### For Department and System Administrators

- Manage departments and their feeders.
- Create employee accounts and assign roles or territorial coverage.
- Activate or deactivate accounts and revoke sessions.
- Monitor active, scheduled, and restored outages.
- Review audit events and investigate operational changes.
- Recover soft-deleted records through an administrative recovery console.

## Features

### Public Features

- No-login outage discovery.
- Home dashboard with live public statistics.
- Interactive Leaflet/OpenStreetMap map.
- District, taluka, city, village, feeder, and area coverage.
- Search and filtering for outages and planned shutdowns.
- Detailed outage pages with chronological update timelines.
- Locality status pages and nearby outage lookup.
- Responsive layouts for mobile, tablet, and desktop.
- Readable status, priority, affected-area, and estimated-restoration information.

### Employee Features

- Secure email or employee-code login.
- Employee dashboard and assigned-area overview.
- Planned maintenance scheduling with multiple affected areas.
- Emergency outage announcements.
- Status and restoration-estimate updates.
- Restoration and cancellation workflows.
- Server-side role and department authorization.

### Administration Features

- Global and departmental dashboards.
- Employee provisioning and account status management.
- Department and feeder management.
- Audit-log search and payload inspection.
- Soft-deleted record recovery.
- Session revocation on account deactivation.

### Data and Reliability Features

- UUID-based database records.
- Audit attribution for record creation and updates.
- Soft deletion instead of permanent row deletion.
- Immutable audit-event design for operational traceability.
- Public response serializers that avoid exposing private employee details.
- State-machine and validator-based outage workflows.

---

## Technology Stack

| Area | Technology |
|---|---|
| **Frontend framework** | Next.js 14 App Router |
| **UI library** | React 18 |
| **Programming language** | JavaScript (ES modules) and JSX |
| **Styling** | Tailwind CSS 3 |
| **Maps** | Leaflet 1.9 + OpenStreetMap |
| **Backend/API** | Next.js Route Handlers with REST-style `/api/v1` endpoints |
| **Runtime** | Node.js |
| **Database** | PostgreSQL |
| **ORM** | Prisma 5 |
| **Validation** | Zod 3 |
| **Forms** | React Hook Form |
| **Charts** | Recharts |
| **Icons** | Lucide React |
| **Date utilities** | date-fns |
| **Authentication utilities** | `jose` and database-backed sessions |
| **Password hashing** | bcryptjs |
| **Testing** | Vitest |
| **Module path alias** | `@/*` → `src/*` |

No separate Express server or external frontend framework is used. The browser application, server route handlers, services, repositories, and database access run inside one integrated Next.js project.

## How the Application Works

```text
Browser / Resident
       │
       ▼
Public Next.js Pages ──► Public API Route Handlers
                               │
Employee/Admin Pages ──► Protected API Route Handlers
                               │
                         Authorization & Validation
                               │
                             Services
                               │
                          Repositories
                               │
                         Prisma ORM
                               │
                         PostgreSQL
```

The application separates concerns into:

- **App pages**: presentation and route entry points.
- **API routes**: HTTP request handling and authorization.
- **Services**: outage, location, employee, and business workflows.
- **Repositories**: reusable database query logic.
- **Validators**: request validation using Zod.
- **Serializers**: public-safe response formatting.
- **Prisma schema**: models, enum values, relations, and audit fields.

## User Roles

| Role | Typical Responsibilities | Access Scope |
|---|---|---|
| `SUPER_ADMIN` | Manage the entire system, workforce, departments, audit ledger, and recovery console | System-wide |
| `DEPARTMENT_ADMIN` | Oversee a department or division and manage assigned operations | Assigned department |
| `EMPLOYEE` | Publish and maintain outage information | Assigned department, feeders, and areas |
| Public visitor | Discover outage information | Public pages and read-only APIs |

## Project Structure

```text
src/
├── app/                  # Next.js App Router pages and API route handlers
│   ├── (public)/         # Public pages: home, map, areas, outages
│   ├── (auth)/           # Employee authentication pages
│   ├── employee/         # Employee dashboard and outage workflows
│   ├── admin/            # Super-admin dashboards and management pages
│   └── api/v1/           # REST API route handlers
├── components/           # Public, employee, admin, UI, form, and map components
├── data/                 # Banaskantha boundary and map data
├── lib/                  # Authentication, Prisma, authorization, rate limiting, errors
├── repositories/         # Database access abstractions
├── serializers/          # Public-safe response formatting
├── services/             # Business and domain operations
└── validators/           # Zod request validation

prisma/
├── schema.prisma         # Database models, relations, and enums
├── seed.js               # Development and demonstration data
└── migrations/           # Prisma migration history

tests/
├── unit/                 # State, validation, minimization, and utility tests
└── integration/          # API, security, database, and workflow tests

docs/                     # Testing, security, and production-readiness reports
scripts/                  # Database backup and maintenance scripts
```

---

## Quick Start

### Prerequisites

- Node.js 20 or later
- npm
- PostgreSQL 14 or later, or a compatible hosted PostgreSQL service
- A secure 64-character random authentication secret for production

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Set the database and application values:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/DATABASE?pgbouncer=true"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
AUTH_SECRET="replace-with-a-long-random-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
APPLICATION_URL="http://localhost:3000"
NEXTAUTH_URL="http://localhost:3000"
TIMEZONE="Asia/Kolkata"
NODE_ENV="development"
```

The `DATABASE_URL` is used for application queries. The `DIRECT_URL` is used by Prisma migrations when connecting through a pooler.

### 3. Generate the Prisma Client

```bash
npm run prisma:generate
```

### 4. Apply Database Migrations

```bash
npm run prisma:migrate
```

### 5. Seed Development Data

```bash
npm run prisma:seed
```

The seed creates an example Gujarat geographic hierarchy, departments, feeders, areas, employee accounts, and demonstration outage records.

### 6. Start Development Mode

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 7. Build and Run Production Mode

```bash
npm run build
npm start
```

---

## Development Accounts

The seed script provides demonstration accounts for local development. Replace or remove seed credentials before using the application in production.

| Role | Example Login Identifier | Example Password | Access Area |
|---|---|---|---|
| Super Administrator | `admin@powergrid.gov.in` | `Admin@12345` | `/admin/dashboard` |
| Department Administrator | `dept.palanpur@powergrid.gov.in` | `Dept@12345` | Palanpur division |
| Department Administrator | `dept.deesa@powergrid.gov.in` | `Dept@12345` | Deesa division |
| Field Employee | `emp.palanpur@powergrid.gov.in` | `Emp@12345` | Palanpur feeder coverage |
| Field Employee | `emp.deesa@powergrid.gov.in` | `Emp@12345` | Deesa feeder coverage |
| Substation Employee | `emp.ambaji@powergrid.gov.in` | `Emp@12345` | Ambaji grid coverage |

The login page offers a development autofill helper. Public pages do not require any account.

## Application Pages

### Public Pages

| Route | Purpose |
|---|---|
| `/` | Home dashboard, statistics, locality search, active and upcoming information |
| `/map` | Interactive outage and feeder map with synchronized location details |
| `/outages` | Searchable outage and restoration history |
| `/outages/[id]` | Outage details and status timeline |
| `/planned-shutdowns` | Planned maintenance schedule |
| `/areas` | District and locality directory |
| `/areas/[id]` | Locality details and nearby active disruptions |
| `/about` | Project purpose, scope, and data principles |

### Employee and Department Pages

| Route | Purpose |
|---|---|
| `/employee-login` | Secure employee authentication |
| `/employee/dashboard` | Operational dashboard and quick actions |
| `/employee/outages` | Department outage listing and filters |
| `/employee/outages/new-planned` | Create a planned shutdown |
| `/employee/outages/new-emergency` | Create an emergency outage |
| `/employee/outages/[id]` | Update status, estimate, restore, or cancel an outage |

### Super-Administrator Pages

| Route | Purpose |
|---|---|
| `/admin/dashboard` | System-wide statistics and recent activity |
| `/admin/employees` | Employee provisioning and account management |
| `/admin/departments` | Department and jurisdiction management |
| `/admin/audit-logs` | Searchable operational audit ledger |
| `/admin/recovery` | Browse and restore soft-deleted records |

---

## REST API Endpoints (`/api/v1`)

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/auth/login` | Sign in with email or employee code |
| `POST` | `/api/v1/auth/logout` | Revoke the current session |
| `GET` | `/api/v1/auth/me` | Return the current authenticated session context |

### Public Information

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/map` | Return mapped locations and public outage status |
| `GET` | `/api/v1/outages` | List outages with search and pagination |
| `GET` | `/api/v1/outages/:id` | Return public outage details and timeline |
| `GET` | `/api/v1/public/statistics` | Return public outage counts |
| `GET` | `/api/v1/areas` | Search public geographic areas |
| `GET` | `/api/v1/areas/:id` | Return area details and disruptions |
| `GET` | `/api/v1/public/locations` | Resolve and list supported locations |
| `GET` | `/api/v1/public/location/resolve` | Resolve coordinates or location data |
| `GET` | `/api/v1/public/outages/nearby` | Find nearby public outages |

### Employee Operations

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/employee/outages` | List authorized department outages |
| `POST` | `/api/v1/employee/outages` | Create planned or emergency outage |
| `GET` | `/api/v1/employee/outages/:id` | Load outage operational details |
| `POST` | `/api/v1/employee/outages/:id/status` | Update status or restoration estimate |
| `POST` | `/api/v1/employee/outages/:id/restore` | Mark the outage restored |
| `POST` | `/api/v1/employee/outages/:id/cancel` | Cancel an outage or planned schedule |

### Administration

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/admin/dashboard` | Return global administrative metrics |
| `GET/POST` | `/api/v1/admin/employees` | List or provision employees |
| `PATCH` | `/api/v1/admin/employees/:id/status` | Activate or deactivate an employee |
| `GET/POST` | `/api/v1/admin/departments` | List or create departments |
| `GET` | `/api/v1/admin/feeders` | List feeders |
| `GET` | `/api/v1/admin/audit-logs` | Search audit events |
| `GET` | `/api/v1/admin/recovery` | Browse soft-deleted records |
| `POST` | `/api/v1/admin/recovery/restore` | Restore a soft-deleted record |

API responses use centralized handling and public serializers. Authentication and authorization are checked on the server; browser storage is not trusted as the source of truth.

---

## Security

PowerGrid includes multiple layers of security:

- HttpOnly authentication cookies.
- Database-backed sessions with session revocation support.
- bcrypt password hashing.
- SHA-256 token handling where applicable.
- Server-side role and permission checks.
- Department and feeder scope enforcement.
- Zod input validation.
- Sliding-window API rate limiting.
- Centralized error and response handling.
- Public data minimization that excludes password hashes, internal tokens, private notes, and unnecessary employee identity details.
- Safe relationship behavior for database deletion constraints.
- Account deactivation and session invalidation.
- Test coverage for missing authentication, cookie tampering, role substitution, IDOR attempts, and expired or revoked sessions.

An estimated restoration time is public operational information. It must not be presented as a guarantee.

### Security Recommendations Before Production

- Generate a strong random `AUTH_SECRET` and store it in a secret manager.
- Use HTTPS and secure production cookies.
- Replace all seed passwords and remove demonstration autofill credentials.
- Restrict database credentials and never commit `.env` files.
- Enable PostgreSQL backups and test restoration procedures.
- Configure logging and monitoring for authentication and administrative activity.
- Use a real notification provider if email or SMS delivery is required.
- Restrict production administrative accounts and apply least privilege.

---

## Automated Testing

Run the complete suite:

```bash
npm test
```

Watch mode is available during development:

```bash
npm run test:watch
```

The test suite covers:

- Prisma schema and mandatory audit-field conventions.
- Prohibition of physical deletion calls.
- Data minimization and public serialization.
- Outage state transitions and scheduling rules.
- Geographic coordinate and Haversine-distance calculations.
- Location resolution and nearby-outage behavior.
- Database repository operations and credential authentication.
- API response and workflow behavior.
- Session tampering and role-privilege prevention.
- Authorization and IDOR protection.
- Security penetration and OWASP-style scenarios.
- Performance benchmark scenarios.
- UI live workflow scenarios.

Test reports are documented in `docs/testing/`.

---

## Database and Data Policy

The Prisma schema uses PostgreSQL and UUID primary keys. Important domain records include created, updated, deleted, and actor-attribution fields.

PowerGrid follows a **soft-deletion policy**:

- Records are marked with `is_deleted` rather than physically deleted where possible.
- `deletedAt` records when a deletion occurred.
- `deletedBy` identifies the acting authorized user.
- Authorized administrators can inspect and restore soft-deleted records.
- Public queries and active-workflow queries exclude deleted records.

The geographic model includes states, districts, cities, villages, areas, feeder mappings, employee assignments, and visitor preferences. The included demonstration coverage is currently designed around Banaskantha District and its 10 active taluka entries in the seed data.

### Outage Lifecycle

```text
DRAFT
  ↓
SCHEDULED ──► ACTIVE ──► RESTORATION_ESTIMATED ──► RESTORED
    │             │
    └────────────┴────────────► CANCELLED
```

An outage can be:

- **Draft**: created but not yet published.
- **Scheduled**: planned maintenance for a future time.
- **Active**: currently affecting the published areas.
- **Restoration estimated**: a revised expected restoration time is available.
- **Restored**: power supply is reported restored.
- **Cancelled**: the schedule or incident has been cancelled.

The exact allowed transitions and jurisdiction rules are enforced in application services and validators.

---

## Banaskantha Geographic Coverage

The project includes geographic data for Banaskantha District, Gujarat. Current seed coverage is organized into the district's administrative talukas and local areas.

The map uses:

- Leaflet for map rendering.
- OpenStreetMap tiles.
- Latitude and longitude coordinates from the database and boundary data.
- Two-way map/list synchronization.
- Status indicators for active, planned, restored, and normal locations.
- Responsive desktop and mobile layouts.

The geographic boundary files are stored in `src/data/` and can be replaced or expanded for another district or region.

---

## Deployment

PowerGrid can be deployed to a Node.js-compatible Next.js hosting platform.

General deployment steps:

1. Create a production PostgreSQL database.
2. Set all required environment variables.
3. Generate a production authentication secret.
4. Run `npm run prisma:generate`.
5. Run `npm run prisma:deploy`.
6. Run the seed only if demonstration data is intentionally required.
7. Run `npm run build`.
8. Start with `npm start` or use the platform's Next.js runtime integration.

Example production environment values:

```env
DATABASE_URL="postgresql://USER:PASSWORD@PRODUCTION-HOST:6543/DATABASE?pgbouncer=true"
DIRECT_URL="postgresql://USER:PASSWORD@PRODUCTION-HOST:5432/DATABASE"
AUTH_SECRET="a-long-cryptographically-random-secret"
NEXT_PUBLIC_APP_URL="https://your-domain.example"
APPLICATION_URL="https://your-domain.example"
NEXTAUTH_URL="https://your-domain.example"
TIMEZONE="Asia/Kolkata"
NODE_ENV="production"
```

For production databases behind a connection pooler, ensure that both transaction and direct URLs are supplied correctly.

---

## Current Scope and Limitations

PowerGrid is an information and workflow platform, not an electrical-grid control system.

- It does not automatically detect real-time outages.
- It does not measure voltage, current, frequency, or feeder health.
- It does not control relays or automatically restore power.
- It does not guarantee restoration times.
- Public information depends on employees publishing accurate updates.
- Notifications and email delivery require configured providers.
- Demo credentials are for development only and must not remain in production.
- The initial geographic dataset is focused on Banaskantha District and may need extension for additional regions.
- Real-world deployment also requires operational, legal, and privacy review.

---

## Available Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm start` | Run the production build |
| `npm run prisma:generate` | Generate the Prisma client |
| `npm run prisma:migrate` | Create and apply migrations in development |
| `npm run prisma:deploy` | Apply existing migrations in deployment |
| `npm run prisma:seed` | Seed development and demonstration data |
| `npm test` | Run all Vitest tests once |
| `npm run test:watch` | Run Vitest in watch mode |

---

## License

License terms should be added before public distribution. If this repository is intended for production or open-source use, add a `LICENSE` file and update this section with the chosen license.

# whereismyelectricity
