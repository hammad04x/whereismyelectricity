# MASTER DEVELOPMENT PROMPT — POWERGRID
## Electricity Outage, Maintenance Scheduling & Restoration Information Platform

Act as a principal software architect, senior full-stack developer, database architect, security engineer, QA engineer and world-class product designer.

Your task is to independently design, develop, test, debug and deliver a complete production-quality web application called **PowerGrid**.

Do not build a basic college CRUD project. Build a polished, scalable, secure, maintainable and genuinely usable software product.

You have full authorization to work inside the currently opened project workspace.

**IMPORTANT EXECUTION INSTRUCTIONS:**
- Do not ask me for permission before performing normal development operations.
- Do not ask me whether you can create files, folders, components, database models, APIs, migrations, install dependencies or modify project files.
- Do not stop after creating a plan or presenting a design.
- Make reasonable engineering decisions independently.
- Execute terminal commands, install required dependencies, create files, implement features, run migrations, run tests and fix errors independently.
- Do not leave TODO comments, placeholder pages, fake buttons or unfinished features.
- If something fails, investigate the cause, fix it and continue.
- If a required external credential is unavailable, implement the integration behind a proper configuration layer and document the missing credential. Do not fabricate credentials.
- Respect genuine operating-system security prompts, platform restrictions and destructive-operation safeguards. Never expose secrets or bypass security controls.
- Do not claim a feature works until you have tested it.

Your responsibility is to deliver a complete, running and tested application.

---

# 1. PROJECT OVERVIEW

## Project name

PowerGrid

## Project description

PowerGrid is a centralized electricity outage information and management platform that connects electricity department employees with residents.

Currently, when electricity goes out, residents often have no reliable way to determine:

- Whether the outage is limited to their house or affects an entire area.
- Whether the power cut was planned or unexpected.
- Why electricity has been disconnected.
- Which villages, towns or cities are affected.
- When electricity is expected to return.
- Whether the estimated restoration time has changed.
- Whether the electricity department has published a new update.

PowerGrid addresses this problem through centralized, area-based outage information.

Electricity department employees can publish planned shutdown schedules and emergency outage announcements. Residents can discover relevant information based on their geographical area.

## Primary objectives

1. Centralize electricity outage information.
2. Allow authorized employees to publish planned shutdowns.
3. Allow employees to announce emergency outages.
4. Support multiple affected geographical areas per outage.
5. Display estimated restoration times.
6. Keep residents informed about restoration updates.
7. Maintain a transparent history of outage announcements.
8. Provide secure employee and administrative access.
9. Maintain complete audit trails for important operations.

## Important business principle

This is an information and communication platform.

Do not claim that PowerGrid automatically detects electricity failures, measures electrical supply or receives live grid telemetry.

Outage information is published and updated by authorized electricity department employees.

Clearly distinguish between planned outages, confirmed emergency outages, ongoing outages, restored outages and cancelled schedules.

Never present an estimated restoration time as a guaranteed restoration time.

---

# 2. TECHNOLOGY STACK

Use the following technology stack throughout the application.

## Frontend

- Next.js with App Router.
- React.
- JavaScript and JSX only.
- Tailwind CSS.
- Lucide React icons.
- React Hook Form.
- Zod validation.
- Recharts for analytical charts where useful.
- Leaflet and OpenStreetMap for geographical visualization where appropriate.

## Backend

- Next.js Route Handlers.
- REST API architecture.
- Node.js runtime where required.
- Prisma ORM.
- PostgreSQL database.
- Secure authentication.
- Role-based authorization.
- Server-side validation.
- Centralized error handling.

## Additional libraries

Choose stable and compatible libraries for:

- Password hashing: Argon2id or bcrypt.
- Authentication: Auth.js or a similarly secure session-based authentication solution.
- Date handling: date-fns.
- Form handling: React Hook Form.
- Validation: Zod.
- Notifications: an abstraction supporting in-app notifications and optional email.
- Rate limiting: a suitable production-compatible rate-limiting implementation.
- Testing: Vitest and Playwright.
- API documentation: OpenAPI.

Use the latest stable, mutually compatible versions when starting development.

## Strict technology requirements

- Use JavaScript, not TypeScript.
- Use `.jsx` for React components.
- Use `.js` for JavaScript modules and API route handlers.
- Use Tailwind CSS for styling.
- Use Prisma ORM for all database operations.
- Use PostgreSQL.
- Keep frontend and backend in the same Next.js project.
- Do not create a separate Express backend.
- Do not use unnecessary microservices.
- Do not introduce paid services as mandatory dependencies.
- Do not use localStorage as the source of truth for authentication or authorization.

The entire application must work as one integrated Next.js application.

---

# 3. APPLICATION ARCHITECTURE

Use a modular, feature-oriented architecture.

Organize the application so that business logic is not mixed into UI components or route handlers.

Suggested project structure:

```text
powergrid/
│
├── prisma/
│   ├── schema.prisma
│   ├── seed.js
│   └── migrations/
│
├── public/
│   ├── images/
│   ├── icons/
│   └── logo/
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.jsx
│   │   │   ├── outages/
│   │   │   ├── planned-shutdowns/
│   │   │   ├── areas/
│   │   │   └── about/
│   │   │
│   │   ├── (auth)/
│   │   │   └── employee-login/
│   │   │
│   │   ├── employee/
│   │   │   ├── dashboard/
│   │   │   ├── outages/
│   │   │   ├── schedules/
│   │   │   ├── notifications/
│   │   │   └── profile/
│   │   │
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   ├── employees/
│   │   │   ├── departments/
│   │   │   ├── geographical-areas/
│   │   │   ├── outages/
│   │   │   ├── audit-logs/
│   │   │   └── settings/
│   │   │
│   │   └── api/
│   │       └── v1/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── public/
│   │   ├── employee/
│   │   ├── admin/
│   │   ├── forms/
│   │   ├── charts/
│   │   └── maps/
│   │
│   ├── lib/
│   │   ├── prisma.js
│   │   ├── auth.js
│   │   ├── permissions.js
│   │   ├── api-response.js
│   │   ├── validation.js
│   │   ├── rate-limit.js
│   │   └── logger.js
│   │
│   ├── services/
│   │   ├── outage.service.js
│   │   ├── area.service.js
│   │   ├── employee.service.js
│   │   ├── notification.service.js
│   │   └── audit.service.js
│   │
│   ├── repositories/
│   ├── validators/
│   ├── hooks/
│   ├── utils/
│   ├── constants/
│   └── middleware.js
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── .env.example
├── package.json
└── README.md
```

You may improve this structure when necessary, but preserve separation of responsibilities.

---

# 4. USER ROLES AND PERMISSIONS

Implement proper role-based access control (RBAC).

There are three main roles.

## A. SUPER_ADMIN

The super administrator has complete administrative access.

Permissions:

- View system-wide analytics.
- Create employee accounts.
- Edit employee information.
- Deactivate employee accounts.
- Assign employee roles.
- Assign geographical responsibilities.
- Manage departments.
- Manage states, districts, cities, towns and villages.
- Manage geographical areas and feeders.
- View all outages.
- Review employee activities.
- View audit logs.
- Configure system settings.
- View notification delivery information.
- Manage system-wide outage information.

## B. DEPARTMENT_ADMIN

Department administrators manage operations within their authorized department and geographical jurisdiction.

Permissions:

- View department analytics.
- Create employee accounts where authorized.
- Manage assigned employees.
- Publish planned shutdown schedules.
- Publish emergency outage announcements.
- Edit outage information.
- Update estimated restoration times.
- Mark outages as restored.
- Cancel incorrect schedules.
- View outage history within their jurisdiction.
- Review operational reports.

They must never access another department's data without explicit permission.

## C. EMPLOYEE

Employees manage outages within their assigned geographical jurisdiction.

Permissions:

- Access employee dashboard.
- View assigned geographical areas.
- Create planned outages.
- Publish emergency outages.
- Select one or multiple affected areas.
- Update outage status.
- Update restoration estimates.
- Publish restoration updates.
- View their own published outage history.
- View relevant notifications.

Employees must not:

- Create other administrators.
- Change their own role.
- Access unauthorized geographical areas.
- View system-wide audit logs.
- Modify records belonging to other departments without permission.

## Resident/public access

Residents should be able to:

- Browse the public website without registration.
- Search their city, village or locality.
- View planned shutdowns.
- View ongoing outages.
- View expected restoration times.
- View affected geographical areas.
- View outage update history.
- Subscribe to area-based notifications optionally.

Do not force residents to register just to see outage information.

---

# 5. DATABASE DESIGN — PRISMA ORM

This is a critical part of PowerGrid. Design a normalized, integrity-first PostgreSQL database using Prisma ORM. The schema must support the complete operational workflow, geographical hierarchy, multi-location outages, authorization, notifications, audit history, recovery, and long-term data retention.

## 5.1 Non-negotiable database standards

- Use PostgreSQL and Prisma for all application persistence.
- Every model/table must have a UUID primary key:
  ```prisma
  id String @id @default(uuid()) @db.Uuid
  ```
- Use consistent Prisma field names and explicit `@map()` / `@@map()` mappings where database naming requires snake_case.
- Use `createdBy`, `updatedBy`, and `deletedBy` as the canonical scalar audit actor fields. Do not also create competing `createdById` / `updatedById` columns.
- Audit actor fields are UUID-compatible strings (`String? @db.Uuid`) when they refer to a user ID. System/background operations may use `NULL` with an explicit actor type/context in the audit log, or a documented reserved system actor if a real system user record is seeded. Never invent an invalid UUID.
- Define Prisma relations for audit actors only where they can be modelled unambiguously. If adding relations creates multiple ambiguous User relations, name every relation explicitly or keep the scalar UUID actor fields and validate them in the service layer. Do not compromise schema validity merely to force relations.
- Use UTC for stored timestamps. Display in `Asia/Kolkata` for the initial deployment.
- Use database constraints, indexes, transactions and service-level validation together. Do not rely on frontend validation.

## 5.2 Seven mandatory audit fields — EVERY MODEL

Every Prisma model/table, without exception, must contain all seven fields below. This includes User, Department, State, District, City, Area, Village, Feeder, every junction/assignment table, Outage, OutageAffectedArea, OutageUpdate, Notification, UserAreaSubscription, Session, password-reset/token tables, settings tables, and AuditLog.

Use these exact Prisma field names and mappings:

```prisma
createdAt DateTime  @default(now()) @map("created_at")
createdBy String?   @db.Uuid @map("created_by")
updatedAt DateTime  @updatedAt @map("updated_at")
updatedBy String?   @db.Uuid @map("updated_by")
is_deleted Boolean  @default(false) @map("is_deleted")
deletedAt DateTime? @map("deleted_at")
deletedBy String?   @db.Uuid @map("deleted_by")
```

Also include the UUID primary key shown above in every model.

Implementation rules:
- These seven fields are mandatory on every model, including immutable and technical tables.
- New records must receive `createdAt`, `updatedAt`, and `is_deleted = false` automatically.
- `createdBy` must identify the authenticated actor that created the record whenever one exists.
- `updatedBy` must identify the authenticated actor that last changed the record whenever one exists.
- `deletedAt` and `deletedBy` remain `NULL` while a record is active.
- Soft deletion sets `is_deleted = true`, `deletedAt = now()`, and `deletedBy` to the authenticated actor ID where available.
- System-generated operations must use a consistent, documented system-actor strategy. Use `NULL` where appropriate; do not put arbitrary strings into UUID fields.
- API clients must never be allowed to set or override any audit field. The server derives them from the authenticated context.
- `@updatedAt` is maintained by Prisma for Prisma updates. Ensure all writes go through controlled application services; any raw SQL maintenance must explicitly maintain `updated_at` and actor attribution.
- Keep the exact requested `is_deleted` Prisma field name. Do not silently rename it to `isDeleted`.
- Add a shared schema review/test that fails if any Prisma model is missing one of the seven fields or its UUID primary key.

Example shared Prisma model pattern:

```prisma
model Example {
  id        String   @id @default(uuid()) @db.Uuid
  name      String
  createdAt DateTime @default(now()) @map("created_at")
  createdBy String?  @db.Uuid @map("created_by")
  updatedAt DateTime @updatedAt @map("updated_at")
  updatedBy String?  @db.Uuid @map("updated_by")
  is_deleted Boolean @default(false) @map("is_deleted")
  deletedAt DateTime? @map("deleted_at")
  deletedBy String?  @db.Uuid @map("deleted_by")

  @@map("examples")
}
```

Adapt only model-specific fields, relations and indexes. Never omit the common fields.

## 5.3 ZERO PHYSICAL DELETION POLICY

PowerGrid must not physically delete application records through normal application workflows. Historical data is valuable and must be retained.

Strictly prohibited in normal application code:
- Prisma `delete()` and `deleteMany()`.
- SQL `DELETE` and `TRUNCATE`.
- Cascading physical deletion of application records.
- Dropping/recreating populated application tables to simplify development.
- Seed scripts that clear, overwrite, or delete existing records.
- Any feature that permanently removes employees, departments, geographical locations, feeders, outages, outage updates, notifications, subscriptions, sessions, assignments, or audit history.

Instead:
- Use `update()` / `updateMany()` to set the soft-deletion fields.
- Centralize soft deletion in tested service/repository utilities.
- Use `is_deleted = false` as the default active-record condition.
- Preserve child records and historical references.
- Revoke sessions and deactivate accounts rather than deleting them.
- Cancel an outage rather than deleting it.
- Retire/deactivate a location or feeder rather than deleting it.
- Soft-delete a junction/assignment relationship rather than physically removing it.
- Provide administrator-only deleted-record browsing and recovery where appropriate.

Example (adapt exact model names as necessary):

```js
await prisma.area.update({
  where: { id: areaId },
  data: {
    is_deleted: true,
    deletedAt: new Date(),
    deletedBy: actor.id,
    updatedBy: actor.id,
  },
});
```

Do not use physical deletion as a shortcut in tests, cleanup scripts, admin screens, or development commands. Test cleanup must use an isolated disposable test database/schema, not destructive commands against valuable data.

This is a strict application-level retention policy. It does not replace backups, disaster recovery, retention schedules, or any legal obligations that may require controlled erasure. If a legal/security requirement ever conflicts with retention, stop and document the conflict; do not silently purge data.

## 5.4 Centralized soft-deletion architecture

Implement a single, reusable data-access policy, not scattered ad hoc filters.

Create shared repository/query helpers or a carefully tested Prisma client extension that:
- Adds `is_deleted: false` to all normal reads for soft-deletable models.
- Covers `findMany`, `findFirst`, `findUnique`-equivalent lookups, `count`, `aggregate`, `groupBy`, and all service-level reads.
- Filters nested relation collections explicitly. A parent filter does not automatically filter soft-deleted children.
- Prevents public, employee and ordinary administrator APIs from exposing deleted records.
- Provides explicit, separately authorized methods for deleted-record recovery views.
- Prevents accidental bypass through direct Prisma calls in route handlers.

Important Prisma implementation detail:
- Do not assume a generic Prisma extension can safely rewrite every query shape or nested relation in every Prisma version.
- `findUnique` has unique-selector constraints; where necessary use `findFirst` with both the unique ID and `is_deleted: false`, or a repository method that performs the correct query.
- For nested relations, add explicit relation filters in `include` / `select` or fetch through repositories that enforce the filter.
- Do not expose a raw Prisma client to UI code or route handlers. Route handlers call services; services call repositories.
- A small number of explicitly named administrative recovery methods may include deleted records. Require SUPER_ADMIN or a specifically authorized DEPARTMENT_ADMIN, log access, and never reuse these methods for normal endpoints.

Add tests that prove every repository method follows the policy.

## 5.5 Restore and recovery

Provide a protected recovery workflow for records that are appropriate to restore.

When restoring:
- Set `is_deleted = false`.
- Set `deletedAt = null`.
- Set `deletedBy = null`.
- Set `updatedAt` through Prisma.
- Set `updatedBy` to the restoring administrator's ID.
- Create an immutable AuditLog event describing the restoration.
- Validate parent/child relationships, department ownership, active assignments, uniqueness, and all relevant business rules before restoring.
- Do not automatically restore related records unless the administrator explicitly chooses a supported, validated cascade-of-restoration workflow.
- If a required parent remains deleted or inactive, block restoration or require the parent to be restored first.
- Handle unique conflicts caused by a newer active record; explain the conflict and require a deliberate resolution.
- Keep recovery endpoints separate from ordinary update endpoints.

## 5.6 Special table behaviour

All models still have all seven audit fields. The following rules govern operations, not schema omissions.

**Business and geographical tables**
- Use soft deletion for ordinary removal.
- Prefer deactivation/retirement where historical outage references need the location to remain selectable in history.
- Do not physically remove a location that is referenced by an outage.

**Junction and relationship tables**
- Soft-delete relationships.
- Prevent duplicate active relationships.
- Preserve historical assignments and affected-area relationships.
- Use partial unique indexes where supported by PostgreSQL to enforce uniqueness only for active rows. Prisma schema syntax may not express every partial index; create a reviewed SQL migration when required.

**Authentication sessions**
- Revoke sessions using `revokedAt`, and/or soft-delete where the lifecycle requires it.
- Reject revoked, expired, soft-deleted, or user-deactivated sessions.
- Never physically delete sessions in normal application workflows.
- Store only a cryptographic hash of opaque session tokens when implementing custom sessions.

**Notifications**
- Preserve notification history.
- Track read/dismissed state independently from soft deletion.
- Never physically delete notification history through normal workflows.
- Avoid duplicate delivery with idempotency keys or unique event/delivery constraints.

**AuditLog**
- Include all seven mandatory audit fields.
- AuditLog is append-only and immutable through application workflows.
- Its `is_deleted` must remain `false`; `deletedAt` and `deletedBy` must remain `NULL`.
- Never update or soft-delete AuditLog records through normal application services.
- Restrict database permissions for the application role as far as practical; application code alone is not the only security boundary.
- Log attempts to tamper with audit records through a separate security channel where feasible.
- Do not store passwords, password reset tokens, session tokens, secrets, or unnecessary personal data in audit payloads.

**System-generated records**
- Attribute to a documented system actor or `NULL` where appropriate.
- Include a clear actor type/context in AuditLog metadata where needed.
- Never fabricate a human actor.

## 5.7 Data model and required entities

Create the following models. Add any additional models required for secure password reset, notification delivery, idempotency, settings, or background processing; every added model must also contain the UUID primary key and all seven audit fields.

### 1. User
Fields should include:
- employeeCode (nullable only if not applicable; unique among active employee accounts)
- fullName
- email (normalized; unique among active accounts)
- phone
- passwordHash
- role enum: SUPER_ADMIN, DEPARTMENT_ADMIN, EMPLOYEE
- departmentId
- isActive
- isEmailVerified
- lastLoginAt
- passwordChangedAt
- createdAt, createdBy, updatedAt, updatedBy, is_deleted, deletedAt, deletedBy
- UUID id

Rules:
- Never return passwordHash from any API.
- Do not allow public employee registration.
- Employee accounts are created by authorized administrators.
- Deactivation must revoke active sessions.
- Use normalized email and a deliberate uniqueness policy.
- Preserve employee identity and authored outage history after deactivation/soft deletion.
- Do not physically delete users.

### 2. Department
Fields:
- name
- code
- description
- contactEmail
- contactPhone
- isActive
- all seven audit fields and UUID id.

Rules:
- Department code must be unique among active departments.
- Do not delete a department with active employees or operational history. Deactivate/soft-delete only after validating reassignment and retention implications.

### 3. Geographical hierarchy
Create normalized models:
- State: name, code.
- District: stateId, name, code.
- City: districtId, name, code.
- Village: districtId, name, code.
- Area: cityId and/or villageId according to a clearly enforced ownership design, name, code, postalCode, latitude, longitude.
- Every model has UUID id and all seven audit fields.

Define and document one authoritative hierarchy. Do not create ambiguous or contradictory paths. If an Area belongs to either a City or a Village, enforce exactly one valid parent (for example, a validated location-parent design or explicit nullable FKs with a database check constraint). Do not allow both parents to be absent or both to be populated unless the chosen domain model explicitly permits it.

Avoid duplicating the same place in City, Village and Area. Use stable codes and normalized names. Preserve old names/codes as history where appropriate rather than overwriting information that historical outages rely on.

### 4. Feeder
Fields:
- name
- feederCode
- departmentId
- description
- isActive
- all seven audit fields and UUID id.

Rules:
- A feeder may serve multiple geographical areas.
- An area may be served by multiple feeders if the real distribution model requires it; model this through a junction table rather than assuming one-to-one ownership.
- Feeder code uniqueness must be scoped appropriately, such as by department, and account for soft deletion.

### 5. FeederArea
Junction model connecting Feeder and Area (and, if needed, a separate location target model for village/city coverage).
Fields:
- feederId
- areaId
- all seven audit fields and UUID id.
Rules:
- Prevent duplicate active feeder-area pairs.
- Soft-delete relationship history rather than physically deleting it.

### 6. EmployeeAreaAssignment
Fields:
- userId
- areaId (or a documented broader location assignment model if city/village-level assignment is required)
- feederId (optional)
- departmentId
- assignedAt
- all seven audit fields and UUID id.

Rules:
- Enforce that the assigned user belongs to the same department, unless an explicitly authorized cross-department assignment exists.
- Prevent duplicate active assignments.
- Employees may only create, edit, publish, cancel or restore outage records inside their currently authorized jurisdiction.
- Re-check authorization on every write; do not rely on stale client state.

### 7. Outage
Central business entity. Fields:
- outageNumber (human-readable, unique and never reused)
- title
- description
- outageType enum: PLANNED, EMERGENCY
- reason
- status enum: DRAFT, SCHEDULED, ACTIVE, RESTORATION_ESTIMATED, RESTORED, CANCELLED
- priority enum: LOW, MEDIUM, HIGH, CRITICAL
- departmentId
- feederId (optional)
- scheduledStartAt
- scheduledEndAt
- actualStartAt
- actualRestorationAt
- estimatedRestorationAt
- lastRestorationEstimateAt
- publishedAt
- version or equivalent optimistic concurrency field
- all seven audit fields and UUID id.

Rules:
- Planned outages require scheduled start and end; end must be after start.
- Emergency outages can be published immediately and require actualStartAt when confirmed.
- Restoration estimate must be validated against outage timeline.
- Restored outages require actualRestorationAt.
- Cancelled outages retain all history.
- Do not silently transition RESTORED back to ACTIVE. Use an explicit, audited reopen/correction workflow.
- Validate all affected locations and employee jurisdiction before publication.
- Use optimistic concurrency or transaction-safe state transitions to prevent lost updates.
- Do not reuse outage numbers after cancellation or soft deletion.

### 8. OutageAffectedArea
A single outage can affect one or many locations. Model this relationship without creating duplicate outage records for the same operational event.

Use a consistent target model. Prefer a normalized `Location` / `ServiceArea` entity if outages must target cities, villages and areas uniformly. If retaining separate City/Village/Area FKs, enforce exactly one target FK per row with a database CHECK constraint and validate it in the service layer.

Fields:
- outageId
- target location reference (or explicit cityId/villageId/areaId under the chosen validated design)
- impact scope / optional notes if useful
- all seven audit fields and UUID id.

Rules:
- One outage can cover multiple cities, villages and areas.
- Prevent duplicate active outage-target pairs.
- Preserve historical affected-area records.
- Public pages must resolve and display the full human-readable location hierarchy.
- Do not assume one village/city maps to one feeder.

### 9. OutageUpdate
Chronological, append-only operational history for an outage.
Fields:
- outageId
- previousStatus
- newStatus
- message
- previousEstimatedRestorationAt
- newEstimatedRestorationAt
- updateType
- publishedAt
- all seven audit fields and UUID id.

Examples:
- Maintenance scheduled.
- Emergency outage confirmed.
- Repair work started.
- Restoration estimate changed.
- Restoration delayed.
- Power supply restored.
- Shutdown cancelled.

Rules:
- Every important status and restoration estimate change creates a corresponding update in the same transaction as the Outage change.
- Preserve prior estimates; never silently overwrite the historical record.
- Treat published updates as immutable. Corrections should be new updates that reference/correct the earlier update.
- Public DTOs must exclude internal notes.

### 10. Notification
Fields:
- userId (nullable for supported public delivery workflows)
- title
- message
- notificationType
- referenceType
- referenceId
- isRead
- readAt
- dismissedAt (optional)
- idempotencyKey / event key
- all seven audit fields and UUID id.

Rules:
- Support in-app notifications.
- Optional email provider abstraction; no paid provider is mandatory.
- Preserve notification history.
- Keep delivery/read/dismissed state distinct.
- Never leak private subscriber details through public APIs.

### 11. UserAreaSubscription
Fields:
- userId
- areaId (or normalized location reference)
- notificationEnabled
- preferredChannels
- all seven audit fields and UUID id.

Rules:
- Optional resident subscription; public outage browsing does not require an account.
- Prevent duplicate active subscriptions for the same user/location.
- Provide unsubscribe/deactivation without physical deletion.
- Protect resident contact information.

### 12. Session
Fields:
- userId
- tokenHash
- expiresAt
- revokedAt
- lastUsedAt
- all seven audit fields and UUID id.

Rules:
- Store only securely hashed session tokens when using custom sessions.
- Never return tokens or hashes to clients.
- Reject expired, revoked, soft-deleted, or inactive-user sessions.
- Revoke all sessions when account is deactivated, password is reset, or compromise is suspected.

### 13. AuditLog
Fields:
- actorId (nullable for system events)
- actorType
- action
- entityType
- entityId
- previousData (JSON, redacted)
- newData (JSON, redacted)
- ipAddress (where lawful/appropriate)
- userAgent (bounded and sanitized)
- requestId
- metadata (JSON, allowlisted)
- all seven mandatory audit fields and UUID id.

Rules:
- Append-only and immutable.
- Never store passwords, password reset tokens, session tokens, secrets or unnecessary personal data.
- Record authentication events, administrative changes, employee assignments, outage creation/publication/status/estimate changes, soft deletion, restoration, and security-sensitive access.
- Restrict access to authorized administrators.
- `is_deleted = false`, `deletedAt = NULL`, `deletedBy = NULL` permanently under normal application operation.

### 14. Additional models where required
Add secure models for password reset tokens, email delivery attempts, notification delivery/outbox, application settings, idempotency keys, and background jobs if needed. Every model must use UUID id and all seven audit fields. Token values must be hashed; sensitive payloads must be minimized and access-controlled.

## 5.8 Constraints, indexes and uniqueness with soft deletion

- Add foreign keys and indexes for every frequently joined relation.
- Avoid `onDelete: Cascade` for application data.
- Prefer `Restrict` or carefully justified `SetNull`; document each referential action.
- Do not let a parent deletion destroy child history.
- Prevent orphaned records.
- Add indexes for `is_deleted`, status, type, departmentId, scheduledStartAt, estimatedRestorationAt, createdAt, affected-location relationships, employee assignments, session expiry/revocation, and notification user/read state.
- Add compound indexes matching actual query patterns, such as `(is_deleted, status, scheduledStartAt)` and `(departmentId, is_deleted)`.
- Unique constraints must account for soft-deleted records. A normal Prisma `@unique` may prevent reusing a value even when the old row is soft-deleted. Decide the intended rule per field.
- Where the business rule is “unique among active records”, use PostgreSQL partial unique indexes such as `WHERE is_deleted = false` in reviewed SQL migrations. Document that these may require raw SQL migrations because Prisma schema syntax may not represent them directly.
- Keep outageNumber permanently unique, including deleted/cancelled history.
- Use transactions for multi-row operations: outage + affected locations + update + audit event + notification/outbox event.
- Use idempotency keys for retryable publication and notification workflows.
- Avoid N+1 queries and select only required fields.

## 5.9 Migration and data-preservation safety

Treat existing database data as valuable.

Before every migration:
1. Inspect the existing Prisma schema and migration history.
2. Inspect the target database and identify existing tables, columns, records and relationships.
3. Determine whether the database is empty, disposable, or contains valuable data. Never assume it is empty.
4. Create or verify a restorable backup before a risky migration.
5. Design an incremental, non-destructive migration.
6. Backfill new required fields safely. For existing rows, use valid defaults and a documented actor attribution strategy; do not invent historical users.
7. Validate row counts, foreign keys, nullability, indexes and application queries after migration.
8. Document rollback/recovery steps. A rollback must not destroy data.

Never run `prisma migrate reset` against a database containing valuable data. Never drop/recreate populated tables as a routine shortcut. Never run destructive migrations without an explicit data-preservation plan and appropriate approval. Never use seed scripts that delete, truncate, reset or overwrite existing records.

Seed scripts must be idempotent:
- Use `upsert` or guarded inserts.
- Do not reset passwords or overwrite manually changed records on every run.
- Do not create duplicate departments, users, locations or outages.
- Seed only development/demo data into an explicitly configured development database.
- Never seed default credentials into production.
- Never point a development seed at an unknown or production database.

## 5.10 Database verification before delivery

Before final delivery:
- Validate Prisma schema.
- Inspect every model and verify UUID id + all seven audit fields.
- Inspect every relation and referential action.
- Search the entire codebase for `delete(`, `deleteMany(`, `$executeRaw` / `$executeRawUnsafe` statements containing DELETE/TRUNCATE, and destructive migration commands.
- Review every match; there must be no normal application physical-deletion path.
- Verify every normal read excludes soft-deleted rows, including nested relations and aggregates.
- Verify recovery access is role-protected and audited.
- Verify AuditLog is immutable and never soft-deleted.
- Run automated tests for all these requirements.

---

# 6. SYSTEM DESIGN AND APPLICATION ARCHITECTURE

Build a modular monolith. Do not introduce microservices for this project. Keep one Next.js application and one PostgreSQL database, but enforce clear internal boundaries.

## 6.1 High-level architecture

```text
Residents / Employees / Administrators
                 |
                 v
       Next.js App Router UI
  Public site | Employee portal | Admin portal
                 |
                 v
       Route Handlers (/api/v1)
 Authentication | Validation | DTO mapping
 Authorization | Rate limiting | Error handling
                 |
                 v
          Application Services
 Outage | Geography | Employee | Notification
 Subscription | Recovery | Audit | Reporting
                 |
                 v
             Repositories
 Soft-delete filters | Tenant/jurisdiction scope
 Transactions | Explicit selects | Pagination
                 |
                 v
          Prisma ORM / PostgreSQL
 Users | Departments | Geography | Feeders
 Outages | Updates | Assignments | Notifications
 Sessions | AuditLog | Delivery Outbox
```

Cross-cutting concerns used by all layers:
- Authentication/session verification.
- RBAC and department/geographical scope.
- Audit attribution and immutable audit events.
- Soft-deletion enforcement.
- Validation and data minimization.
- Structured logging and request correlation.
- Rate limiting and idempotency.
- UTC/timezone conversion.

## 6.2 Layer responsibilities

**Presentation layer**
- Next.js pages, layouts, Server Components and interactive Client Components.
- No direct database access.
- No business authorization decisions based only on client state.
- Forms call APIs/actions and display server validation results.

**Route/API layer**
- Parse request and validate with Zod.
- Authenticate request.
- Authorize role, department and geographical scope.
- Call one application service.
- Map result to a role-specific DTO.
- Return a consistent response and correct HTTP status.
- Never contain large business workflows or direct Prisma queries.

**Application service layer**
- Own business use cases and state transitions.
- Re-check permissions and entity scope.
- Use transactions for related writes.
- Set audit fields server-side.
- Create AuditLog and OutageUpdate records as part of the same transaction where required.
- Trigger notification/outbox events only after a successful commit or through a transactional outbox.
- Enforce idempotency and concurrency control.

**Repository/data-access layer**
- Own Prisma queries.
- Apply active-record filters by default.
- Apply department and geographical scope.
- Explicitly filter nested relations.
- Use explicit `select` objects and pagination.
- Expose separate, clearly named recovery methods for deleted records.
- Do not expose unrestricted Prisma access to routes or UI.

**Infrastructure layer**
- Prisma client singleton.
- Authentication/session adapter.
- Email provider adapter.
- Notification delivery worker or scheduled processing mechanism.
- Structured logger.
- Rate limiter.
- Configuration validation.
- OpenAPI generation/documentation.

## 6.3 Suggested internal project structure

Preserve the existing project when possible. Adapt the following structure rather than blindly overwriting files:

```text
src/
  app/
    (public)/
    (auth)/
    employee/
    admin/
    api/v1/
  components/
    ui/
    public/
    employee/
    admin/
    forms/
    charts/
    maps/
  features/
    auth/
    outages/
    geography/
    employees/
    departments/
    feeders/
    notifications/
    subscriptions/
    audit/
    recovery/
  lib/
    prisma.js
    auth.js
    permissions.js
    request-context.js
    api-response.js
    errors.js
    logger.js
    rate-limit.js
    config.js
  repositories/
  services/
  validators/
  serializers/
  policies/
  utils/
  constants/
  middleware.js
prisma/
  schema.prisma
  seed.js
  migrations/
tests/
  unit/
  integration/
  e2e/
```

A feature may contain its own validators, service, repository, serializer and UI components. Avoid circular dependencies.

## 6.4 Request lifecycle

For every protected write request:

1. Receive request and create/propagate a request ID.
2. Validate content type, payload size and request shape.
3. Resolve the server-side session.
4. Reject expired, revoked, soft-deleted or inactive-user sessions.
5. Load current role, department and active geographical assignments from the database.
6. Validate the request payload with Zod; reject unknown or protected audit fields.
7. Authorize the exact action against the exact record and jurisdiction.
8. Execute the use case in a database transaction.
9. Set createdBy/updatedBy/deletedBy server-side.
10. Write the business record, OutageUpdate and AuditLog atomically where required.
11. Persist notification/outbox events without making core outage publication depend on an external email provider.
12. Return a minimal role-specific DTO.
13. Emit structured logs without secrets or sensitive payloads.

## 6.5 Outage state machine

Implement explicit, validated transitions. Do not allow arbitrary status updates from the client.

```text
DRAFT --publish planned--> SCHEDULED
DRAFT --publish emergency--> ACTIVE
SCHEDULED --start/confirm--> ACTIVE
SCHEDULED --cancel--> CANCELLED
ACTIVE --estimate/update--> RESTORATION_ESTIMATED
RESTORATION_ESTIMATED --new estimate/update--> RESTORATION_ESTIMATED
ACTIVE --restore--> RESTORED
RESTORATION_ESTIMATED --restore--> RESTORED
```

Additional rules:
- A planned outage may be cancelled before or during its scheduled window according to department policy.
- A restored outage cannot silently become active. Reopening requires a dedicated action, elevated permission if configured, reason, new audit event and new public update.
- A correction is a new historical event, not destructive editing of published history.
- Validate transitions on the server in a single service.
- Use optimistic concurrency/version checking to prevent two employees overwriting each other's changes.

## 6.6 Geographical authorization model

- Every employee write must be scoped to the employee's current active assignments and department.
- A selected city/village must resolve to the exact set of affected areas/locations.
- “Select all areas” must be resolved server-side at publication time, not trusted as a client-supplied list.
- Persist the resolved affected-location rows so later changes to area membership do not rewrite historical outage scope.
- Department administrators are scoped to their department and configured jurisdiction.
- SUPER_ADMIN may operate system-wide.
- Reject mixed-location outage requests if any selected location is outside the actor's authority, unless the actor has explicit cross-jurisdiction permission.
- Re-check authorization inside the transaction immediately before writing.

## 6.7 Notification and transactional outbox design

- Core outage publication must succeed even if an external email provider is down.
- In the same database transaction as an outage event, create an outbox/delivery event.
- A worker or scheduled process claims pending events, sends notifications, and records delivery attempts.
- Use idempotency keys to prevent duplicate sends.
- Retry transient errors with bounded exponential backoff; mark permanent failures and expose delivery status to authorized administrators.
- Support in-app notifications as the baseline.
- Email is optional and provider-agnostic.
- If the deployment cannot run a worker, implement a documented scheduled/polling processor and do not claim background delivery is live until configured and tested.

## 6.8 Error handling and observability

- Use typed application errors for validation, authentication, authorization, not-found, conflict, rate-limit and unexpected failures.
- Return safe error messages; never expose stack traces or SQL details to clients.
- Log request ID, actor ID where available, route, action, duration and outcome.
- Redact passwords, cookies, authorization headers, tokens, private notification content and sensitive personal information.
- Monitor failed login attempts, denied jurisdiction access, repeated validation failures, migration status and notification delivery failures.
- Make health/readiness endpoints expose only operational status, not secrets or database internals.

## 6.9 API contract and documentation

- Keep `/api/v1` versioned REST endpoints.
- Publish an OpenAPI specification.
- Define request schemas, response DTOs, error codes, pagination and authorization requirements.
- Use explicit serializers for public, employee and admin views.
- Never return raw Prisma objects.
- Public DTOs exclude internal actor IDs, audit fields, private employee details, internal notes and sensitive delivery data.
- Employee DTOs exclude password hashes, session details and unrelated private records.
- Recovery DTOs are available only to authorized administrators and are separately audited.

---

# 6. EMPLOYEE PANEL

Build a professional employee portal.

## Employee login

Create a dedicated employee login page.

Fields:

- Employee email or employee code.
- Password.
- Show/hide password.
- Remember session option if supported securely.
- Forgot password workflow.
- Clear authentication error messages.

Do not offer public employee registration.

Employee accounts must be created by authorized administrators.

After successful login, redirect employees to their authorized dashboard.

## Employee dashboard

Display:

- Total outages.
- Currently active outages.
- Upcoming planned shutdowns.
- Recently restored outages.
- Emergency outage count.
- Outages requiring restoration updates.

Dashboard sections:

1. Overview statistics.
2. Active outage list.
3. Upcoming shutdown schedule.
4. Recent activity.
5. Geographical outage overview.
6. Quick actions.

Add useful filters:

- Date.
- Outage type.
- Status.
- City.
- Village.
- Area.
- Priority.

Avoid displaying meaningless charts just to fill space.

## Create planned shutdown

Build a polished, multi-section form.

Fields:

**Basic information**
- Outage title.
- Description.
- Department.
- Reason for shutdown.

**Geographical selection**
- State.
- District.
- City or village.
- Multiple affected areas.
- Feeder, when applicable.

The employee must be able to select:

- One location.
- Multiple locations.
- All eligible areas under a selected city or village.

Provide searchable multi-select controls.

Do not allow unauthorized geographical selections.

**Schedule information**
- Planned date.
- Start time.
- Expected restoration date.
- Expected restoration time.

**Additional information**
- Priority.
- Public announcement message.

Before publishing, display a confirmation preview showing all affected areas and the scheduled time.

Allow the employee to save as draft or publish immediately.

## Emergency outage creation

Create a separate, clearly distinguishable emergency workflow.

Fields:

- Outage title.
- Emergency reason.
- Detailed description.
- Affected city/village.
- Multiple affected areas.
- Feeder if applicable.
- Actual outage start time.
- Estimated restoration time.
- Priority.
- Public update message.

Clearly mark this as an emergency announcement.

Do not force employees to provide a scheduled start date for an emergency that has already happened.

Allow authorized employees to publish an emergency outage immediately.

## Outage management

Employees must be able to:

- View their outages.
- Search outages.
- Filter outages.
- View detailed outage information.
- Edit permitted outage fields.
- Change outage status.
- Update estimated restoration time.
- Publish restoration updates.
- Mark electricity as restored.
- Cancel planned shutdowns.

Every important change must be reflected in the outage history and audit log.

When the restoration estimate changes, clearly show the previous and new estimated times.

Never silently overwrite important historical information.

---

# 7. SUPER ADMIN PANEL

Create a separate administrative experience.

## Admin dashboard

Show:

- Total employees.
- Active employees.
- Total departments.
- Active outages.
- Planned outages.
- Emergency outages.
- Restored outages.
- Upcoming shutdowns.

Add geographical and date-based filtering.

## Employee management

Features:

- Create employees.
- Edit employee information.
- Assign department.
- Assign role.
- Assign one or multiple geographical areas.
- Assign feeder responsibilities.
- Activate/deactivate accounts.
- Reset employee credentials through a secure workflow.
- View employee activity.

## Geographical management

Allow administrators to manage:

- States.
- Districts.
- Cities.
- Villages.
- Areas.
- Feeders.

Provide hierarchical selection.

Prevent accidental duplicate geographical entries.

## Audit management

Provide a searchable audit-log interface.

Filters:

- Employee.
- Action.
- Entity.
- Date range.
- Department.

Display:

- Who performed the action.
- What changed.
- When it happened.
- Which record was affected.

Keep audit logs read-only.

---

# 8. PUBLIC WEBSITE

This is the resident-facing experience.

It must be accessible without login.

## Main navigation

- Home
- Current Outages
- Planned Shutdowns
- Find Your Area
- About
- Employee Login

Use a clean, accessible navigation structure.

## Home page

Design a premium, professional landing page.

### Hero section

Main heading:

**Know Before the Power Goes Out.**

Supporting description:

Stay informed about planned electricity shutdowns, unexpected power outages and estimated restoration times in your area.

Primary action:

Find Outages in My Area

Secondary action:

View Planned Shutdowns

Add a clean geographical search component.

Allow users to search:

- State.
- District.
- City.
- Village.
- Locality.

### Live outage overview

Show:

- Active outages.
- Areas affected.
- Upcoming shutdowns.
- Recently restored outages.

All counts must come from actual database data.

Do not hardcode statistics.

### Current outage section

Display active outage cards.

Each card should show:

- Outage title.
- Outage type.
- Affected geographical areas.
- Reason.
- Start time.
- Estimated restoration time.
- Latest update.
- Current status.

### Upcoming shutdowns

Show planned outages with clear dates and time ranges.

### How it works

Explain:

1. Electricity departments publish outage information.
2. Residents search their geographical area.
3. Residents view planned and emergency outages.
4. Residents receive restoration updates.

### Footer

Include:

- About PowerGrid.
- Contact.
- Privacy policy.
- Terms.
- Disclaimer.
- Employee login.

## Current outages page

Features:

- Search.
- Geographical filters.
- Outage type filters.
- Status filters.
- Date filters.
- Pagination.
- Clear empty states.

Display results as professional cards or a responsive table where appropriate.

## Outage details page

Use a dedicated URL for every outage.

Show:

- Outage title.
- Outage type.
- Current status.
- Affected areas.
- Department.
- Reason.
- Description.
- Actual or scheduled start time.
- Estimated restoration time.
- Last updated time.
- Complete public update timeline.

Clearly distinguish estimated restoration from actual restoration.

Do not expose employee email addresses, internal IDs, personal phone numbers, password information or internal operational notes.

## Area details page

Create a dedicated geographical information page.

Display:

- Area name.
- City/village.
- District.
- Active outages.
- Upcoming shutdowns.
- Recent outage history.

Allow residents to discover all relevant information for their selected area.

---

# 9. REST API ARCHITECTURE

Implement versioned REST APIs.

Base path:

`/api/v1`

Keep APIs modular and follow REST conventions.

## Authentication

- POST /auth/login
- POST /auth/logout
- GET /auth/me
- POST /auth/forgot-password
- POST /auth/reset-password

## Public outage APIs

- GET /outages
- GET /outages/:id
- GET /outages/:id/updates
- GET /areas
- GET /areas/:id
- GET /areas/:id/outages
- GET /areas/:id/planned-shutdowns
- GET /public/statistics

## Employee outage APIs

- POST /employee/outages
- GET /employee/outages
- GET /employee/outages/:id
- PATCH /employee/outages/:id
- POST /employee/outages/:id/publish
- POST /employee/outages/:id/status
- POST /employee/outages/:id/updates
- POST /employee/outages/:id/restore
- POST /employee/outages/:id/cancel

## Administration APIs

- GET /admin/dashboard
- GET /admin/employees
- POST /admin/employees
- GET /admin/employees/:id
- PATCH /admin/employees/:id
- PATCH /admin/employees/:id/status
- GET /admin/departments
- POST /admin/departments
- GET /admin/areas
- POST /admin/areas
- GET /admin/feeders
- POST /admin/feeders
- GET /admin/audit-logs

Implement additional APIs where necessary.

## API standards

Every API must:

- Validate input using Zod.
- Verify authentication where required.
- Verify permissions.
- Verify geographical authorization.
- Return consistent response structures.
- Use proper HTTP status codes.
- Handle unexpected errors centrally.
- Avoid exposing stack traces.
- Avoid exposing internal database records directly.

Example successful response:

```json
{
  "success": true,
  "message": "Outage information retrieved successfully.",
  "data": {},
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}
```

Example validation response:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    {
      "field": "scheduledStartAt",
      "message": "Start time is required."
    }
  ]
}
```

Use appropriate response structures for endpoints that do not require pagination.

## Critical frontend data-minimization requirement

Never return complete Prisma database objects directly from API endpoints.

Create explicit response DTOs or serializers.

Only send fields needed by the particular frontend screen.

For example, public outage responses must not contain:

- createdById
- updatedById
- deletedAt
- internal employee information
- audit metadata
- internal operational notes
- authentication data
- database relationship objects that the frontend does not need

Employee endpoints must also avoid exposing password hashes, session tokens and unrelated private data.

Admin endpoints should return only the fields necessary for the administrator's task.

Use separate serializers for:

- Public outage.
- Employee outage.
- Admin outage.
- Employee profile.
- Public area.
- Admin employee.

Do not rely on hiding sensitive fields in React. Prevent their disclosure at the server/API level.

---

# 10. SECURITY REQUIREMENTS

Security is mandatory, not optional.

Implement:

1. Secure password hashing.
2. HttpOnly authentication cookies.
3. Secure cookie settings in production.
4. SameSite cookie protection.
5. Server-side authorization.
6. Role-based access control.
7. Geographical access restrictions.
8. Input validation.
9. SQL injection prevention through Prisma.
10. XSS prevention.
11. CSRF protection appropriate to the authentication architecture.
12. Login rate limiting.
13. Sensitive API rate limiting.
14. Secure session expiration.
15. Session revocation after account deactivation.
16. Secure password reset tokens.
17. Environment-variable secret management.
18. Security-conscious error responses.
19. Audit logging.
20. Request logging without secrets.

Additional rules:

- Never trust role information supplied by the browser.
- Never trust employee geographical assignments supplied by the browser.
- Never accept arbitrary user IDs for authorization decisions.
- Always fetch the authenticated user and permissions server-side.
- Validate UUIDs.
- Validate date ranges.
- Prevent mass assignment.
- Prevent privilege escalation.
- Prevent employees from editing unauthorized outages.
- Prevent unauthorized restoration updates.
- Apply safe database transactions.
- Use least-privilege database credentials in production.

Implement an authorization utility that can be reused by every protected route.

---

# 11. UI/UX DESIGN SYSTEM

This is one of the most important parts of the project.

I want the UI to look like it was designed and built by an elite professional product engineering team.

The design must NOT look like an ordinary AI-generated admin template.

## Design direction

Use the following inspiration for design quality, not direct imitation:

- Google: consistency and usability.
- Stripe: information hierarchy and dashboard clarity.
- Linear: polished interactions and clean layouts.
- Vercel: modern typography and restrained visual language.
- Government digital services: accessibility and clarity.

Do not copy their layouts, logos or branded elements.

## Overall visual identity

PowerGrid should feel like a trustworthy, modern public utility platform.

Suggested palette:

- Primary: deep navy or dark electric blue.
- Secondary: refined blue.
- Accent: controlled electric cyan.
- Success: accessible green.
- Warning: amber.
- Critical outage: red.
- Background: soft neutral gray or warm off-white.
- Surface: clean white.

Use colors consistently.

Avoid excessive gradients, excessive glassmorphism, glowing effects, unnecessary shadows and decorative elements.

## Typography

Use a modern, highly readable font such as Inter or a comparable professional typeface.

Establish a consistent typography scale.

Use:

- Clear page titles.
- Well-structured section headings.
- Comfortable body text.
- Readable labels.
- Consistent metadata styling.

## Layout principles

- Strong spacing system.
- Consistent alignment.
- Clear visual hierarchy.
- Balanced whitespace.
- Responsive grid systems.
- Predictable navigation.
- Consistent component sizing.
- Accessible contrast.
- Proper focus states.

Do not squeeze too much information into one screen.

## Employee dashboard design

Use a professional sidebar navigation with:

- Overview.
- Outages.
- Planned Shutdowns.
- Emergency Outages.
- Geographical Areas.
- Notifications.
- Profile.

Sidebar should support collapsed and expanded modes.

Create a clean header containing:

- Breadcrumbs.
- Page title context.
- Notification indicator.
- User profile menu.

Dashboard cards should have meaningful information, not just large numbers.

## Forms

Create forms with excellent usability.

- Group related fields.
- Use searchable selects.
- Use proper multi-select components.
- Show clear validation messages.
- Provide helpful descriptions.
- Use appropriate date/time pickers.
- Show loading states.
- Show success/error feedback.
- Prevent duplicate submission.
- Preserve entered values after validation errors.
- Display a review step before important publication actions.

## Outage status design

Use consistent status badges:

- Scheduled.
- Active.
- Restoration Estimate Updated.
- Restored.
- Cancelled.

Use meaningful colors and accessible text.

Do not rely on colors alone to communicate status.

## Interaction design

Implement:

- Smooth but restrained transitions.
- Hover feedback.
- Focus indicators.
- Loading skeletons.
- Toast notifications.
- Confirmation dialogs.
- Empty states.
- Error states.
- Pagination.
- Search feedback.
- Mobile navigation.

Every interactive element must actually work.

Do not use dead buttons or fake interactions.

## Anti-AI-generated UI requirements

Avoid these common patterns:

- Generic dashboard templates.
- Repeated identical cards everywhere.
- Random gradients.
- Oversized decorative headings.
- Unnecessary floating blobs.
- Emoji used as interface icons.
- Excessive rounded corners.
- Random chart placement.
- Too many colors.
- Huge empty dashboard sections.
- Repeated sections with no purpose.
- Fake statistics.
- Placeholder text.
- Generic landing-page sections that do not serve the product.

Build a distinctive visual language for PowerGrid.

Every page should look intentionally designed for its particular purpose.

---

# 12. RESPONSIVENESS AND ACCESSIBILITY

The entire application must work properly on:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Use responsive Tailwind CSS breakpoints.

Public pages should be mobile-first.

Employee forms must be comfortable to use on smaller screens.

Admin tables must have appropriate mobile alternatives.

Accessibility requirements:

- Semantic HTML.
- Keyboard navigation.
- Visible focus states.
- Accessible labels.
- Proper form associations.
- Screen-reader-friendly feedback.
- Sufficient color contrast.
- Accessible dialogs.
- Reduced-motion support.

Aim for strong WCAG 2.2 AA accessibility compliance.

---

# 13. NOTIFICATION SYSTEM

Implement a proper notification architecture.

Notification events include:

- New planned shutdown published.
- Emergency outage published.
- Estimated restoration time changed.
- Repair work update published.
- Outage restored.
- Planned shutdown cancelled.

Support:

1. In-app notifications for authenticated users.
2. Optional email notifications through a provider abstraction.
3. Area-based notification subscriptions for residents.

Important:

Do not build a fake notification system.

If real-time updates are implemented, use a suitable transport such as Server-Sent Events or another appropriate mechanism.

If persistent connections are unavailable in the deployment environment, provide reliable polling or refresh-based updates.

Do not claim real-time functionality if it is not implemented.

Use asynchronous processing or a reliable queue for notification delivery when required.

Avoid sending duplicate notifications.

---

# 14. BUSINESS LOGIC AND EDGE CASES

Implement proper business rules.

Handle these cases:

- Multiple areas affected by one outage.
- Multiple villages affected by one outage.
- Entire city affected.
- Planned shutdown created for a future date.
- Emergency outage published immediately.
- Estimated restoration time changed multiple times.
- Outage restored earlier than expected.
- Outage restoration delayed.
- Planned shutdown cancelled.
- Employee account deactivated.
- Employee loses geographical permissions.
- Two employees update the same outage simultaneously.
- Duplicate outage publication.
- Invalid date ranges.
- Time zone differences.
- Stale outage information.
- Database failure during publication.
- Notification delivery failure.

Store timestamps in UTC.

Display dates and times in the appropriate local timezone.

For the initial Indian deployment, use `Asia/Kolkata` as the display timezone.

Keep timezone handling consistent throughout the application.

For planned outages, validate that the end time is after the start time.

Do not allow an estimated restoration time earlier than the outage start unless an explicit correction workflow supports it.

Use concurrency-safe updates where necessary.

---

# 15. PERFORMANCE AND SCALABILITY

Build the application with future growth in mind.

Requirements:

- Server-side pagination.
- Database indexing.
- Efficient Prisma queries.
- Avoid N+1 queries.
- Select only required database fields.
- Use caching selectively.
- Invalidate cached data after relevant updates.
- Avoid unnecessary client-side JavaScript.
- Use Server Components by default.
- Use Client Components only when interaction requires them.
- Optimize images.
- Use lazy loading when useful.
- Avoid unnecessary API calls.
- Add appropriate database connection management.
- Avoid excessive database transactions.
- Use a scalable notification architecture.

Do not prematurely introduce complicated infrastructure.

Keep the system modular and maintainable.

---

# 16. TESTING REQUIREMENTS

Do not stop after the UI looks correct.

Test the complete application.

## Unit tests

Test:

- Outage validation.
- Date/time validation.
- Restoration calculations.
- Permission utilities.
- Area authorization.
- Status transitions.
- Response serializers.

## API integration tests

Test:

- Employee login.
- Invalid login.
- Public outage retrieval.
- Outage creation.
- Unauthorized outage creation.
- Multi-area outage creation.
- Unauthorized geographical access.
- Restoration updates.
- Outage cancellation.
- Employee management.
- Audit-log access.

## Security tests

Verify:

- Resident cannot access employee routes.
- Employee cannot access admin routes.
- Employee cannot access another employee's unauthorized area.
- Employee cannot change their role.
- Inactive employee cannot authenticate.
- Sensitive fields never appear in public responses.
- Password hashes never appear in API responses.
- Invalid input cannot corrupt database records.

## End-to-end tests

Use Playwright.

Test these complete workflows:

### Workflow 1: Planned shutdown

1. Admin creates an employee.
2. Admin assigns geographical permissions.
3. Employee logs in.
4. Employee creates a planned shutdown.
5. Employee selects multiple affected areas.
6. Employee publishes the schedule.
7. Public user visits the website.
8. Public user searches an affected area.
9. Public user sees the planned shutdown.
10. Public user opens outage details.

### Workflow 2: Emergency outage

1. Employee logs in.
2. Employee creates an emergency outage.
3. Employee selects affected geographical areas.
4. Employee publishes it.
5. The public portal displays the emergency outage.
6. Employee changes the restoration estimate.
7. The update history reflects the change.
8. Employee marks the outage restored.
9. Public portal displays the restored status.

### Workflow 3: Authorization

1. Employee attempts to access an unauthorized geographical area.
2. The API rejects the request.
3. No unauthorized database change occurs.
4. The security-relevant action is logged appropriately.

## Final quality checks

Run:

- ESLint.
- Production build.
- Unit tests.
- Integration tests.
- Playwright tests.
- Prisma schema validation.
- Prisma migration checks.

Fix all critical and high-priority errors.

Do not ignore failing tests.

---

# 17. DEVELOPMENT SEED DATA

Create a realistic development database seed.

Include:

- One super administrator.
- Two department administrators.
- Several employees.
- Multiple departments.
- Indian states.
- Sample districts.
- Multiple cities and villages.
- Multiple geographical areas.
- Sample feeders.
- Employee geographical assignments.
- Planned outages.
- Emergency outages.
- Restored outages.
- Outage update histories.

Create clearly documented development login credentials.

Never use hardcoded development passwords in production.

Never expose seed credentials in production builds.

---

# 18. ENVIRONMENT CONFIGURATION

Create a complete `.env.example`.

Include variables for:

- DATABASE_URL
- AUTH_SECRET
- NEXTAUTH_URL or the equivalent configured application URL.
- EMAIL_PROVIDER configuration if used.
- SMTP configuration if used.
- APPLICATION_URL

Never commit actual secrets.

Provide clear instructions for configuring the environment.

---

# 19. DOCUMENTATION

Create a professional README.md.

Include:

1. Project introduction.
2. Main features.
3. Technology stack.
4. Architecture overview.
5. Prerequisites.
6. Installation instructions.
7. Environment configuration.
8. Database setup.
9. Prisma migration instructions.
10. Seed instructions.
11. Development commands.
12. Production build commands.
13. Testing instructions.
14. API documentation.
15. Authentication and roles.
16. Default development credentials.
17. Deployment instructions.

Also document important database relationships and business rules.

---

# 20. EXECUTION PLAN

Follow this order independently.

## Phase 1 — Project inspection

Inspect the existing workspace.

Identify:

- Existing application files.
- Installed dependencies.
- Existing database setup.
- Existing configuration.
- Existing code that should be preserved.

Do not blindly overwrite existing work.

## Phase 2 — Architecture and database

- Implement the seven mandatory audit fields on every Prisma model.
- Implement the zero physical deletion policy and centralized soft-delete repositories before building feature workflows.
- Verify migrations and seed scripts are non-destructive.
- Establish Next.js architecture.
- Configure Tailwind CSS.
- Configure Prisma.
- Design and validate the database.
- Create migrations.
- Create seed data.

## Phase 3 — Authentication and security

- Implement authentication.
- Implement sessions.
- Implement RBAC.
- Implement authorization middleware/utilities.
- Implement geographical permission checks.

## Phase 4 — Backend APIs

- Implement public APIs.
- Implement employee APIs.
- Implement admin APIs.
- Implement validation.
- Implement DTOs and serializers.
- Implement audit logging.
- Implement notification services.

## Phase 5 — Public frontend

- Build the landing page.
- Build outage discovery.
- Build planned shutdown listings.
- Build outage details.
- Build area details.

## Phase 6 — Employee frontend

- Build employee login.
- Build employee dashboard.
- Build planned shutdown form.
- Build emergency outage form.
- Build outage management.
- Build restoration update workflows.

## Phase 7 — Admin frontend

- Build admin dashboard.
- Build employee management.
- Build department management.
- Build geographical management.
- Build feeder management.
- Build audit-log interface.

## Phase 8 — Polish

- Responsive design.
- Loading states.
- Error states.
- Empty states.
- Notifications.
- Accessibility.
- Performance improvements.

## Phase 9 — Testing and debugging

- Run database validation.
- Run unit tests.
- Run API tests.
- Run security tests.
- Run browser tests.
- Run production build.
- Fix all discovered issues.
- Retest affected functionality.

## Phase 10 — Final delivery

Deliver a complete running application.

---

# 21. FINAL ACCEPTANCE CRITERIA

The project is not complete until all the following conditions are satisfied.

- [ ] Next.js frontend and backend operate in one application.
- [ ] JavaScript and JSX are used throughout.
- [ ] Tailwind CSS is properly configured.
- [ ] Prisma and PostgreSQL work correctly.
- [ ] UUID identifiers are implemented.
- [ ] Every Prisma model has UUID id and all seven mandatory audit fields.
- [ ] Centralized soft-deletion filtering covers normal reads and nested relations.
- [ ] Restore/recovery workflows are protected, validated and audited.
- [ ] AuditLog is append-only and immutable.
- [ ] No normal application workflow uses physical deletion.
- [ ] Migrations and seeds preserve existing data.
- [ ] Database relations are valid.
- [ ] Employee authentication works.
- [ ] Super admin authentication works.
- [ ] Role-based authorization works.
- [ ] Geographical permissions work.
- [ ] Multiple-area outage creation works.
- [ ] Planned shutdown publication works.
- [ ] Emergency outage publication works.
- [ ] Restoration estimate updates work.
- [ ] Outage restoration works.
- [ ] Outage history is preserved.
- [ ] Public outage discovery works without login.
- [ ] API responses do not expose unnecessary data.
- [ ] Audit logs are recorded.
- [ ] Notifications work according to the implemented provider.
- [ ] Responsive UI works.
- [ ] All important buttons and forms work.
- [ ] No critical security vulnerabilities remain.
- [ ] Automated tests pass.
- [ ] Production build succeeds.
- [ ] README is complete.

# 22. MOST IMPORTANT FINAL INSTRUCTIONS

I do not want a prototype, a static dashboard, a frontend-only implementation or a collection of disconnected pages.

I want the complete working PowerGrid platform.

Think like a product engineering team building software for an actual electricity distribution department.

Prioritize:

1. Correct business logic.
2. Database integrity.
3. Security.
4. Proper authorization.
5. API quality.
6. Data minimization.
7. Exceptional UI/UX.
8. Maintainability.
9. Performance.
10. Thorough testing.

Do not sacrifice functionality for visual appearance.

Do not sacrifice security for convenience.

Do not sacrifice usability for unnecessary complexity.

Do not add features just to make the project look bigger.

Make every feature meaningful.

**Take ownership of the entire development process. Make decisions independently, implement everything, test everything, fix everything you can, and deliver the finished application.**

When finished, provide a concise delivery report containing:

- What was implemented.
- Database models created.
- APIs implemented.
- Authentication and roles.
- Tests executed and their results.
- Production build status.
- Any remaining external configuration requirements.
- Exact commands to start the application locally.

Do not stop until the project is genuinely functional and the acceptance criteria have been checked.

---

# 23. FINAL ZERO-DELETION COMPLIANCE GATE

Before declaring PowerGrid complete, perform a dedicated compliance review.

1. Parse/inspect `schema.prisma` and confirm every model has:
   - `id String @id @default(uuid()) @db.Uuid`
   - `createdAt`
   - `createdBy`
   - `updatedAt`
   - `updatedBy`
   - `is_deleted`
   - `deletedAt`
   - `deletedBy`
2. Confirm all seven audit fields have the exact consistent database mappings and correct nullable/default semantics.
3. Confirm all create/update/delete/restore operations populate audit attribution server-side.
4. Search all application code, scripts, migrations and tests for Prisma `delete`, `deleteMany`, SQL `DELETE`, `TRUNCATE`, destructive table drops and reset commands. Explain every match and prove no normal workflow can physically remove application data.
5. Confirm all ordinary queries, nested relations, counts, aggregates, dashboard metrics, public APIs, employee APIs and admin APIs exclude `is_deleted = true`.
6. Confirm deleted-record access is isolated to explicit recovery repositories and protected endpoints.
7. Confirm AuditLog cannot be updated or soft-deleted through application workflows.
8. Confirm foreign-key actions do not cascade physical deletion of business history.
9. Confirm partial unique indexes or documented uniqueness rules handle soft-deleted records correctly.
10. Confirm seed scripts are idempotent and never clear or overwrite existing data.
11. Confirm migrations are incremental, reviewed and data-preserving.
12. Run automated tests for every item above and include results in the final delivery report.

If any check fails, the project is not complete. Fix it and rerun the relevant checks.

**The final product must preserve application history by default. No convenience shortcut is allowed to silently destroy data.**
