# POWERGRID — COMPLETE UI REDESIGN, DATABASE RESET, BANASKANTHA DEMO DATA, MAP INTEGRATION, BUG FIXES & SECURITY AUDIT

## 1. YOUR ROLE AND PRIMARY OBJECTIVE

You are acting as a senior full-stack engineer, UI/UX designer, system architect, database engineer, security engineer, and QA automation engineer.

You are working on my **existing PowerGrid application**.

The application has already been developed, but the current result has problems:

1. The UI looks generic, rushed, and AI/vibe-coded.
2. Spacing, padding, margins, typography, and component sizes are inconsistent.
3. Some Super Admin layout sections have excessive padding, while other sections have appropriate spacing.
4. Different pages look like they were designed independently.
5. Some pages have runtime errors.
6. The database currently contains unsuitable or poor-quality demo data.
7. The geographical experience needs a proper interactive map and a useful location list.
8. Authentication and authorization need a serious security review.
9. Every page, API, and important user flow needs to be tested.

Your mission is to **audit, improve, repair, populate, secure, and test the existing application**.

Do not blindly generate a second application. Do not replace working functionality unnecessarily. Inspect the existing codebase first, understand its architecture, identify the problems, and then make controlled improvements.

### Existing technology requirements

Preserve the existing project architecture unless a genuine technical problem requires a change.

Expected stack:

- Next.js App Router
- React
- JavaScript / JSX only
- Tailwind CSS
- Prisma ORM
- PostgreSQL
- REST API endpoints using Next.js Route Handlers
- Existing role-based authorization architecture

Do not introduce TypeScript, a separate Express backend, unnecessary microservices, or a completely different framework.

---

# 2. FIRST: COMPLETE PROJECT AUDIT

Before changing anything, inspect the entire existing project.

Inspect:

- package.json and lockfile
- Next.js version
- React version
- dependencies
- Prisma schema
- database migrations
- seed scripts
- environment configuration
- application routes
- API routes
- authentication implementation
- authorization middleware
- layouts
- shared components
- Tailwind configuration
- global CSS
- public pages
- employee panel
- department admin panel
- Super Admin panel
- map implementation, if present
- existing tests
- error handling
- database query patterns

Create a list of:

- Existing working functionality
- Broken functionality
- UI inconsistencies
- Duplicate components
- Unnecessary components
- Security vulnerabilities
- Database inconsistencies
- Missing API validation
- Missing tests
- Incorrect relationships
- Performance problems

Do not assume the existing code is correct just because it compiles.

Before editing, establish the actual database connection target and whether it is a local development database or a shared/production database.

---

# 3. COMPLETE UI/UX REDESIGN — NO GENERIC VIBE-CODED DESIGN

This is one of the highest-priority requirements.

I do not want a generic AI-generated dashboard with random cards, excessive whitespace, inconsistent padding, unnecessary gradients, and decorative elements.

I want a professional, consistent, production-quality electricity management platform.

## 3.1 Design direction

Use a design direction that feels:

- Professional
- Modern
- Clean
- Reliable
- Government/service-platform appropriate
- Information-dense without being crowded
- Consistent across all user roles
- Accessible and easy to understand

Avoid:

- Excessive rounded cards
- Random gradients
- Too many shadows
- Unnecessary glassmorphism
- Oversized headings
- Huge empty sections
- Randomly changing card sizes
- Unnecessary decorative icons
- Different spacing rules on every page
- Repeated dashboard cards that show no useful information
- Overuse of animations

Do not make every element a separate card. Use proper page hierarchy, typography, dividers, tables, filters, and meaningful whitespace.

## 3.2 Establish a single design system

Before redesigning individual pages, create or standardize reusable design tokens.

Define consistent values for:

- Page background
- Sidebar background
- Main content background
- Primary color
- Secondary color
- Success
- Warning
- Danger
- Neutral text
- Muted text
- Border colors
- Typography scale
- Font weights
- Border radius
- Shadows
- Spacing scale
- Input heights
- Button heights
- Table row heights
- Card padding
- Modal spacing
- Sidebar width
- Header height
- Responsive breakpoints

Use a consistent spacing scale. Do not randomly apply `p-6`, `p-10`, `px-12`, and other values without a layout reason.

Create reusable components where appropriate:

- PageHeader
- PageContainer
- Breadcrumbs
- SectionHeader
- StatCard
- DataTable
- SearchInput
- FilterBar
- StatusBadge
- EmptyState
- LoadingState
- ErrorState
- ConfirmDialog
- FormField
- FormSection
- Pagination
- MapPanel
- LocationList
- NotificationItem

A component should be reused when its behavior and visual structure are genuinely shared.

Do not create unnecessary abstractions for every small element.

## 3.3 Fix the Super Admin layout first

The Super Admin layout currently has inconsistent spacing.

Audit the entire layout, including:

- Sidebar
- Header
- Main content wrapper
- Breadcrumbs
- Page titles
- Dashboard sections
- Content width
- Tables
- Forms
- Modals
- Responsive layout

Specific requirements:

1. Fix excessive padding in the main layout.
2. Ensure the sidebar and content area align correctly.
3. Use consistent horizontal page padding.
4. Use consistent vertical section spacing.
5. Ensure page content starts at the same alignment across pages.
6. Prevent nested containers from adding unnecessary padding.
7. Remove duplicated margins and padding.
8. Ensure tables and forms use available space properly.
9. Do not allow the content area to become unnecessarily narrow.
10. Make the layout responsive without breaking desktop.

Do not fix one page by introducing another inconsistent spacing rule.

## 3.4 Redesign all panels consistently

Apply the same design language to:

### Public website
- Home
- Outage listing
- Outage details
- Area details
- Village listing
- City/town listing
- Search and filters
- Map view
- About/help/contact pages, if they exist

### Super Admin
- Dashboard
- Departments
- Users
- Employees
- States
- Districts
- Cities/towns
- Villages
- Areas
- Feeders
- Outages
- Notifications
- Audit logs
- Deleted records/recovery
- Settings

### Department Admin
- Dashboard
- Employee management
- Location management
- Area assignments
- Outage management
- Outage history
- Notifications
- Reports

### Employee
- Dashboard
- Assigned locations
- Create outage
- Update outage
- Emergency outage reporting
- Outage history
- Notifications

Every page must have a consistent visual hierarchy and responsive behavior.

## 3.5 Forms and tables

Forms must be practical and professional.

- Group related fields.
- Use clear labels.
- Show validation errors beside the relevant fields.
- Use proper input types.
- Show required fields.
- Avoid unnecessarily long forms.
- Provide loading and submission states.
- Prevent accidental duplicate submissions.
- Display meaningful success and error messages.

Tables must have:

- Clear column headers
- Consistent row height
- Useful alignment
- Search and filters where appropriate
- Pagination for large datasets
- Loading states
- Empty states
- Error states
- Responsive handling
- Actions based on the current user's permissions

Do not show meaningless placeholder buttons.

## 3.6 Responsive design

Test at:

- 360px mobile
- 390px mobile
- 768px tablet
- 1024px laptop
- 1366px desktop
- 1440px desktop
- 1920px desktop

Check horizontal overflow, sidebar behavior, map sizing, tables, forms, and modals.

## 3.7 UI acceptance criteria

The UI redesign is not complete until:

- All panels follow one design system.
- Padding and margins are consistent.
- No page has accidental excessive whitespace.
- No page has broken alignment.
- No text is clipped.
- No horizontal overflow exists at supported screen sizes.
- No meaningless placeholder UI remains.
- Loading, empty, error, and success states are implemented.
- All primary actions work.

---

# 4. FIX THE EXISTING PRISMA RUNTIME ERROR

An existing runtime error occurs on:

`src/app/(public)/areas/[id]/page.jsx`

The error is:

`Invalid prisma.area.findFirst() invocation: Unknown argument where`

The problematic query has this structure:

```javascript
const area = await prisma.area.findFirst({
  where: {
    id,
    is_deleted: false,
  },
  include: {
    city: {
      include: {
        district: {
          include: {
            state: true,
          },
        },
      },
    },
    village: {
      include: {
        district: {
          include: {
            state: true,
          },
        },
      },
    },
    feederAreas: {
      where: {
        is_deleted: false,
      },
      include: {
        feeder: {
          where: {
            is_deleted: false,
          },
        },
      },
    },
  },
});
```

The problem is that Prisma does not accept `where` in an ordinary `include` for a to-one relation such as `feeder`.

### Required fix

1. Inspect the actual Prisma schema.
2. Determine whether `feeder` is a one-to-one, optional one-to-one, or many-to-one relation.
3. Move related-record filtering into the appropriate relation filter.
4. Keep the nested `include` valid for the actual Prisma relation type.
5. Filter soft-deleted feeder records correctly.
6. Ensure the page does not display deleted related records.
7. Check similar nested relation queries throughout the project.

For example, if the schema supports a to-one relation filter, the query may need a structure similar to:

```javascript
feederAreas: {
  where: {
    is_deleted: false,
    feeder: {
      is: {
        is_deleted: false,
      },
    },
  },
  include: {
    feeder: true,
  },
},
```

This is an example, not a command to paste blindly. Adapt it to the real Prisma schema.

Then:

- Run Prisma validation.
- Run the appropriate Prisma generation command.
- Run the application.
- Open the affected area detail page.
- Test valid IDs.
- Test nonexistent IDs.
- Test malformed IDs.
- Test soft-deleted areas.
- Test areas with deleted feeders.
- Test areas without feeders.

Return a proper 404 for a missing or inaccessible area instead of crashing.

Search the entire codebase for similar invalid Prisma relation filters.

---

# 5. NEXT.JS VERSION AND DEPENDENCY SECURITY

The application currently displays:

`Next.js (14.2.15) is outdated`

Do not dismiss this warning.

1. Check the official Next.js security advisories.
2. Inspect the current React and Node.js versions.
3. Identify the newest suitable stable and security-patched version compatible with the existing application.
4. Review breaking changes before upgrading.
5. Upgrade Next.js and related packages together where necessary.
6. Update the lockfile.
7. Run build, lint, tests, and application smoke tests.
8. Fix any compatibility issues.

Do not blindly upgrade every dependency to its newest version.

Do not downgrade security or break working application features to remove the warning.

Record the versions selected and why.

---

# 6. DATABASE RESET AND REALISTIC BANASKANTHA SEED DATA

The current database contains unsuitable data. I want a clean, realistic development dataset for PowerGrid.

## 6.1 Mandatory database safety gate

First inspect the actual database URL and determine the environment.

- If it is a clearly identified local development database and the reset is authorized, take a backup, then perform a controlled development reset.
- If it is a production database, shared database, or the target cannot be confidently identified, STOP before destructive operations.
- Never reset an unknown database.
- Never use `prisma migrate reset` against a valuable or production database.
- Never silently delete real user records.

Before resetting a development database:

1. Create a database backup.
2. Record the database target without exposing credentials.
3. Confirm that the backup exists and can be read.
4. Document the planned reset.
5. Reset only the approved development database.
6. Apply migrations in the correct order.
7. Run the seed script.
8. Verify the resulting data.

This is a one-time development setup operation. It does not remove the existing application rule that normal user-facing delete actions must use soft deletion.

## 6.2 Administrative geography must be correct

Use current official administrative boundaries.

As of the current administrative arrangement, Vav-Tharad is a separate district from Banaskantha.

Do not mix Vav-Tharad villages into Banaskantha merely because they historically belonged to the old Banaskantha district.

Use official government sources for the administrative hierarchy and village names.

Start with:

- Gujarat Revenue Department notifications
- Banaskantha district official website
- Vav-Tharad district official website, only when validating the district split
- Official village and panchayat lists
- Official government geographical records

Useful official starting points:

- https://banaskantha.nic.in/
- https://banaskantha.nic.in/village-panchayats/
- https://revenuedepartment.gujarat.gov.in/downloads/Noti_200_24092025_L1.pdf
- https://vavtharad.nic.in/

Do not invent administrative areas or claim that fictional records are real government data.

## 6.3 Geography hierarchy

Implement and populate the correct hierarchy:

```text
India
  Gujarat
    Banaskantha
      Taluka
        City / Town / Village
          Area / Locality
            Feeder
```

Respect the actual relationships in the existing schema. If the application uses a different but valid hierarchy, preserve it and map the geographical records correctly.

The selected Banaskantha district dataset should reflect its current 10 talukas:

- Palanpur
- Vadgam
- Danta
- Hadad
- Amirgadh
- Deesa
- Kankrej
- Ogad
- Dhanera
- Dantiwada

Do not add Vav, Tharad, Suigam, Bhabhar, Deodar, Lakhani, Rah, or Dharnidhar as Banaskantha talukas under the current arrangement. Those belong to Vav-Tharad.

Verify the official names and spellings before inserting records.

## 6.4 Seed a useful representative dataset

I do not need all 868 villages immediately.

I need a realistic, useful dataset that demonstrates the complete system.

Seed:

- 1 state: Gujarat
- 1 district: Banaskantha
- The 10 correct talukas
- A reasonable selection of real cities/towns
- Multiple real villages from multiple talukas
- Multiple local areas/localities under appropriate towns or villages
- Multiple feeders
- Correct geographical relationships
- Valid coordinates for locations that can be verified

Target approximately 30–50 real villages/towns across the selected talukas if authoritative names can be verified.

Do not generate random village names to reach a target count.

If fewer records can be verified, use fewer records and document the limitation.

Include Gujarati names alongside English names where reliable source data supports them.

Store searchable normalized names and use appropriate database constraints to avoid duplicates.

## 6.5 Location coordinates

Every map-visible location must have trustworthy latitude and longitude.

Use verified coordinates from suitable geographical sources or a reliable geocoding process.

Rules:

- Do not generate random coordinates.
- Do not put every village at the district headquarters.
- Do not use approximate coordinates while presenting them as exact.
- Do not place villages outside their actual district.
- Keep source and verification information where practical.
- Do not expose a fake location as a real one.

If a location has no verified coordinates, allow it to appear in the list but mark it as not yet mapped.

## 6.6 Seed data must be idempotent

The seed script must:

- Be safe to run more than once.
- Use stable identifiers or unique keys.
- Use upsert where appropriate.
- Avoid duplicate records.
- Never clear tables automatically.
- Never overwrite real data unexpectedly.
- Respect the mandatory audit fields.
- Populate createdBy and updatedBy correctly when appropriate.
- Use valid UUIDs.
- Preserve all existing schema constraints.

Document how to run the seed script.

---

# 7. REALISTIC ELECTRICITY OUTAGE DEMO DATA

I want the application to demonstrate how the electricity department would actually use PowerGrid.

Create realistic demo outages for selected Banaskantha locations.

Important: These are simulated demo records. Never present them as genuine live government electricity outage announcements.

## 7.1 Create different outage scenarios

Create sample records for:

### Planned maintenance
Example:

- Location: Palanpur
- Affected areas: selected localities
- Reason: scheduled transformer maintenance
- Scheduled start and end
- Estimated restoration time
- Public notice

### Emergency outage
Example:

- Location: Deesa
- Affected villages or localities
- Reason: simulated equipment failure
- Outage start time
- Estimated restoration time
- Emergency status

### Feeder-related outage
Example:

- One feeder
- Multiple affected villages
- Multiple affected areas
- One outage affecting all selected locations

### Partial restoration
Example:

- One affected village restored
- Another village still affected
- Updated restoration estimates

### Completed outage
Example:

- Outage completed
- Restoration update published
- Final completion time recorded

## 7.2 Outage data quality

Each demo outage should have:

- Clear title
- Unique reference number
- Outage type
- Reason
- Severity
- Status
- Start date/time
- Expected restoration date/time
- Actual restoration time where applicable
- Affected locations
- Affected feeders where appropriate
- Public description
- Internal notes where appropriate
- Update history
- Responsible department/employee
- Correct timestamps
- Audit fields

Do not create contradictory times or impossible status transitions.

All dates should be handled consistently using the intended application timezone, with correct database storage and display conversion.

## 7.3 Realistic outage distribution

Create enough records to make the UI useful.

For example:

- Planned outages in different locations
- Active emergency outages
- Recently restored outages
- Scheduled future outages
- Multi-village outages
- One outage affecting multiple localities

Do not create 50 identical outages just to fill the dashboard.

Add a visible DEMO label or clear demo-data indicator wherever necessary.

---

# 8. PROPER INTERACTIVE MAP AND LOCATION LIST

This is a major feature, not a decorative map.

I want a proper map-based geographical experience with a corresponding list of cities, towns, villages, and affected areas.

## 8.1 Map requirements

Use a suitable interactive map solution, such as Leaflet with OpenStreetMap, unless the existing project already has a suitable map implementation.

Avoid paid map APIs that require billing unless there is a strong reason and the project explicitly supports them.

The map should:

- Display the Banaskantha district context.
- Show mapped towns and villages.
- Display outage locations.
- Show affected locations using appropriate visual markers.
- Support zooming.
- Support panning.
- Show marker details on click.
- Use marker clustering when necessary.
- Show different marker styles for active, planned, restored, and emergency outages.
- Have a loading state.
- Have an error state.
- Handle missing coordinates.
- Work on mobile and desktop.

Use the actual stored coordinates.

Do not use a static screenshot as a replacement for an interactive map.

If using a client-only map library, implement it correctly with Next.js client components and dynamic imports where required. Avoid server-side rendering errors.

## 8.2 Map and list must work together

Build a connected map and list experience.

The list should show:

- Location name
- Taluka
- District
- Location type
- Active outage count
- Planned outage count
- Current status

Interactions:

1. Selecting a location in the list highlights its map marker.
2. Selecting a map marker highlights its list item.
3. Clicking a location opens a detail view or navigates to its detail page.
4. Selecting a status filter updates both map and list.
5. Searching by village, town, area, or taluka updates both views.
6. The selected location should remain clear when filters are applied.

Provide useful filters:

- All locations
- Cities/towns
- Villages
- Areas
- Active outages
- Planned outages
- Restored outages
- Emergency outages

## 8.3 Map information panels

When a user selects a location, show:

- Location name
- Taluka
- District
- Current outage status
- Number of affected areas
- Active outage details
- Estimated restoration time, when available
- Link to full location details

Do not show a restoration estimate when one does not exist.

## 8.4 Public map experience

A resident should be able to:

- Open the public map without login.
- Search their village or town.
- See outages affecting their location.
- See planned maintenance.
- Open outage details.
- Understand whether electricity is affected, restored, or scheduled for interruption.

Do not expose internal employee notes, phone numbers, private user data, or administrative information on the public map.

---

# 9. AUTHENTICATION — SERVER-SIDE SECURITY, NOT BROWSER-TRUSTED ACCESS

Security must be implemented at the server level.

The browser is untrusted.

Never assume that a user is authenticated because localStorage, sessionStorage, cookies, or frontend state contains a value.

## 9.1 Login requirements

Implement or audit:

- Secure login
- Secure logout
- Password hashing
- Session creation
- Session validation
- Session expiration
- Session revocation
- Account status checks
- Role checks
- Permission checks
- Rate limiting
- Failed login handling

Use a strong password hashing algorithm such as Argon2id or an appropriately configured bcrypt implementation.

Never store plain-text passwords.

Never store passwords in localStorage or sessionStorage.

Never return password hashes or session secrets through APIs.

## 9.2 Session architecture

Prefer a server-validated session architecture.

A session token should be:

- Cryptographically random
- Unpredictable
- Sufficiently long
- Stored in a Secure, HttpOnly, SameSite cookie
- Validated server-side
- Associated with a session record in the database
- Revocable
- Expiring
- Rotated when appropriate

Store only a hash of the session token in the database where practical.

The server must verify:

1. The session exists.
2. The session is not expired.
3. The session is not revoked.
4. The associated user exists.
5. The user is active.
6. The user's role and permissions are valid.
7. The request is authorized for the requested resource.

Do not rely on a user ID, role, or permissions supplied by the frontend.

## 9.3 Browser storage and cookie tampering tests

Perform the following tests:

### Test A: No authentication

- Open a protected route directly.
- Remove all authentication cookies.
- Refresh the page.
- Call protected APIs directly.

Expected: access denied or redirected to login.

### Test B: Fake localStorage values

Manually insert values such as:

```javascript
localStorage.setItem("isAuthenticated", "true");
localStorage.setItem("role", "SUPER_ADMIN");
localStorage.setItem("userId", "some-user-id");
```

Expected: no access is granted.

### Test C: Fake sessionStorage values

Insert fake authentication and role values.

Expected: no access is granted.

### Test D: Modified cookie

Modify the session cookie to a random value or another user's guessed identifier.

Expected: the server rejects the request.

### Test E: Expired session

Use an expired session.

Expected: access denied.

### Test F: Revoked session

Revoke a session in the database.

Expected: the next protected request is rejected.

### Test G: Modified role

Change the role stored in browser state or attempt to modify a request payload.

Expected: server-side authorization remains unchanged.

### Test H: User ID substitution

Change the requested user ID in a URL or request body to another user's ID.

Expected: no unauthorized access.

Never claim that browser storage is impossible to modify. The security requirement is that modifying it must not grant access.

## 9.4 Logout behavior

On logout:

- Revoke the server-side session.
- Clear the authentication cookie.
- Invalidate relevant server-side authentication state.
- Ensure the old token cannot be reused.
- Prevent access through the browser back button to protected data where practical.
- Verify that protected API calls fail after logout.

Do not implement logout as merely deleting a localStorage value.

## 9.5 Password and account security

Implement:

- Password policy
- Secure password reset flow
- Password change flow
- Rate limiting
- Login attempt monitoring
- Account disable/enable
- Session revocation after password change where appropriate
- Generic login failure messages that do not expose account existence
- Secure handling of reset tokens

Do not create a public registration route for privileged roles.

---

# 10. ROLE-BASED ACCESS CONTROL

The existing role structure must remain enforced on the backend.

Expected roles:

- SUPER_ADMIN
- DEPARTMENT_ADMIN
- EMPLOYEE

Residents can use the public website without an account.

## 10.1 Super Admin

Can manage authorized system-wide resources.

## 10.2 Department Admin

Can manage only their authorized department and geographical scope.

## 10.3 Employee

Can access only their assigned locations and permitted operations.

## 10.4 Mandatory authorization rules

Every protected API must verify authorization independently.

Do not rely on hiding buttons or menu links.

Test:

- Employee attempting Super Admin APIs.
- Department Admin attempting another department's resources.
- Employee opening another employee's records.
- Employee creating outages outside assigned areas.
- Unauthenticated user accessing protected APIs.
- User attempting to update their own role through an API.
- User attempting to assign themselves additional permissions.
- User changing a resource ID in the URL.

All unauthorized attempts must fail safely.

Use proper HTTP status codes and generic error messages.

---

# 11. API SECURITY AND VALIDATION

Audit every API endpoint.

For every endpoint, check:

- Authentication
- Authorization
- Input validation
- Output filtering
- Database access
- Soft-delete handling
- Error handling
- Rate limiting where appropriate
- Audit attribution

Use schema validation, such as Zod, if compatible with the existing project.

Validate:

- UUID formats
- Required fields
- String lengths
- Enum values
- Date/time values
- Numeric ranges
- Pagination
- Filter parameters
- Related record ownership
- Geographical assignments

Prevent:

- SQL injection
- Unsafe raw queries
- Mass assignment
- Insecure direct object references
- Broken access control
- Stored XSS
- Reflected XSS
- CSRF
- Open redirects
- Sensitive data exposure
- Excessive API data retrieval

Use safe Prisma queries.

Never accept `createdBy`, `updatedBy`, `deletedBy`, privileged roles, or permission assignments directly from untrusted API payloads.

The server must derive actor identity from the authenticated session.

Use CSRF protections appropriate to the chosen cookie-based authentication architecture.

Use secure response headers and an appropriate Content Security Policy.

Do not expose internal stack traces or database errors in production responses.

---

# 12. PRESERVE THE EXISTING ZERO PHYSICAL DELETION POLICY

The existing master project specification requires seven audit fields on every model:

```prisma
createdAt  DateTime  @default(now()) @map("created_at")
createdBy  String?   @db.Uuid @map("created_by")
updatedAt  DateTime  @updatedAt @map("updated_at")
updatedBy  String?   @db.Uuid @map("updated_by")
is_deleted Boolean  @default(false) @map("is_deleted")
deletedAt  DateTime? @map("deleted_at")
deletedBy  String?   @db.Uuid @map("deleted_by")
```

Every model must also use a UUID primary key:

```prisma
id String @id @default(uuid()) @db.Uuid
```

Adapt the types only when the existing database schema requires a documented, safe compatibility change.

Maintain:

- Soft deletion
- Restore functionality
- Correct actor attribution
- Deleted-record filtering
- Append-only AuditLog
- Historical relationship preservation
- Safe migrations
- No destructive cascade deletion

Normal application operations must never physically delete records.

Sessions should be revoked or expired, not physically removed.

Junction records should be soft-deleted.

AuditLog must remain immutable during normal operations.

The one-time approved development database reset in section 6 is a separate setup operation, not a change to the normal application deletion policy.

---

# 13. AUDIT LOGGING AND SECURITY EVENTS

Record important administrative and security actions.

Examples:

- Login success
- Login failure
- Logout
- Session revocation
- Password change
- User creation
- User update
- Role change
- Permission change
- Employee assignment
- Outage creation
- Outage update
- Outage restoration
- Location changes
- Soft deletion
- Record restoration
- Unauthorized access attempts

Each event should include relevant information:

- Actor
- Action
- Resource type
- Resource ID
- Timestamp
- Request correlation ID
- Relevant metadata
- Outcome

Do not store passwords, raw session tokens, or sensitive secrets in audit logs.

Ensure audit logs cannot be modified by ordinary users or deleted through application APIs.

---

# 14. PUBLIC OUTAGE EXPERIENCE

Make the public side useful, not merely attractive.

Residents should quickly understand:

- Is there an outage in my area?
- Is it planned or unexpected?
- Which locations are affected?
- When did it start?
- When is electricity expected to return?
- Has the outage been updated?
- Has electricity been restored?

Create clear status indicators:

- Scheduled
- Active
- Partially Restored
- Restored
- Cancelled

Do not confuse an estimated restoration time with a guaranteed restoration time.

Clearly label estimates.

Show outage update history in chronological order.

Allow users to navigate between map, location list, and outage details.

---

# 15. EMPLOYEE OUTAGE WORKFLOW

Verify the entire employee workflow.

An authorized employee should be able to:

1. Sign in.
2. View assigned locations.
3. Create a planned outage.
4. Select one or multiple affected locations.
5. Select a feeder where applicable.
6. Enter the reason.
7. Set start and estimated restoration time.
8. Preview the public announcement.
9. Submit the outage.
10. Publish updates.
11. Record partial restoration.
12. Mark the outage as restored when authorized.

Validate all transitions.

An employee must not be able to operate outside their assignment scope.

Prevent duplicate or contradictory outage records where the business rules require it.

---

# 16. NOTIFICATIONS

Check the existing notification system.

Implement or repair notifications for:

- New planned outage
- New emergency outage
- Outage time change
- Partial restoration
- Full restoration
- Cancellation

Ensure that:

- Notifications are linked to the correct users and locations.
- Deleted subscriptions are not used.
- Duplicate notifications are avoided.
- Notification history is preserved.
- Public notifications do not expose internal data.
- Notification failures do not silently corrupt the outage transaction.

Use a transaction and a reliable outbox pattern where appropriate.

---

# 17. COMPLETE PAGE-BY-PAGE TESTING

Do not finish after testing only the dashboard.

Create a complete inventory of application pages and test each one.

For every page, test:

1. Initial page load.
2. Loading state.
3. Successful API response.
4. Empty state.
5. API failure.
6. Invalid route parameters.
7. Valid route parameters.
8. Form validation.
9. Create operations.
10. Update operations.
11. Search.
12. Filters.
13. Pagination.
14. Permission restrictions.
15. Mobile layout.
16. Browser console errors.
17. Network errors.
18. Soft-deleted record behavior.

Test every existing public route and every protected route.

## 17.1 API testing

Create a documented API test matrix.

For every API endpoint, test:

- Valid request
- Missing required data
- Invalid UUID
- Invalid enum
- Invalid date
- Unauthenticated request
- Unauthorized role
- Out-of-scope resource
- Deleted record
- Nonexistent record
- Unexpected input
- Duplicate submission where relevant
- Server/database failure handling

Verify the response status and response body.

Do not mark an endpoint as tested just because the route exists.

## 17.2 Browser automation

Use Playwright if it is already installed or can be added safely.

Run browser tests for:

- Public pages
- Login
- Logout
- Protected route access
- Super Admin workflows
- Department Admin workflows
- Employee workflows
- Map interactions
- Location search
- Outage creation
- Outage updates
- Restoration workflow

Capture screenshots of important pages at desktop and mobile sizes.

Check browser console errors and failed network requests.

If a test fails, investigate and fix the cause rather than hiding the failure.

---

# 18. SECURITY TESTING

Create a dedicated security test suite.

Test at least:

- Unauthenticated API access
- Invalid session
- Expired session
- Revoked session
- Cookie tampering
- LocalStorage tampering
- SessionStorage tampering
- Role tampering
- User ID substitution
- IDOR
- CSRF
- XSS
- SQL injection attempts
- Mass assignment
- Privilege escalation
- Cross-department access
- Cross-location access
- Rate limiting
- Password reset abuse
- Unauthorized user creation
- Unauthorized role modification
- Deleted-record exposure
- Sensitive data leakage

Use safe, controlled tests against the local development application only.

Do not run destructive security tests against production infrastructure.

Do not claim that security is complete merely because authentication works.

Document every test, its result, and any remaining limitation.

---

# 19. PERFORMANCE AND CODE QUALITY

Inspect:

- Excessive database queries
- N+1 queries
- Missing indexes
- Large API responses
- Unnecessary client components
- Unnecessary re-renders
- Duplicate API calls
- Unoptimized images
- Heavy map rendering
- Unnecessary dependencies
- Missing pagination
- Inefficient search

Use server components by default when appropriate.

Use client components only when interaction requires them.

Ensure database queries filter soft-deleted records correctly, including nested relations, counts, aggregates, and dashboard statistics.

Do not sacrifice security or data correctness for minor performance gains.

---

# 20. TEST AND BUILD GATES

Before completion, run the actual project commands supported by package.json.

At minimum:

- Prisma schema validation
- Prisma client generation
- Database migration verification
- Seed verification
- Lint
- Unit tests
- Integration tests
- API tests
- Browser tests
- Production build

Do not assume the command succeeded.

Inspect the output.

Fix errors and rerun failed checks.

Do not hide build failures, disable tests, or weaken lint rules merely to get a green result.

If a check cannot run because a service or credential is unavailable, document the exact blocker.

---

# 21. DOCUMENTATION AND FINAL DELIVERY

Update project documentation.

Include:

- Architecture overview
- Database setup
- Development database reset procedure
- Backup procedure
- Seed instructions
- Demo account instructions
- Environment variable documentation
- Authentication architecture
- Authorization rules
- API endpoint documentation
- Map implementation
- Geographical data sources
- Testing commands
- Security findings
- Known limitations

Never commit real secrets or production credentials.

For demo accounts:

- Create only local development demo accounts.
- Hash their passwords.
- Use strong generated passwords.
- Document their roles.
- Do not expose demo credentials in production.
- Do not create a public privileged registration route.

---

# 22. REQUIRED EXECUTION ORDER

Follow this order. Do not randomly jump between unrelated tasks.

### Phase 1 — Project audit
Understand the entire existing application and produce a list of problems.

### Phase 2 — Database safety and repair
Inspect the database, back it up, confirm the target, fix schema/query problems, and prepare the development reset.

### Phase 3 — Geographic seed data
Populate correct Banaskantha administrative records and verify their relationships.

### Phase 4 — Outage demo data
Create realistic, clearly labelled simulated outages and update histories.

### Phase 5 — Design system
Create consistent design tokens and shared layout rules.

### Phase 6 — Super Admin redesign
Fix the main layout first, then redesign its individual pages.

### Phase 7 — Other panels
Redesign Department Admin, Employee, and public pages consistently.

### Phase 8 — Interactive map
Connect verified geographical coordinates, map markers, location lists, filters, and detail views.

### Phase 9 — Prisma and runtime bug fixes
Fix all Prisma errors and inspect similar queries across the codebase.

### Phase 10 — Authentication and security
Implement and verify server-side session validation and authorization.

### Phase 11 — API and workflow testing
Test every endpoint and complete business workflow.

### Phase 12 — Browser and responsive testing
Test every page at desktop, tablet, and mobile sizes.

### Phase 13 — Build and final audit
Run all required checks and resolve remaining failures.

---

# 23. AUTONOMOUS EXECUTION RULES

Work autonomously.

Do not ask me to approve routine development decisions.

You are authorized to:

- Inspect files
- Modify existing files
- Create missing files
- Refactor components
- Install necessary dependencies
- Fix bugs
- Update Prisma schema
- Create safe migrations
- Create seed scripts
- Run tests
- Run local development commands
- Run builds
- Fix errors
- Improve UI
- Implement missing functionality

However:

- Never expose secrets.
- Never reset an unidentified database.
- Never wipe production or shared data.
- Never bypass security controls.
- Never fabricate real geographical information.
- Never invent successful test results.
- Never silently remove existing working features.
- Never disable security or validation to make a test pass.

If a genuinely destructive or irreversible action is necessary outside the explicitly authorized local development reset, stop and explain the risk.

Keep the project running after each major phase where possible.

Do not stop after generating a plan. Execute the work.

---

# 24. FINAL ACCEPTANCE CHECKLIST

The project is complete only when all applicable items below pass.

## UI
- [ ] Consistent design system
- [ ] Super Admin layout spacing fixed
- [ ] Department Admin redesigned
- [ ] Employee panel redesigned
- [ ] Public website redesigned
- [ ] Consistent tables and forms
- [ ] Responsive mobile layouts
- [ ] No obvious generic/vibe-coded visual patterns
- [ ] No broken UI components

## Database
- [ ] Correct development database reset completed
- [ ] Backup verified
- [ ] Banaskantha district data populated
- [ ] Correct 10 talukas
- [ ] Verified towns and villages
- [ ] Valid geographical relationships
- [ ] Verified map coordinates
- [ ] Seed script is idempotent
- [ ] Audit fields preserved
- [ ] Soft-delete policy preserved

## Outages
- [ ] Planned outage demo records
- [ ] Emergency outage demo records
- [ ] Multi-location outage records
- [ ] Partial restoration examples
- [ ] Completed outage examples
- [ ] Update history
- [ ] Demo labels visible

## Map
- [ ] Interactive map
- [ ] Correct location markers
- [ ] Location list
- [ ] Map/list synchronization
- [ ] Search and filters
- [ ] Location details
- [ ] Outage markers and statuses
- [ ] Mobile map layout
- [ ] Missing coordinates handled

## Security
- [ ] Secure password hashing
- [ ] Server-side session validation
- [ ] Secure cookie configuration
- [ ] Logout revokes sessions
- [ ] Expired sessions rejected
- [ ] Fake localStorage rejected
- [ ] Fake sessionStorage rejected
- [ ] Tampered cookies rejected
- [ ] Role tampering rejected
- [ ] IDOR checks pass
- [ ] Role-based access verified
- [ ] Department/location scope enforced
- [ ] API validation implemented
- [ ] Sensitive data not exposed
- [ ] Audit logging works

## Testing
- [ ] Every public page tested
- [ ] Every protected page tested
- [ ] Every API endpoint tested
- [ ] Main workflows tested
- [ ] Map interactions tested
- [ ] Desktop tested
- [ ] Mobile tested
- [ ] Console errors reviewed
- [ ] Network failures reviewed
- [ ] Prisma validation passes
- [ ] Tests pass
- [ ] Production build succeeds

---

# 25. FINAL REPORT — SHOW ACTUAL RESULTS

When all work is finished, provide a clear report containing:

1. What was wrong in the original application.
2. What UI changes were made.
3. Which pages were redesigned.
4. Which Prisma errors were fixed.
5. What Next.js/dependency versions were updated.
6. Whether the development database was reset and backed up.
7. Which Banaskantha locations were seeded.
8. Which outage scenarios were created.
9. How the interactive map works.
10. What authentication and security improvements were implemented.
11. How many pages were tested.
12. How many API endpoints were tested.
13. How many automated tests passed.
14. Which security tests passed or failed.
15. Whether the production build succeeds.
16. Any remaining known issues.

Provide real test results, not estimated results.

If something is incomplete, explicitly say so.

**FINAL INSTRUCTION: Do not give me a beautiful-looking but broken application. I want a consistent, professional UI, correct geographical data, working map, reliable database, secure authentication, functioning APIs, and a fully tested PowerGrid application. Correctness, consistency, security, and usability are more important than adding more features.**