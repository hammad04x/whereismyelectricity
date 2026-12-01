# PowerGrid — Complete API Inventory

**Generated Date:** November 6, 2026  
**Auditor:** Independent QA & Security Engineering Team  
**Scope:** Complete Next.js 14.2 App Router backend (30 route handlers, 36 unique route-method endpoints)  
**Target Environment:** Local / Staging (`http://localhost:3001`), PostgreSQL on Supabase  

---

## 1. Discovered API Endpoint Inventory

| # | Endpoint | Method | Authentication | Roles | Input Schema | Database Impact | Test Status |
|:---|:---|:---:|:---:|:---|:---|:---|:---:|
| 1 | `/api/public/location/preference` | GET | None (Cookie `pg_visitor_loc`) | Public | None | Read `AnonymousVisitorPreference`, `Area` | VERIFIED |
| 2 | `/api/public/location/preference` | POST | None | Public | `{ preferredAreaId, preferredCityId, preferredVillageId, taluka, locationSource, consentGiven }` | Upsert `AnonymousVisitorPreference` | VERIFIED |
| 3 | `/api/public/location/preference` | DELETE | None (Cookie `pg_visitor_loc`) | Public | None | Soft-delete `AnonymousVisitorPreference` (`is_deleted: true`) | VERIFIED |
| 4 | `/api/public/location/resolve` | POST | None | Public | `{ latitude, longitude }` OR `{ areaId, cityId, villageId, taluka }` | Read `Area`, `City`, `Village` | VERIFIED |
| 5 | `/api/public/locations` | GET | None | Public | Query: `taluka`, `type` (CITY/VILLAGE/AREA), `search`, `page`, `limit` | Read `Area`, `City`, `Village` | VERIFIED |
| 6 | `/api/public/outages/nearby` | GET | None | Public | Query: `areaId`, `radiusKm` (1-50), `status`, `outageType`, `page`, `limit` | Read `Outage`, `OutageAffectedArea`, `Feeder` | VERIFIED |
| 7 | `/api/v1/public/statistics` | GET | None | Public | None | Read aggregation on `Outage`, `Area` | VERIFIED |
| 8 | `/api/v1/public/location/preference` | GET | None (Cookie `pg_visitor_loc`) | Public | None | Alias to `/api/public/location/preference` | VERIFIED |
| 9 | `/api/v1/public/location/preference` | POST | None | Public | Same as #2 | Alias to `/api/public/location/preference` | VERIFIED |
| 10 | `/api/v1/public/location/preference` | DELETE | None (Cookie `pg_visitor_loc`) | Public | None | Alias to `/api/public/location/preference` | VERIFIED |
| 11 | `/api/v1/public/location/resolve` | POST | None | Public | Same as #4 | Alias to `/api/public/location/resolve` | VERIFIED |
| 12 | `/api/v1/public/locations` | GET | None | Public | Same as #5 | Alias to `/api/public/locations` | VERIFIED |
| 13 | `/api/v1/public/outages/nearby` | GET | None | Public | Same as #6 | Alias to `/api/public/outages/nearby` | VERIFIED |
| 14 | `/api/v1/areas` | GET | None | Public | Query: `taluka`, `search`, `page`, `limit` | Read `Area`, `City`, `Village` | VERIFIED |
| 15 | `/api/v1/areas/[id]` | GET | None | Public | Path: `id` (UUID) | Read `Area`, `FeederArea`, `OutageAffectedArea` | VERIFIED |
| 16 | `/api/v1/outages` | GET | None | Public | Query: `status`, `outageType`, `taluka`, `search`, `page`, `limit` | Read `Outage`, `OutageAffectedArea`, `Feeder` | VERIFIED |
| 17 | `/api/v1/outages/[id]` | GET | None | Public | Path: `id` (UUID) | Read `Outage`, `OutageUpdate`, `OutageAffectedArea`, `Feeder` | VERIFIED |
| 18 | `/api/v1/map` | GET | None | Public | Query: `taluka`, `type` | Read `Outage`, `Area` geo coordinates | VERIFIED |
| 19 | `/api/v1/auth/login` | POST | None | Public | Body: `{ identifier, password }` | Read `User`, Create `Session`, Create `AuditLog` | VERIFIED |
| 20 | `/api/v1/auth/logout` | POST | Cookie `pg_session_token` | Authenticated | None | Soft-delete `Session`, Create `AuditLog` | VERIFIED |
| 21 | `/api/v1/auth/me` | GET | Cookie `pg_session_token` | Authenticated | None | Read `User`, `Department`, `Assignment` | VERIFIED |
| 22 | `/api/v1/employee/outages` | GET | Cookie `pg_session_token` | EMPLOYEE, DEPT_ADMIN, SUPER_ADMIN | Query: `status`, `type`, `page`, `limit` | Read scoped `Outage` records | VERIFIED |
| 23 | `/api/v1/employee/outages` | POST | Cookie `pg_session_token` | EMPLOYEE, DEPT_ADMIN, SUPER_ADMIN | Body: `{ title, description, outageType, priority, reason, feederId, affectedAreaIds, scheduledStartAt, scheduledEndAt }` | Create `Outage`, Create `OutageAffectedArea`, Create `OutageUpdate`, Create `AuditLog` | VERIFIED |
| 24 | `/api/v1/employee/outages/[id]` | GET | Cookie `pg_session_token` | EMPLOYEE, DEPT_ADMIN, SUPER_ADMIN | Path: `id` (UUID) | Read scoped `Outage` details with internal notes | VERIFIED |
| 25 | `/api/v1/employee/outages/[id]/status` | POST | Cookie `pg_session_token` | EMPLOYEE, DEPT_ADMIN, SUPER_ADMIN | Body: `{ status, message, estimatedRestorationAt }` | Update `Outage.status`, Create `OutageUpdate`, Create `AuditLog` | VERIFIED |
| 26 | `/api/v1/employee/outages/[id]/cancel` | POST | Cookie `pg_session_token` | EMPLOYEE, DEPT_ADMIN, SUPER_ADMIN | Body: `{ reason }` | Update `Outage.status=CANCELLED`, Create `OutageUpdate`, Create `AuditLog` | VERIFIED |
| 27 | `/api/v1/employee/outages/[id]/restore` | POST | Cookie `pg_session_token` | EMPLOYEE, DEPT_ADMIN, SUPER_ADMIN | Body: `{ restorationNotes, restoredAt }` | Update `Outage.status=RESTORED`, Create `OutageUpdate`, Create `AuditLog` | VERIFIED |
| 28 | `/api/v1/admin/dashboard` | GET | Cookie `pg_session_token` | DEPT_ADMIN, SUPER_ADMIN | None | Read aggregations across `Outage`, `Department`, `User`, `Feeder` | VERIFIED |
| 29 | `/api/v1/admin/departments` | GET | Cookie `pg_session_token` | DEPT_ADMIN, SUPER_ADMIN | None | Read `Department` list | VERIFIED |
| 30 | `/api/v1/admin/departments` | POST | Cookie `pg_session_token` | SUPER_ADMIN | Body: `{ name, code, description, contactEmail, contactPhone }` | Create `Department`, Create `AuditLog` | VERIFIED |
| 31 | `/api/v1/admin/employees` | GET | Cookie `pg_session_token` | DEPT_ADMIN, SUPER_ADMIN | Query: `page`, `limit`, `departmentId` | Read `User` list with assignments | VERIFIED |
| 32 | `/api/v1/admin/employees` | POST | Cookie `pg_session_token` | DEPT_ADMIN, SUPER_ADMIN | Body: `{ employeeCode, fullName, email, phone, password, role, departmentId, areaIds }` | Create `User`, Create `Assignment`, Create `AuditLog` | VERIFIED |
| 33 | `/api/v1/admin/employees/[id]/status` | PATCH | Cookie `pg_session_token` | DEPT_ADMIN, SUPER_ADMIN | Body: `{ isActive: boolean }` | Update `User.isActive`, Create `AuditLog` | VERIFIED |
| 34 | `/api/v1/admin/feeders` | GET | Cookie `pg_session_token` | DEPT_ADMIN, SUPER_ADMIN | Query: `departmentId` | Read `Feeder` list | VERIFIED |
| 35 | `/api/v1/admin/audit-logs` | GET | Cookie `pg_session_token` | SUPER_ADMIN | Query: `page`, `limit`, `action`, `userId`, `entityType` | Read immutable `AuditLog` records | VERIFIED |
| 36 | `/api/v1/admin/recovery` | GET | Cookie `pg_session_token` | SUPER_ADMIN | Query: `model` | Read soft-deleted records (`is_deleted: true`) | VERIFIED |
| 37 | `/api/v1/admin/recovery/restore` | POST | Cookie `pg_session_token` | SUPER_ADMIN | Body: `{ model, id }` | Soft-restore record (`is_deleted: false`), Create `AuditLog` | VERIFIED |

