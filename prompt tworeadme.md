# POWERGRID — ENTERPRISE-GRADE LOCATION-AWARE OUTAGE DISCOVERY, USER LOCATION PREFERENCES, PRIVACY, AND GEO-SPATIAL API ARCHITECTURE

## 1. YOUR ROLE

Act as a principal software architect, senior full-stack engineer, geospatial engineer, database architect, security engineer, and privacy engineer.

You are working on the existing PowerGrid application.

Your task is to implement a production-quality, location-aware outage discovery system.

Do not create a separate application. Integrate this functionality into the existing PowerGrid architecture.

Existing technology:

- Next.js App Router
- React
- JavaScript / JSX only
- Tailwind CSS
- Prisma ORM
- PostgreSQL
- REST API using Next.js Route Handlers
- Existing authentication and role-based access control
- Existing geographical hierarchy and outage management system

Preserve existing functionality and architecture unless a documented technical improvement is necessary.

The most important requirement:

**Never fetch all outage records just to display a small subset of outages relevant to one visitor. Location filtering must happen on the server and database level.**

---

# 2. CORE REQUIREMENT — LOCATION-AWARE OUTAGE DISCOVERY

Currently, the application must not retrieve every outage record across the entire district when a resident opens the website.

Instead, the system should understand the visitor's preferred location and retrieve only relevant information.

For example:

A resident belongs to Palanpur.

When they visit PowerGrid:

- Show outages affecting their selected locality.
- Show outages affecting their village or town.
- Show outages affecting nearby locations.
- Show relevant feeder-level outages.
- Show relevant planned maintenance.
- Show relevant emergency outages.
- Do not retrieve unrelated outage records from distant talukas.

If the user wants to explore another city or village, they can manually change the selected location.

The location-aware experience must work without requiring users to register or log in.

---

# 3. FIRST-VISIT LOCATION EXPERIENCE

When a visitor opens PowerGrid for the first time and does not have a saved location preference, show a professional location-selection interface.

Do not immediately request GPS permission without explaining why.

Use a clean modal or location onboarding panel.

Suggested heading:

**Find electricity updates for your area**

Description:

"Choose how you want PowerGrid to find outages and electricity updates relevant to your location."

Provide three choices.

## OPTION 1 — ALLOW LOCATION THIS TIME

Label:

"Use my current location this time"

Description:

"Find outages affecting your current location and nearby areas. Your precise location will only be used for this visit and will not be saved as your permanent location preference."

Behavior:

1. When the user selects this option, request browser geolocation permission.
2. Use the browser Geolocation API.
3. Request location using appropriate accuracy and timeout settings.
4. Do not request continuous tracking.
5. Send the minimum necessary coordinates to the backend over HTTPS.
6. Reverse-geocode or match the coordinates against stored PowerGrid geographical records.
7. Determine the most relevant village, town, area, feeder, or other supported geographical unit.
8. Determine nearby locations using geographical distance and actual geographical relationships.
9. Fetch relevant outage records only.
10. Display location-specific results.
11. Keep the location in client-side memory for the current visit.
12. Do not permanently save precise GPS coordinates or silently turn this into a persistent tracking permission.

Important:

- Browser permission must be requested through the browser's native geolocation permission mechanism.
- The application must not pretend that browser permission can be controlled or granted through a custom UI.
- If browser permission is denied, unavailable, timed out, or unsupported, provide manual location selection.
- Do not repeatedly request location permission after the user denies it.
- The user must be able to change location manually.

The permission must be used only for the purpose explained to the visitor.

## OPTION 2 — REMEMBER MY LOCATION ON THIS SITE

Label:

"Remember my location on this site"

Description:

"Save your preferred village or city so PowerGrid can automatically show relevant electricity updates when you visit again."

Behavior:

1. Ask whether the user wants to use their current GPS location or select a location manually.
2. If GPS is used, request browser permission normally.
3. Match the location to the correct PowerGrid geographical record.
4. Save the selected geographical preference using a secure anonymous visitor identifier.
5. On subsequent visits, recognize the anonymous visitor.
6. Automatically load the previously selected location.
7. Fetch relevant outages for that location and nearby locations.
8. Allow the visitor to change or remove their saved location preference.

Important privacy requirement:

This is an application-level preference, not permanent GPS tracking.

The browser's native location permission is controlled independently by the browser.

The application must not assume that selecting "Remember my location" grants permanent browser geolocation permission.

If the browser has not granted geolocation access on a future visit, use the saved geographical preference without requesting GPS again unnecessarily.

## OPTION 3 — DO NOT SHARE MY LOCATION

Label:

"Choose my location manually"

Description:

"Do not use my device location. Select your city, town, village, or area to see relevant outage information."

Behavior:

1. Do not request browser geolocation.
2. Show a manual location selector.
3. Let the user select:
   - State
   - District
   - Taluka
   - City/town or village
   - Area/locality, if applicable
4. Validate each selection against existing geographical records.
5. Save the selection in current browser session state.
6. Show outages affecting the selected location and nearby locations according to the user's selected preferences.
7. Allow changing the location at any time.

Do not force the user to share GPS location.

The public website must remain fully usable without location permission.

---

# 4. IMPORTANT: THREE OPTIONS MUST HAVE CLEARLY DIFFERENT BEHAVIOR

The implementation must distinguish these choices correctly.

| Choice | GPS access | Save location | Next visit |
|---|---|---|---|
| This time | Request browser permission | No persistent preference | Ask again when appropriate |
| Remember location | Request GPS if needed, or allow manual selection | Yes, selected geographical location | Load saved preference |
| Manual selection | Never request GPS | No persistent preference by default | Ask again when appropriate |

If the user chooses manual selection and explicitly chooses to remember that selection, provide an optional setting for saving the selected area.

Do not silently treat a manual selection as consent to persistent GPS tracking.

Browser permission and PowerGrid's application-level preference must be separate concepts.

---

# 5. LOCATION PREFERENCE ARCHITECTURE

Design a proper architecture for location preferences.

A visitor can be:

1. Anonymous visitor
2. Authenticated resident, if resident accounts are introduced in the future
3. Employee
4. Department Admin
5. Super Admin

This feature is primarily intended for anonymous public visitors.

## 5.1 Anonymous visitor identity

When a visitor selects the remember-location option, create a cryptographically random anonymous visitor identifier.

Use an appropriate secure cookie configuration:

- HttpOnly
- Secure in production
- SameSite=Lax or stricter where compatible
- Appropriate expiration
- Path restricted to the application
- No unnecessary cross-domain access

Do not use:

- A predictable incremental visitor ID
- A plain user ID
- GPS coordinates as an identifier
- A hardcoded authentication token
- A user-editable role value

The anonymous visitor cookie is not an authentication credential and must never grant access to administrative functionality.

The backend must validate it independently.

Store only an appropriate hash of the identifier in the database where practical.

## 5.2 Database model

Inspect the existing Prisma schema before designing the final model.

Create or adapt a model such as:

AnonymousVisitorPreference

Suggested fields:

- id
- visitorTokenHash
- preferredStateId
- preferredDistrictId
- preferredTalukaId
- preferredCityId
- preferredVillageId
- preferredAreaId
- locationSource
- preferenceType
- createdAt
- updatedAt
- expiresAt
- is_deleted
- deletedAt
- deletedBy
- createdBy
- updatedBy

Follow the existing mandatory audit-field policy.

Use nullable geographical references where necessary.

Do not create duplicate preference records for the same anonymous visitor.

Use suitable unique constraints and indexes.

The model should store the selected geographical location, not the visitor's exact GPS coordinates.

Avoid storing unnecessary IP addresses, precise coordinates, browser fingerprints, or other personal information.

If IP addresses are needed for security rate limiting, use a separate, restricted security mechanism with an appropriate retention policy.

## 5.3 Location source values

Use a validated enum or equivalent:

- GPS_CURRENT_VISIT
- GPS_SAVED_PREFERENCE
- MANUAL_SELECTION
- EXISTING_SAVED_PREFERENCE

Use these values for application logic and analytics.

Never trust a location source sent by the client without server-side validation.

---

# 6. LOCATION RESOLUTION ENGINE

Build a reusable server-side location resolution service.

Suggested responsibility:

`resolveVisitorLocation()`

It should:

1. Receive validated location input.
2. Check whether a saved preference exists.
3. Determine whether current GPS coordinates are available.
4. Validate coordinate ranges.
5. Find the closest valid geographical match.
6. Check whether the matched location belongs to the expected administrative hierarchy.
7. Return a normalized location context.
8. Identify relevant nearby geographical records.
9. Never expose unrelated location records.

Possible normalized response:

```javascript
{
  selectedLocation: {
    id: "uuid",
    name: "Palanpur",
    type: "CITY",
    taluka: "Palanpur",
    district: "Banaskantha",
    latitude: 24.17,
    longitude: 72.43
  },
  nearbyLocations: [],
  locationSource: "GPS_CURRENT_VISIT",
  isSaved: false
}
```

This is a conceptual example. Follow the real Prisma schema and use valid geographical records.

## 6.1 GPS matching

When GPS coordinates are received:

- Validate latitude between -90 and 90.
- Validate longitude between -180 and 180.
- Reject malformed or impossible coordinates.
- Avoid blindly trusting client-supplied location IDs.
- Match coordinates against verified geographical data.
- Use an appropriate maximum matching distance.
- Avoid assigning someone to a distant village just because it is the nearest available database record.
- Return a clear no-match result when accuracy is insufficient.

If location accuracy is poor, offer manual selection.

## 6.2 Nearby locations

Determine nearby locations based on actual geography.

Consider:

- Geographic distance
- Taluka boundaries
- District boundaries
- Feeder relationships
- Area/village relationships
- User-selected search radius

Do not automatically assume every nearby village is affected by the same outage.

An outage can affect multiple locations because they share a feeder or because the department explicitly selected them.

Show nearby locations separately from confirmed affected locations.

---

# 7. SERVER-SIDE OUTAGE FILTERING — ABSOLUTE REQUIREMENT

This is the most important technical requirement.

Do not fetch all outages and then filter them in React.

Do not fetch all outages and then filter them in JavaScript.

Do not download every outage and hide irrelevant results in the frontend.

Filtering must happen inside the database query.

## 7.1 Query behavior

When a visitor selects Palanpur, the server should retrieve only:

- Outages directly affecting the selected area.
- Outages affecting the selected village or city.
- Outages affecting the selected feeder, where the schema supports it.
- Outages affecting explicitly related nearby locations.
- Relevant planned outages.
- Relevant active outages.
- Relevant recent restoration updates.

Do not retrieve unrelated outages from other distant locations.

## 7.2 Outage query design

Inspect the existing relations:

- Outage
- OutageAffectedArea
- Area
- Village
- City
- Feeder
- FeederArea
- OutageUpdate

Build the query according to the actual relationships.

Example conceptual query:

```javascript
const outages = await prisma.outage.findMany({
  where: {
    is_deleted: false,
    status: {
      in: ["SCHEDULED", "ACTIVE", "PARTIALLY_RESTORED"]
    },
    affectedAreas: {
      some: {
        is_deleted: false,
        areaId: {
          in: relevantAreaIds
        }
      }
    }
  },
  include: {
    affectedAreas: {
      where: {
        is_deleted: false
      }
    }
  },
  orderBy: {
    startAt: "desc"
  },
  take: 20
});
```

This is only a conceptual illustration.

Adapt field names, relation names, and status values to the actual schema.

The final implementation must:

- Filter deleted records.
- Filter deleted nested records.
- Enforce geographical scope.
- Use suitable indexes.
- Avoid N+1 queries.
- Paginate results.
- Avoid loading unnecessary nested relations.
- Return only public-safe fields.

## 7.3 Important data correctness rule

An outage should appear in a location's results only if there is a real relationship between that outage and the location.

That relationship may be:

- Explicit affected-area assignment.
- Explicit affected-village assignment.
- Explicit affected-city assignment.
- Verified feeder relationship.
- Another documented geographical relationship in the existing schema.

Do not show an outage in a nearby village merely because it is geographically close.

Distance alone does not prove that electricity is interrupted there.

---

# 8. NEAREST LOCATION DISCOVERY

When the visitor allows current location, show a useful nearby-area experience.

Example:

Selected location: Palanpur

Display:

- Palanpur
- Nearby verified locations
- Relevant nearby villages
- Relevant areas
- Outages affecting those locations

However:

Keep two concepts separate:

1. Nearby locations.
2. Locations confirmed to be affected by an outage.

Do not merge them.

## 8.1 Distance calculation

Use an appropriate geospatial method.

Options:

- PostGIS geography and spatial queries, if already supported and appropriate.
- PostgreSQL spatial indexing.
- Haversine calculation for a small, indexed candidate set.

Do not calculate distances against every geographical record on every request if the dataset grows.

If PostGIS is introduced:

- Document the extension requirement.
- Add the required migration.
- Use spatial indexes.
- Use parameterized queries.
- Preserve compatibility with existing deployment environments.

If PostGIS is not used, use indexed geographical candidate selection followed by a safe distance calculation.

## 8.2 Radius behavior

Use a reasonable configurable default nearby radius.

For example:

- Default: 10 km
- Allow configurable expansion to 25 km
- Allow configurable expansion to 50 km

These are discovery radii, not outage-impact radii.

Do not imply that every location inside a radius is affected.

If there are no nearby mapped locations, display a useful empty state and allow manual selection.

---

# 9. MANUAL LOCATION SELECTOR

Even when the user grants GPS permission, they must be able to change the selected location.

Create a reusable location selector.

It should support:

- State selection
- District selection
- Taluka selection
- City/town selection
- Village selection
- Area selection

Use dependent dropdowns.

For example:

Selecting Gujarat loads its districts.

Selecting Banaskantha loads its current talukas.

Selecting a taluka loads the relevant towns and villages.

Selecting a town or village loads its areas where applicable.

Do not load the entire geographical database into the browser.

Use server-side search and pagination for large lists.

Support:

- Search by name
- English and Gujarati names where available
- Keyboard navigation
- Loading states
- Empty states
- Error states
- Clear selection
- Recently selected location where appropriate

The selector must only return geographical records that exist and are active in the database.

---

# 10. RETURNING VISITOR EXPERIENCE

When a visitor chooses "Remember my location on this site":

On the next visit:

1. Read the anonymous visitor cookie on the server.
2. Validate its token hash.
3. Retrieve the saved location preference.
4. Confirm that the location still exists and is not soft-deleted.
5. Confirm the geographical hierarchy is still valid.
6. Build the location context.
7. Retrieve relevant outage data.
8. Display the saved location.
9. Allow the user to change it.

Do not ask for GPS permission again if the saved geographical preference is sufficient.

Example:

A visitor selects Deesa and chooses to remember it.

When the visitor returns:

- PowerGrid identifies the anonymous preference.
- Shows Deesa as the selected location.
- Displays outages affecting Deesa.
- Displays relevant nearby location information.
- Does not fetch unrelated Banaskantha outages.

If the preference is expired, invalid, or deleted:

- Do not crash.
- Clear or invalidate the preference safely.
- Ask the user to select a location again.

---

# 11. LOCATION SETTINGS AND USER CONTROL

Add a clear location preference control in the public website header or relevant settings area.

Display:

`Your location: Palanpur`

Allow:

- Change location
- Use current location
- Select manually
- Stop remembering my location
- Clear saved preference

When the visitor clears their saved preference:

1. Revoke or invalidate the anonymous preference.
2. Clear the relevant cookie.
3. Do not keep using the old location silently.
4. Ask for a new location choice when appropriate.

Provide a simple privacy explanation.

Do not make the user search through hidden settings to remove the saved preference.

---

# 12. LOCATION-AWARE API ARCHITECTURE

Create a clean API design.

Suggested endpoints, adapting to existing naming conventions:

### Resolve location

`POST /api/public/location/resolve`

Purpose:

Resolve validated GPS coordinates or a selected geographical location.

### Save preference

`POST /api/public/location/preference`

Purpose:

Save the selected location for an anonymous visitor who explicitly chooses to remember it.

### Get preference

`GET /api/public/location/preference`

Purpose:

Retrieve the current anonymous visitor's saved location preference.

### Clear preference

`DELETE /api/public/location/preference`

Purpose:

Clear the visitor's saved location preference.

This application-level preference deletion is allowed only according to the existing data retention and soft-delete architecture.

### Get location-specific outages

`GET /api/public/outages/nearby`

Suggested query parameters:

- locationId
- radiusKm
- status
- outageType
- page
- limit

Do not trust the location ID alone.

Validate that it references an active geographical record.

### Get location hierarchy

`GET /api/public/locations`

Support:

- parentId
- type
- search
- page
- limit

Return only the required geographical records.

## 12.1 API response format

Use a consistent response structure.

Successful response:

```javascript
{
  success: true,
  data: {},
  meta: {
    page: 1,
    limit: 20,
    total: 0
  }
}
```

Error response:

```javascript
{
  success: false,
  error: {
    code: "LOCATION_NOT_FOUND",
    message: "The selected location could not be found."
  }
}
```

Do not return database stack traces or sensitive internal information.

---

# 13. SECURITY REQUIREMENTS

Location preferences must not become an authentication vulnerability.

An anonymous visitor preference must never grant access to:

- Super Admin pages
- Department Admin pages
- Employee pages
- Private outage management APIs
- Internal employee notes
- Audit logs
- User management
- Privileged database operations

## 13.1 Anonymous identifier protection

- Generate cryptographically secure random tokens.
- Never use predictable visitor IDs.
- Store token hashes where practical.
- Validate cookies server-side.
- Apply appropriate cookie security attributes.
- Rotate tokens when appropriate.
- Expire stale preferences.
- Rate-limit preference creation and updates.

## 13.2 Location input protection

- Validate coordinates.
- Validate UUIDs.
- Validate location hierarchy.
- Reject invalid parent-child combinations.
- Never accept arbitrary location names as trusted geographical records.
- Prevent mass assignment.
- Do not accept audit fields from the client.
- Do not accept privileged values from the client.

## 13.3 Privacy

Do not store precise GPS coordinates by default.

The saved preference should generally contain the matched geographical record ID.

Do not implement background tracking.

Do not request continuous location updates.

Do not access geolocation without a clear user action and browser permission.

Do not use location data for advertising or unrelated analytics.

Provide an appropriate retention policy for anonymous visitor preferences.

Use minimum necessary data.

---

# 14. DATABASE PERFORMANCE AND INDEXING

Inspect the existing Prisma schema and query plans.

Add appropriate indexes for:

- Outage status
- Outage start time
- Outage end time
- Affected area IDs
- Feeder relationships
- Location hierarchy
- Anonymous visitor token hash
- Preference expiration
- Soft-delete fields where useful

Use composite indexes where they match actual query patterns.

Avoid adding indexes blindly.

Verify the performance using realistic seed data.

For the location-specific outage query:

- Check query execution plans.
- Check database rows examined.
- Confirm unrelated outages are not being returned.
- Confirm pagination works.
- Confirm deleted records are excluded.

Avoid loading all records into application memory.

---

# 15. CACHING STRATEGY

Use caching carefully.

Potentially cache:

- Public geographical hierarchy data.
- Static location metadata.
- Frequently requested public location information.

Be careful with:

- Active outage information.
- Recently updated restoration estimates.
- Emergency outage announcements.
- User-specific location preferences.

Do not allow stale outage data to remain visible for an unreasonable period.

Use suitable cache invalidation when an outage is created, updated, restored, or cancelled.

Do not cache private or user-specific data under a shared cache key.

Ensure one visitor's saved location can never leak into another visitor's response.

---

# 16. FRONTEND EXPERIENCE

Implement the complete experience.

## First visit

1. User opens PowerGrid.
2. Location onboarding appears if no location is known.
3. User chooses one of the three options.
4. The application follows the correct permission and preference flow.
5. The location is resolved.
6. Only relevant outage data is requested.
7. The selected location appears in the interface.

## Returning visitor

1. User opens PowerGrid.
2. The server checks the anonymous preference if present.
3. The saved location is loaded.
4. Relevant outage data is fetched.
5. The user can change location.

## Manual location visitor

1. User chooses not to share device location.
2. Location selector appears.
3. User chooses a city or village.
4. The server retrieves relevant outage data.
5. The selected location remains visible during the current session.

## Location change

1. User opens the location selector.
2. Selects another location.
3. The application validates the new selection.
4. The current location context changes.
5. Relevant API requests are made again.
6. Previous location data is not mistakenly shown.

Show appropriate loading states during location changes.

Avoid flickering and stale data.

Prevent race conditions when users rapidly change locations.

Use request cancellation or an appropriate query-management strategy.

---

# 17. MAP INTEGRATION

Connect this feature with the existing interactive map.

When the selected location changes:

- Center the map on the selected location.
- Show relevant nearby mapped locations.
- Show outage markers only for relevant outages.
- Keep affected and nearby locations visually distinct.
- Update the location list.
- Do not load every outage marker in the district.

When a map marker is selected:

- Show the location name.
- Show location type.
- Show relevant outage count.
- Show affected outage details.
- Allow navigation to the location detail page.

Use server-side map data filtering.

For large map datasets, use viewport-based loading.

Do not load thousands of markers unnecessarily.

---

# 18. EDGE CASES

Test all these situations.

### GPS scenarios

- Permission granted.
- Permission denied.
- Permission dismissed.
- GPS unavailable.
- GPS timeout.
- Inaccurate GPS.
- Invalid coordinates.
- Location outside Banaskantha.
- Location outside Gujarat.
- No nearby mapped locations.
- Browser does not support geolocation.

### Preference scenarios

- First visit.
- Returning visit.
- Expired preference.
- Invalid cookie.
- Tampered cookie.
- Deleted selected area.
- Changed geographical hierarchy.
- User clears preference.
- User changes location.
- Cookie unavailable.
- Cookies disabled.

### Outage scenarios

- No outages in selected area.
- One active outage.
- Multiple active outages.
- Planned outage.
- Emergency outage.
- Partially restored outage.
- Fully restored outage.
- Outage affecting multiple villages.
- Outage affecting another feeder.
- Nearby location with no confirmed outage.
- Soft-deleted outage.
- Soft-deleted affected-area relation.

The application must handle all cases without crashing or showing misleading data.

---

# 19. TESTING REQUIREMENTS

Create automated tests for the entire location experience.

## Location permission and preference tests

- This-time choice does not create a permanent location preference.
- Remember-location choice creates an anonymous preference.
- Manual selection does not request GPS.
- Manual selection works without login.
- Returning visitor loads saved location.
- Clearing preference removes future automatic selection.
- Invalid anonymous tokens are rejected.

## API tests

- Correct location resolves successfully.
- Invalid coordinates are rejected.
- Invalid location IDs are rejected.
- Cross-hierarchy selections are rejected.
- Expired preferences are rejected.
- Unauthorized administrative access is rejected.
- Soft-deleted locations are not returned.
- Pagination works.
- Rate limiting works.

## Outage filtering tests

Create test records in multiple different areas.

For example:

- Outage A affects Palanpur.
- Outage B affects Deesa.
- Outage C affects Dhanera.
- Outage D affects a village near Palanpur but not Palanpur itself.

When the visitor selects Palanpur:

- Return Outage A.
- Return other outages only when an actual affected-location or verified feeder relationship exists.
- Do not return unrelated Deesa or Dhanera outages.
- Do not infer that Outage D affects Palanpur merely because the village is nearby.

## Security tests

- Tampered anonymous cookie.
- Replayed expired anonymous cookie.
- Guessed visitor identifier.
- Another visitor's preference ID.
- Attempt to change another visitor's preference.
- Fake location IDs.
- Invalid geographical parent-child relationships.
- Mass assignment of audit fields.
- Attempt to access administrative endpoints with anonymous visitor identity.

## Performance tests

Use realistic datasets containing many geographical records and outage records.

Verify:

- The API returns only relevant records.
- Database filtering happens server-side.
- Pagination is enforced.
- No full outage table retrieval occurs.
- No unbounded nested relations are loaded.
- Queries use suitable indexes.

---

# 20. IMPLEMENTATION ORDER

Follow this sequence:

### Phase 1
Audit existing geographical models, outage models, API routes, and public pages.

### Phase 2
Design and implement anonymous visitor preference architecture.

### Phase 3
Implement location resolution service.

### Phase 4
Implement GPS permission flow and manual location selection.

### Phase 5
Implement remember-location behavior and secure anonymous cookies.

### Phase 6
Implement server-side location-specific outage filtering.

### Phase 7
Implement nearest-location discovery.

### Phase 8
Integrate map and location list.

### Phase 9
Implement location change and preference management.

### Phase 10
Add caching and database performance improvements.

### Phase 11
Perform security and privacy testing.

### Phase 12
Perform page-by-page, API, and browser testing.

### Phase 13
Run production build and provide the final report.

Do not stop after writing the architecture. Implement it in the existing application.

---

# 21. FINAL ACCEPTANCE CRITERIA

The implementation is complete only if:

- [ ] The public website does not fetch all outage records.
- [ ] First-time visitors see the location onboarding experience.
- [ ] Three location choices have distinct behavior.
- [ ] Current-visit GPS permission works correctly.
- [ ] Browser-native permission behavior is respected.
- [ ] Manual location selection works without GPS.
- [ ] Remember-location works without login.
- [ ] Returning visitors automatically load their saved geographical preference.
- [ ] Precise GPS coordinates are not permanently stored by default.
- [ ] Users can change their location.
- [ ] Users can clear their saved location.
- [ ] Outage filtering happens inside database queries.
- [ ] Only relevant outages are returned.
- [ ] Nearby locations are distinct from confirmed affected locations.
- [ ] Feeder relationships are handled correctly.
- [ ] Map and list show consistent location-specific results.
- [ ] Anonymous visitors cannot access administrative functionality.
- [ ] Anonymous identifiers cannot be used as authentication tokens.
- [ ] Soft-deleted records are excluded.
- [ ] All APIs validate input.
- [ ] No cross-user preference access is possible.
- [ ] Database indexes support the queries.
- [ ] Automated tests pass.
- [ ] Production build succeeds.

---

# 22. FINAL REPORT

After implementation, provide:

1. Existing architecture reviewed.
2. Database models created or modified.
3. Location permission flow implemented.
4. How each of the three choices behaves.
5. Anonymous visitor identification architecture.
6. How saved preferences work.
7. How location resolution works.
8. How nearby locations are calculated.
9. How server-side outage filtering works.
10. How unrelated outages are excluded.
11. API endpoints created or modified.
12. Map integration changes.
13. Security controls implemented.
14. Privacy protections implemented.
15. Database indexes added.
16. Automated tests executed.
17. Test results.
18. Performance observations.
19. Remaining limitations.

Never claim a test passed if it was not actually executed.

**FINAL PRIORITY: Build this as a secure, privacy-conscious, server-side location-aware discovery system. The user should see relevant electricity information immediately, without downloading every outage in the district, without being forced to create an account, and without surrendering permanent GPS access.**