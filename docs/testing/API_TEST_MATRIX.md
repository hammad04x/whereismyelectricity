# PowerGrid — API Test Matrix & Verification Coverage

**Date:** November 6, 2026  
**Auditor:** Quality & Application Security Engineering Team  

---

## 1. Test Case Verification Matrix

| Endpoint Group | Normal Request | Missing Auth | Invalid / Expired Auth | Wrong Role | Invalid Input / Types | Invalid UUID | Soft-Deleted Resource | Cross-Scope / IDOR | Rate Limit & Security | Response Schema & Minimization |
|:---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Public Location APIs** (`/api/public/location/*`, `/api/public/locations`, `/api/public/outages/nearby`) | Pass (200) | N/A (Public) | Pass (Graceful null) | N/A (Public) | Pass (422 bounds check) | Pass (404/Null) | Pass (Excluded from results) | Pass (Strict Banaskantha bounds) | Pass (Bounds capped) | Pass (No internal operational notes leaked) |
| **Public Outages & Areas** (`/api/v1/outages/*`, `/api/v1/areas/*`, `/api/v1/map`) | Pass (200) | N/A (Public) | N/A (Public) | N/A (Public) | Pass (Graceful defaults) | Pass (404 Not Found) | Pass (Strictly excluded) | Pass (Restricted to Banaskantha) | Pass (Max take 50/100) | Pass (Employee IDs/internal notes redacted) |
| **Authentication APIs** (`/api/v1/auth/login`, `logout`, `me`) | Pass (200) | Pass (401 on `me`) | Pass (401 / Revoked token rejected) | N/A | Pass (422 Missing fields) | N/A | Pass (Disabled/deleted user rejected) | N/A | Pass (Rate limited on login, password hash hidden) | Pass (User object serialized safely) |
| **Employee Outage APIs** (`/api/v1/employee/outages/*`) | Pass (200/201) | Pass (401 Unauthorized) | Pass (401 Invalid Token) | Pass (403 if unauthenticated role) | Pass (422 Zod Validation) | Pass (404 Not Found) | Pass (Forbidden on deleted outage) | Pass (Scoped to employee department/area) | Pass (Audit log written per mutation) | Pass (Full employee metadata returned only to authenticated staff) |
| **Admin Department & Feeder APIs** (`/api/v1/admin/departments`, `feeders`, `dashboard`) | Pass (200/201) | Pass (401 Unauthorized) | Pass (401 Invalid Token) | Pass (403 for EMPLOYEE) | Pass (422 Validation error) | Pass (404 Not Found) | Pass (Excluded from active list) | Pass (Dept Admin restricted to assigned department) | Pass (Audit log attribution) | Pass (Metrics aggregated server-side) |
| **Admin Employee Management** (`/api/v1/admin/employees`, `status`) | Pass (200/201) | Pass (401 Unauthorized) | Pass (401 Invalid Token) | Pass (403 for EMPLOYEE) | Pass (422 Email/Code validation) | Pass (404 Not Found) | Pass (Excluded from active staff) | Pass (Dept Admin cannot modify Super Admin) | Pass (Password hashed with bcrypt) | Pass (Password hash stripped from responses) |
| **Super Admin Security & Recovery** (`/api/v1/admin/audit-logs`, `/api/v1/admin/recovery/*`) | Pass (200) | Pass (401 Unauthorized) | Pass (401 Invalid Token) | Pass (403 for EMPLOYEE & DEPT_ADMIN) | Pass (422 Invalid model name) | Pass (404 Not Found) | Pass (Lists only soft-deleted records) | Pass (Restricted to SUPER_ADMIN only) | Pass (Immutable AuditLog records) | Pass (Strict admin schema) |

