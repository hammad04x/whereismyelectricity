# POWERGRID — COMPLETE ENTERPRISE-GRADE API TESTING, SECURITY PENETRATION TESTING, LIVE UI QA, PRODUCTION READINESS & BUG ELIMINATION

## 1. YOUR ROLE

You are acting as an independent enterprise software quality and security engineering team.

Your responsibilities include:

- Principal QA Engineer
- Senior API Testing Engineer
- Application Security Engineer
- Penetration Tester
- Backend Engineer
- Frontend Testing Engineer
- Database Testing Engineer
- Performance Engineer
- Reliability Engineer
- Production Readiness Auditor

You are working on my existing PowerGrid application.

Your task is NOT to perform a superficial testing pass.

Your task is to systematically inspect, test, attack, validate, debug, repair, and retest the entire application.

I want you to test the application as if it were about to be deployed for real electricity consumers and government/department employees.

**Do not assume that existing functionality is secure because it appears to work in the UI. Do not trust existing API implementations, middleware, frontend validations, database relationships, or authentication logic without independently testing them.**

---

# 2. PRIMARY OBJECTIVE

Perform a complete quality and security assessment of the existing application.

The assessment must cover:

1. Every API endpoint.
2. Every HTTP method.
3. Every public page.
4. Every protected page.
5. Every form.
6. Every important UI interaction.
7. Every user role.
8. Every authentication flow.
9. Every authorization boundary.
10. Every database mutation.
11. Every geographical access restriction.
12. Every outage workflow.
13. Every location-preference workflow.
14. Every notification workflow.
15. Every error-handling path.
16. Every important integration.
17. Application performance.
18. Application recovery and reliability.

Do not test only the dashboard or a few common APIs.

Discover and test the actual existing application, not an imagined API list.

---

# 3. SAFETY AND TEST ENVIRONMENT RULES

Before starting, inspect the environment.

Determine:

- Application base URL
- Database connection target
- Development/staging/production environment
- Authentication configuration
- API route structure
- Available test commands
- Existing test framework
- Existing seed data
- Existing demo accounts
- Existing CI configuration

## 3.1 Testing environment

Use the following priority:

1. Dedicated isolated test environment.
2. Local development environment with realistic seeded data.
3. Staging environment with explicit authorization.
4. Production only for approved, non-destructive verification.

Do not execute destructive penetration tests against production.

Never run:

- Database reset against production.
- Destructive SQL.
- Uncontrolled mass record creation.
- Uncontrolled mass login attempts.
- Denial-of-service attacks.
- Resource exhaustion tests.
- Destructive file upload tests.
- Unbounded crawler scans.
- Tests intended to disrupt real users.
- Unauthorized third-party infrastructure scans.

If production testing is required, use a documented allowlist, approved test accounts, strict request limits, and non-destructive checks.

Do not claim that production is secure based only on local testing.

## 3.2 Test data isolation

Create dedicated test records and test users.

Use unique identifiers for test records.

Use clearly labelled test data.

Every test must know which records it created.

After testing:

- Clean up temporary test data using the approved test-environment cleanup process.
- Never delete genuine application records.
- Preserve the application's zero physical deletion policy for normal application operations.
- Verify that no test data has affected unrelated records.

Take a backup before any risky test-environment database operation.

---

# 4. PHASE ONE — COMPLETE API DISCOVERY

Before testing, discover every API endpoint.

Do not rely only on existing documentation.

Inspect the actual codebase.

Search:

- `src/app/api`
- Next.js Route Handlers
- API middleware
- Authentication handlers
- Server actions, if any
- Internal service calls
- Public data endpoints
- Admin endpoints
- Employee endpoints
- Department Admin endpoints
- Location endpoints
- Outage endpoints
- Notification endpoints
- Upload endpoints
- Search endpoints
- Reporting endpoints

Identify:

- HTTP method
- Route path
- Authentication requirement
- Required roles
- Required permissions
- Input schema
- Output schema
- Database tables accessed
- Related services
- Side effects
- Rate limits
- Expected HTTP responses

Also inspect dynamically generated or parameterized routes.

Do not overlook endpoints because they are not linked from the UI.

## 4.1 Build an API inventory

Create:

`docs/testing/API_INVENTORY.md`

Include a table:

| Endpoint | Method | Authentication | Roles | Input | Database impact | Test status |
|---|---|---|---|---|---|---|

Every discovered endpoint must be included.

If an endpoint has multiple supported HTTP methods, test each supported method separately.

Identify unsupported methods and verify they return appropriate responses.

Do not invent endpoint behavior that is not present in the implementation.

## 4.2 Build an API coverage matrix

Create:

`docs/testing/API_TEST_MATRIX.md`

For every endpoint, track:

- Normal request
- Missing authentication
- Invalid authentication
- Expired authentication
- Revoked authentication
- Wrong role
- Wrong permission
- Invalid input
- Missing fields
- Null values
- Incorrect data types
- Invalid UUID
- Nonexistent resource
- Soft-deleted resource
- Cross-user access
- Cross-department access
- Cross-location access
- Boundary values
- Unexpected values
- Database failure
- Duplicate submission
- Concurrent submission
- Rate limiting
- Response schema
- Sensitive information exposure

Do not mark an endpoint as complete until its applicable cases have been executed.

---

# 5. PHASE TWO — BUILD A REAL API TESTING FRAMEWORK

Use an appropriate existing testing framework.

If the project does not have a suitable framework, select and install compatible tools.

Recommended:

- Vitest or Jest for unit/integration tests.
- Supertest or direct HTTP requests for API testing, where compatible.
- Playwright for browser automation.
- Zod or existing schemas for input validation.
- OWASP ZAP for controlled dynamic application security testing.
- npm audit or an appropriate dependency vulnerability scanner.
- Semgrep or an equivalent static analysis tool.

Do not introduce unnecessary overlapping testing tools.

Create reusable test utilities:

- API request helper
- Authentication helper
- Test account factory
- Database fixture helper
- Cleanup helper
- Response assertion helper
- Permission assertion helper
- Test data factory
- Correlation ID helper

Test the actual running application through HTTP requests.

Do not test only internal service functions and then claim that the APIs are tested.

---

# 6. PHASE THREE — TEST EVERY API IN MULTIPLE WAYS

For every endpoint, execute all applicable scenarios.

## 6.1 Normal successful requests

Test:

- Correct request
- Correct authentication
- Correct role
- Correct permissions
- Valid data
- Valid related IDs
- Expected database changes
- Correct response
- Correct response structure

Verify the actual database result after mutations.

A successful API response does not prove that the database was updated correctly.

## 6.2 Missing and malformed inputs

Test:

- Missing request body
- Empty request body
- Missing required fields
- Extra unexpected fields
- Null values
- Empty strings
- Whitespace-only strings
- Incorrect data types
- Very long strings
- Invalid dates
- Invalid UUIDs
- Invalid enums
- Negative numbers
- Zero values
- Extremely large numbers
- Nested objects where strings are expected
- Arrays where objects are expected
- Objects where arrays are expected

Expected result:

- Controlled validation error.
- Appropriate HTTP status.
- No application crash.
- No unintended database mutation.
- No sensitive stack trace.

## 6.3 HTTP method tests

For every route, test:

- Supported methods.
- Unsupported methods.
- Missing method handling.
- OPTIONS behavior where relevant.
- HEAD behavior where supported.

Verify that an endpoint cannot perform an unintended action through an incorrect HTTP method.

## 6.4 Response validation

Verify:

- Correct status codes.
- Correct content type.
- Consistent response schema.
- No unexpected null fields.
- No sensitive fields.
- No internal database objects.
- No stack traces.
- No password hashes.
- No session tokens.
- No internal employee notes in public responses.

Test that errors are consistent and useful.

---

# 7. PHASE FOUR — REAL-WORLD BUSINESS WORKFLOW TESTING

Do not test each endpoint in isolation only.

Test complete workflows in the same order real users would perform them.

Use realistic test data based on the existing Banaskantha geographical dataset.

Create test users:

- SUPER_ADMIN
- DEPARTMENT_ADMIN
- EMPLOYEE
- Anonymous public visitor

Use unique test records.

## 7.1 Super Admin workflow

Test:

1. Login.
2. Open dashboard.
3. Create department.
4. Create department admin.
5. Create employee.
6. Create or update geographical records.
7. Create feeder.
8. Assign locations.
9. View all relevant records.
10. Update records.
11. Soft-delete records.
12. Restore records.
13. View audit logs.
14. Review notifications.
15. Logout.

Verify each database change.

## 7.2 Department Admin workflow

Test:

1. Login.
2. View department dashboard.
3. View assigned geographical scope.
4. Create employees.
5. Assign employees to locations.
6. Update assignments.
7. Create planned outages.
8. Create emergency outages where authorized.
9. Update outages.
10. Publish restoration updates.
11. Review department reports.
12. Logout.

Attempt to access another department's records.

Expected: access denied.

## 7.3 Employee workflow

Test:

1. Login.
2. View assigned areas.
3. Create planned outage.
4. Select multiple affected locations.
5. Select a feeder.
6. Enter reason.
7. Set scheduled start and end.
8. Submit.
9. Update outage.
10. Record partial restoration.
11. Mark restored where authorized.
12. View outage history.
13. Logout.

Attempt operations outside assigned locations.

Expected: access denied.

## 7.4 Public visitor workflow

Test:

1. Open website without login.
2. Select current-location option.
3. Handle GPS permission granted.
4. Handle GPS permission denied.
5. Select manual location.
6. Select Banaskantha.
7. Select a taluka.
8. Select a village or town.
9. View relevant outages.
10. Open outage details.
11. Open map.
12. Change location.
13. Save location preference.
14. Reload website.
15. Verify saved preference.
16. Clear preference.

Ensure public users cannot access administrative information.

## 7.5 Multi-location outage workflow

Create a test outage affecting:

- Multiple areas.
- Multiple villages.
- A shared feeder.

Verify:

- All assigned affected locations receive the correct outage.
- Unrelated locations do not receive the outage.
- Public map markers are correct.
- Location-specific APIs return correct records.
- Notifications target the correct subscribers.
- Restoration updates are reflected consistently.

---

# 8. PHASE FIVE — AUTHENTICATION PENETRATION TESTING

Authentication must be independently tested.

Do not trust frontend login state.

Test:

## 8.1 Login

- Correct username and password.
- Incorrect password.
- Nonexistent account.
- Empty credentials.
- Malformed credentials.
- Disabled user.
- Soft-deleted user.
- Locked or rate-limited account.
- Repeated failed attempts.
- Extremely long inputs.
- Special characters.
- Unexpected request fields.

Verify that responses do not unnecessarily reveal whether an account exists.

## 8.2 Session security

Test:

- Missing cookie.
- Random cookie.
- Modified cookie.
- Expired session.
- Revoked session.
- Replayed old session.
- Session belonging to another user.
- Logout followed by token reuse.
- Password change followed by old-session reuse.
- Disabled account with an existing session.

Verify server-side session validation on every protected request.

## 8.3 Browser storage tampering

Try modifying:

- localStorage.
- sessionStorage.
- Frontend authentication state.
- Frontend role values.
- Frontend user IDs.
- Cookie values.
- Request headers.
- Request payloads.

Expected:

Changing browser-controlled values must never grant privileges.

## 8.4 Session fixation and token handling

Verify:

- Session identifiers rotate when required.
- Login does not reuse an unsafe pre-authentication session.
- Session secrets are not exposed in API responses.
- Cookies have appropriate security attributes.
- Logout revokes the server-side session.
- Expired sessions are rejected.

## 8.5 Password security

Verify:

- Passwords are hashed.
- Passwords are never stored as plain text.
- Password hashes never appear in API responses.
- Password reset tokens are random, single-use, and expire.
- Password reset cannot be abused to take over another account.
- Password changes invalidate relevant sessions.
- Privileged accounts cannot be registered through public routes.

---

# 9. PHASE SIX — AUTHORIZATION AND IDOR TESTING

This is one of the highest-priority security areas.

Test Broken Object Level Authorization (BOLA/IDOR).

Do not rely on role-based menu visibility.

Every protected operation must enforce authorization on the server.

## 9.1 User substitution

Create two employees:

- Employee A
- Employee B

Attempt:

- Employee A viewing Employee B's details.
- Employee A updating Employee B's details.
- Employee A accessing Employee B's assignments.
- Employee A changing Employee B's role.
- Employee A reading Employee B's notifications.
- Employee A revoking Employee B's session.

Expected: access denied unless explicitly authorized.

## 9.2 Department boundary testing

Create two departments.

Attempt to:

- Read another department's employees.
- Update another department's records.
- Create outages for another department.
- Change another department's assignments.
- Access another department's reports.
- Access another department's audit records.

Expected: access denied.

## 9.3 Geographical boundary testing

Create records across multiple talukas.

Attempt to access:

- Another employee's areas.
- Another department's locations.
- Unassigned feeders.
- Unrelated outages.
- Deleted locations.
- Unauthorized geographical relationships.

Expected: server-side authorization denies access.

## 9.4 Privilege escalation

Attempt:

- Employee changing their role to SUPER_ADMIN.
- Employee assigning themselves additional permissions.
- Department Admin promoting themselves to Super Admin.
- Public visitor accessing administrative APIs.
- User modifying role fields in request bodies.
- User modifying role-related headers.

Expected: no unauthorized privilege escalation.

---

# 10. PHASE SEVEN — OWASP APPLICATION SECURITY TESTING

Perform a structured review using the current applicable OWASP Top 10 and OWASP API Security Top 10 guidance.

Test for the following vulnerabilities.

## 10.1 Injection

Test safely for:

- SQL injection.
- Unsafe raw Prisma queries.
- Command injection.
- Search parameter injection.
- Filter injection.
- JSON input manipulation.

Use non-destructive test payloads.

Verify that parameterized database queries and strict validation prevent injection.

## 10.2 Cross-site scripting

Test:

- Stored XSS.
- Reflected XSS.
- DOM-based XSS.
- Outage descriptions.
- Location names.
- Employee names.
- Notification messages.
- Search inputs.
- Rich text fields, if present.

Use harmless proof-of-execution payloads in isolated test data.

Verify that user-generated content is safely rendered.

## 10.3 Cross-site request forgery

Test state-changing requests.

Verify:

- Appropriate CSRF protection.
- Correct cookie SameSite behavior.
- Origin/Referer validation where appropriate.
- Sensitive actions cannot be triggered through an unauthorized cross-origin request.

## 10.4 Server-side request forgery

Inspect any functionality that:

- Fetches external URLs.
- Processes remote images.
- Imports external data.
- Calls webhooks.
- Uses user-supplied URLs.

Attempt controlled SSRF tests against local test targets.

Prevent access to:

- Cloud metadata endpoints.
- Internal network resources.
- Localhost administrative services.
- Private IP ranges where not explicitly required.

Do not perform scans against external systems.

## 10.5 File upload security

If uploads exist, test:

- Invalid MIME type.
- Double extensions.
- Large files.
- Empty files.
- Unexpected formats.
- Malicious filenames.
- Path traversal.
- Unauthorized uploads.
- Unauthorized downloads.

Verify that file validation occurs on the server.

Do not trust file extensions supplied by the browser.

## 10.6 Security misconfiguration

Check:

- Debug mode in production.
- Exposed environment variables.
- Unnecessary public endpoints.
- Directory listings.
- Verbose error pages.
- Missing security headers.
- Insecure cookies.
- CORS misconfiguration.
- Unrestricted methods.
- Publicly accessible sensitive files.

## 10.7 Sensitive data exposure

Inspect actual HTTP responses.

Ensure public users cannot receive:

- Password hashes.
- Session secrets.
- Employee private data.
- Internal notes.
- Audit log contents.
- Private user preferences.
- Internal database IDs where inappropriate.
- Administrative configuration.
- Secret environment values.

## 10.8 API resource consumption

Test controlled limits for:

- Extremely large pagination values.
- Large request bodies.
- Deep nested JSON.
- Expensive filters.
- Repeated requests.
- Excessive search terms.
- Large geographical queries.

Verify:

- Maximum page sizes.
- Request size limits.
- Rate limits.
- Query timeouts where appropriate.
- Safe error responses.

Do not perform denial-of-service testing against production.

---

# 11. PHASE EIGHT — LOCATION AND OUTAGE DATA SECURITY

Test the location-aware feature separately.

## 11.1 Anonymous visitor security

Attempt:

- Guessing another visitor ID.
- Reusing another visitor's preference token.
- Modifying preference identifiers.
- Reading another visitor's saved location.
- Updating another visitor's preference.
- Clearing another visitor's preference.
- Using anonymous identity for administrative APIs.

Expected: anonymous preferences remain isolated and never grant authentication.

## 11.2 GPS input security

Test:

- Invalid latitude.
- Invalid longitude.
- Out-of-range coordinates.
- Missing coordinates.
- Incorrect data types.
- Extremely precise coordinates.
- Coordinates outside the supported geographical dataset.
- Fake location IDs.
- Mismatched coordinates and location IDs.

Never trust a client-supplied location ID merely because the coordinates are valid.

## 11.3 Outage filtering accuracy

Create test outages:

- Palanpur outage.
- Deesa outage.
- Dhanera outage.
- Multi-village outage.
- Shared-feeder outage.
- Unrelated nearby outage.
- Soft-deleted outage.

Verify that the location-specific API returns only outages with valid affected-location or feeder relationships.

A nearby location must not automatically be treated as affected.

## 11.4 Public data restrictions

Verify that public APIs never expose:

- Employee internal notes.
- Private administrative updates.
- Unpublished outage records.
- Internal security events.
- Deleted records.
- Unauthorized user data.

---

# 12. PHASE NINE — DATABASE INTEGRITY AND TRANSACTION TESTING

Every important API must be checked against actual database changes.

Test:

- Correct record creation.
- Correct updates.
- Correct foreign keys.
- Correct audit attribution.
- Soft deletion.
- Restoration.
- Duplicate prevention.
- Unique constraints.
- Invalid relationship rejection.
- Transaction rollback.
- Concurrent modifications.

## 12.1 Transaction failure tests

Simulate controlled failures during multi-step operations.

Example:

Creating an outage requires:

1. Create outage.
2. Assign affected areas.
3. Create outage update.
4. Create notification/outbox records.
5. Write audit information.

Simulate a failure at a safe test point.

Verify that the database does not end up in a partially committed inconsistent state.

Use transactions where necessary.

## 12.2 Concurrent request testing

Test:

- Two employees updating the same outage.
- Two requests creating the same assignment.
- Duplicate outage submissions.
- Simultaneous restoration updates.
- Duplicate notification generation.

Verify:

- No unexpected duplicate records.
- No corrupted relationships.
- Correct conflict handling.
- Appropriate idempotency behavior.
- Correct final status.

## 12.3 Zero physical deletion verification

Search the codebase for:

- Prisma `delete()`.
- Prisma `deleteMany()`.
- SQL `DELETE`.
- `TRUNCATE`.
- Cascading destructive deletion.
- Destructive reset commands.

Review every occurrence.

Normal application workflows must use the existing soft-delete policy.

Test that deleted records disappear from normal API results and remain recoverable through authorized recovery workflows.

AuditLog remains immutable.

Do not weaken the existing data-preservation requirements.

---

# 13. PHASE TEN — LIVE UI TESTING WITH PLAYWRIGHT

This is mandatory.

Do not stop at API tests.

Run the actual application in a browser.

Use Playwright to interact with the real UI as a user would.

Do not only inspect React components or render isolated snapshots.

Test the live running application.

## 13.1 Browser test setup

Configure Playwright with:

- Base URL.
- Browser projects.
- Desktop viewport.
- Mobile viewport.
- Authentication fixtures.
- Role-specific test accounts.
- Screenshots on failure.
- Video recording when useful.
- Trace recording on failure.
- Console error capture.
- Failed network request capture.

Use a dedicated test database and test accounts.

## 13.2 Test all public pages

Open every public route.

Check:

- Page loads.
- Data appears correctly.
- Loading state.
- Empty state.
- Error state.
- Navigation.
- Search.
- Filters.
- Pagination.
- Forms.
- Map.
- Location selection.
- Outage details.
- Responsive layout.

## 13.3 Test every admin page

For each role:

- Login.
- Navigate to every allowed page.
- Load data.
- Search.
- Filter.
- Create records.
- Update records.
- Delete using soft deletion.
- Restore records where authorized.
- View details.
- Navigate backward and forward.
- Refresh pages.
- Open deep links directly.
- Attempt unauthorized routes.

Do not test only menu navigation.

Manually enter protected URLs into the browser and verify server-side protection.

## 13.4 Test every form through the UI

For each form:

- Submit valid values.
- Submit empty values.
- Submit invalid values.
- Submit excessively long values.
- Submit invalid dates.
- Submit mismatched relationships.
- Double-click submit.
- Refresh during submission where safe.
- Simulate network failure.
- Verify validation messages.
- Verify saved database values.

## 13.5 Visual quality checks

Capture screenshots of every important page.

Review:

- Spacing.
- Alignment.
- Text overflow.
- Broken components.
- Empty sections.
- Responsive behavior.
- Table layout.
- Modal behavior.
- Sidebar behavior.
- Map behavior.
- Loading states.

Test at:

- 360px
- 390px
- 768px
- 1024px
- 1366px
- 1440px
- 1920px

A page is not considered tested merely because it returned HTTP 200.

## 13.6 Browser runtime checks

Capture and investigate:

- JavaScript exceptions.
- React errors.
- Hydration errors.
- Next.js runtime errors.
- Failed API requests.
- Failed network requests.
- Infinite loading states.
- Broken image requests.
- Invalid redirects.
- Unexpected refreshes.

No unexplained runtime errors should remain in the tested workflows.

---

# 14. PHASE ELEVEN — PERFORMANCE AND LOAD TESTING

Test performance using realistic, controlled workloads.

Use k6 or another suitable load-testing tool.

Run load tests against isolated local/staging infrastructure.

Never generate uncontrolled traffic against production.

## 14.1 Test scenarios

Test:

- Public homepage.
- Outage listing.
- Location-specific outage API.
- Map data API.
- Login API.
- Dashboard APIs.
- Outage creation.
- Outage updates.
- Search APIs.
- Location selector APIs.

## 14.2 Gradual load

Use a controlled progression:

1. Single user.
2. 5 concurrent users.
3. 10 concurrent users.
4. 25 concurrent users.
5. 50 concurrent users.
6. Higher loads only when infrastructure and test authorization permit.

These are test targets, not guaranteed production capacity.

## 14.3 Metrics

Measure:

- Average response time.
- p50 latency.
- p95 latency.
- p99 latency.
- Error rate.
- Requests per second.
- Database query time.
- Database connection usage.
- Memory consumption.
- CPU consumption.

Identify slow endpoints.

Investigate N+1 queries.

Verify pagination.

Ensure location-specific endpoints do not retrieve entire outage tables.

## 14.4 Performance acceptance

Set realistic service objectives based on the actual infrastructure.

Do not invent successful performance figures.

Document the test environment and actual measured results.

---

# 15. PHASE TWELVE — RELIABILITY AND FAILURE TESTING

Production applications must handle failures gracefully.

Simulate controlled failures in the test environment.

Test:

- Database temporarily unavailable.
- API timeout.
- Network interruption.
- Invalid database response.
- Missing environment variable.
- Expired session.
- Third-party map tile failure.
- Notification service failure.
- Empty API response.
- Unexpected API response.
- Large response.
- Duplicate request.
- Partial workflow failure.

Verify:

- The application does not expose stack traces.
- The user receives a useful error.
- Data is not corrupted.
- Failed transactions roll back correctly.
- Retry behavior is safe.
- Duplicate requests do not create duplicate records.
- Recovery works after the dependency returns.

Do not retry unsafe write operations without idempotency protection.

---

# 16. PHASE THIRTEEN — STATIC SECURITY AND DEPENDENCY AUDIT

Run appropriate automated security tools.

## Static analysis

Use a suitable tool such as Semgrep or an equivalent scanner.

Inspect:

- Authentication logic.
- Authorization logic.
- API handlers.
- Prisma queries.
- Raw SQL.
- Environment variable handling.
- File uploads.
- URL fetching.
- Input validation.
- Output rendering.
- Cookie configuration.
- Cryptographic operations.

## Dependency audit

Inspect:

- Direct dependencies.
- Transitive dependencies.
- Known vulnerable packages.
- Unsupported package versions.
- Next.js security advisories.
- React compatibility.
- Lockfile consistency.

Do not blindly install every update.

Apply security patches carefully and retest.

## Secret scanning

Inspect the repository for:

- Hardcoded passwords.
- API keys.
- Private keys.
- Database credentials.
- Session secrets.
- Production environment files.
- Accidentally committed secrets.

Do not print secrets in test reports.

If a real secret is discovered, treat it as potentially compromised and recommend rotation.

---

# 17. PHASE FOURTEEN — ERROR HANDLING AND LOGGING

Inspect all application error paths.

Implement or verify:

- Consistent API error responses.
- Appropriate HTTP status codes.
- Request correlation IDs.
- Structured server-side logging.
- Safe production error messages.
- Error boundaries.
- Route-level error handling.
- Database error handling.
- Validation error handling.
- Authentication error handling.
- Authorization error handling.

Never expose internal stack traces to public clients.

Do not log:

- Passwords.
- Raw session tokens.
- Sensitive cookies.
- API secrets.
- Unnecessary precise GPS coordinates.
- Private employee data.

Ensure security logs contain enough information for investigation without storing unnecessary sensitive information.

---

# 18. PHASE FIFTEEN — AUTOMATED REGRESSION TEST SUITE

Every bug discovered must become a regression test.

For each fixed issue:

1. Reproduce it.
2. Identify the root cause.
3. Fix the implementation.
4. Add an automated test.
5. Rerun the test.
6. Run related tests.
7. Run the full regression suite.

Do not fix bugs by:

- Disabling tests.
- Hiding errors.
- Removing validation.
- Removing authorization checks.
- Weakening security.
- Returning fake success responses.
- Silently ignoring failed database operations.

Create reusable test suites for:

- Authentication.
- Authorization.
- Users.
- Departments.
- Geography.
- Feeders.
- Outages.
- Affected areas.
- Notifications.
- Location preferences.
- Audit logs.
- Public APIs.
- Admin APIs.

---

# 19. PHASE SIXTEEN — CI/CD QUALITY GATES

Integrate the checks into the existing CI system where practical.

Before a change can be considered ready for deployment, require:

1. Dependency installation.
2. Static checks.
3. Prisma validation.
4. Unit tests.
5. Integration tests.
6. API tests.
7. Security checks.
8. Browser tests.
9. Production build.
10. Migration verification.

Use environment-specific secrets.

Never run destructive test database operations against production.

Ensure failed critical security tests prevent deployment.

Do not mark the deployment pipeline as successful when required tests were skipped.

Document any intentionally skipped tests and why.

---

# 20. PHASE SEVENTEEN — SECURITY FINDINGS AND RISK CLASSIFICATION

Create:

`docs/security/SECURITY_AUDIT_REPORT.md`

Classify each finding:

### Critical
A vulnerability allowing serious system compromise, privilege escalation, sensitive data exposure, or unauthorized administrative access.

### High
A vulnerability that can significantly compromise user data, access boundaries, or important functionality.

### Medium
A meaningful security or reliability issue with limited scope or additional exploitation requirements.

### Low
A minor security weakness or hardening opportunity.

### Informational
A recommendation or observation without a confirmed vulnerability.

For each finding include:

- Finding ID.
- Title.
- Severity.
- Affected endpoint or page.
- Affected role.
- Reproduction steps.
- Expected behavior.
- Actual behavior.
- Evidence.
- Root cause.
- Fix applied.
- Regression test.
- Retest result.

Do not classify a vulnerability as fixed until the exact reproduction test passes after the fix.

---

# 21. PHASE EIGHTEEN — FINAL TEST REPORT

Create these documents:

`docs/testing/API_INVENTORY.md`

`docs/testing/API_TEST_MATRIX.md`

`docs/testing/UI_TEST_REPORT.md`

`docs/testing/REGRESSION_TEST_REPORT.md`

`docs/testing/PERFORMANCE_TEST_REPORT.md`

`docs/security/SECURITY_AUDIT_REPORT.md`

`docs/testing/PRODUCTION_READINESS_REPORT.md`

The final report must include actual numbers.

For example:

| Metric | Result |
|---|---|
| Discovered API endpoints | Actual count |
| Tested API endpoints | Actual count |
| API test cases executed | Actual count |
| API test cases passed | Actual count |
| API test cases failed | Actual count |
| Public pages tested | Actual count |
| Protected pages tested | Actual count |
| Browser workflows tested | Actual count |
| Security findings | Actual count |
| Critical unresolved findings | Actual count |
| High unresolved findings | Actual count |
| Automated tests passed | Actual count |
| Production build | Actual result |

Do not fill these values with estimates.

If an endpoint or page could not be tested, list it explicitly.

If an external service, credential, or environment limitation prevented a test, document that blocker.

---

# 22. PRODUCTION RELEASE GATES

Do not declare PowerGrid production-ready just because the application starts.

Use the following release gates.

## Gate 1 — Functional correctness

- All critical workflows work.
- No known critical runtime errors.
- No broken primary user journeys.
- No unresolved critical API failures.

## Gate 2 — API quality

- All discovered endpoints inventoried.
- All critical endpoints tested.
- Authentication and authorization verified.
- Input validation verified.
- Database mutations verified.

## Gate 3 — Security

- No unresolved critical vulnerabilities.
- No unresolved high-risk access-control vulnerabilities.
- Session security verified.
- Sensitive data exposure reviewed.
- Security regression tests passing.

## Gate 4 — Database integrity

- Migrations verified.
- Relationships validated.
- Audit fields verified.
- Soft-delete behavior verified.
- Transaction behavior tested.
- Backup and recovery process documented.

## Gate 5 — Browser quality

- All critical pages tested.
- Important workflows tested through live UI.
- No unexplained JavaScript errors.
- No critical responsive-layout defects.
- No broken primary actions.

## Gate 6 — Reliability and performance

- Critical APIs tested under controlled load.
- Failure handling verified.
- Database bottlenecks reviewed.
- No known severe reliability issue.

## Gate 7 — Deployment readiness

- Production build succeeds.
- Environment variables documented.
- Secrets protected.
- Monitoring and logging configured.
- Rollback procedure documented.
- Database backup and recovery plan documented.

If any critical gate fails, report:

**NOT PRODUCTION READY**

Do not hide the result.

---

# 23. EXECUTION RULES — DO THE WORK, DON'T JUST WRITE A PLAN

You are authorized to:

- Inspect the entire codebase.
- Run the local application.
- Discover APIs.
- Create test files.
- Install necessary testing dependencies.
- Create test users.
- Create isolated test records.
- Execute API requests.
- Execute browser automation.
- Perform controlled security tests.
- Inspect database changes.
- Fix bugs.
- Fix security vulnerabilities.
- Refactor unsafe code.
- Add regression tests.
- Rerun failed tests.
- Generate reports.

Do not stop after producing a checklist.

Actually execute the tests.

Do not ask me for approval for ordinary development operations.

However:

- Never attack systems without authorization.
- Never execute destructive tests against production.
- Never expose credentials.
- Never wipe real data.
- Never fake test results.
- Never skip failed tests silently.
- Never weaken security to make tests pass.
- Never claim full security or zero vulnerabilities.
- Never mark an untested endpoint as verified.

If a necessary test cannot be executed, clearly explain why.

---

# 24. MANDATORY EXECUTION SEQUENCE

Follow this order:

1. Inspect the complete codebase.
2. Identify and verify the test environment.
3. Discover all APIs and pages.
4. Build the endpoint and page inventories.
5. Create an isolated test database and test accounts.
6. Build reusable test utilities.
7. Test every API endpoint and method.
8. Test complete business workflows.
9. Test authentication.
10. Test authorization and IDOR.
11. Test OWASP vulnerabilities.
12. Test location and outage security.
13. Test database integrity and transactions.
14. Run Playwright live UI tests.
15. Test responsive behavior.
16. Run controlled performance tests.
17. Run failure and recovery tests.
18. Run static analysis and dependency audits.
19. Fix confirmed bugs and vulnerabilities.
20. Add regression tests for every fix.
21. Rerun the entire relevant test suite.
22. Run production build.
23. Generate the final reports.
24. Make a truthful production-readiness decision.

**IMPORTANT: After fixing any critical or high-severity issue, rerun the exact attack/test that originally exposed it. A code change alone does not prove that a vulnerability is fixed.**

---

# 25. FINAL NON-NEGOTIABLE EXPECTATION

I do not want a superficial testing report.

I want evidence that the application was genuinely tested.

For every API:

- Discover it.
- Call it.
- Test valid requests.
- Test invalid requests.
- Test missing authentication.
- Test wrong permissions.
- Test unauthorized resource access.
- Test edge cases.
- Inspect database changes.
- Verify the actual response.

For every important page:

- Open it in a real browser.
- Interact with it.
- Test its forms.
- Test its navigation.
- Test its API calls.
- Test errors.
- Test mobile layout.
- Check browser console and network failures.

For every vulnerability:

- Reproduce it.
- Document it.
- Fix it.
- Add a regression test.
- Retest it.

**The goal is not to make the testing report look impressive. The goal is to discover what can actually break, what can actually be exploited, and what must be fixed before real users depend on PowerGrid.**