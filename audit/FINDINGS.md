# StockMachine desktop — audit findings

Audited 2026-11-16 on branch `master`. Read-only audit: nothing was run against
production. Sibling files exist in `stockmachine-backend`, `stockmachine-web`
and `stockmachine-mobile`.

Every finding was confirmed by reading the cited code unless marked
`unverified`. None was exercised in the running app.

Background that explains several findings: the backend validates bodies with
`forbidNonWhitelisted`, so **one unknown field makes the whole request fail
with 400**, and it wraps every response as `{ data: ... }`.

## Baseline

| Check | Command | Result |
| --- | --- | --- |
| Tests | `npx vitest run` | 11 files, 83 tests, all pass |
| Type check | `npx tsc --noEmit -p tsconfig.json` | **does not run**: `tsconfig.json(27)` TS5103, invalid value for `ignoreDeprecations` |
| Lint | none configured (`npm run lint` only echoes) | not available |
| Build | `electron-forge make` | not run (native packaging) |

Electron security was reviewed and is in order: default context isolation,
a narrow preload bridge, `openExternal` limited to http(s).

## Summary

| ID | Severity | Title | File | Fix risk | Status |
| --- | --- | --- | --- | --- | --- |
| F-001 | critical | Two syncs at once apply the same stock movement twice | `src/utils/sync-service.js:48`, `src/components/generics/StockAdjustmentModal.vue:116` | safe | fixed (code or test cites it) |
| F-002 | critical | Items created or edited on desktop never reach the server | `src/utils/sync-service.js:61`, `:82`, `:100` | safe | fixed (code or test cites it) |
| F-003 | high | Background refresh deletes items that are not synced yet | `src/api/generic-fetch-queries.js:21`, `src/App.vue:179` | safe | fixed (code or test cites it) |
| F-004 | high | Upgrade buttons do nothing | `src/views/profile/ProfileView.vue:512`, `src/views/profile/CheckoutModal.vue:81` | safe | not re-verified |
| F-005 | high | After logout the next user writes into the previous user's location | `src/store/auth.ts:177` | safe | fixed (code or test cites it) |
| F-006 | high | Suppliers list is always empty | `src/components/generics/generic-table-crud.js:93` | safe | not re-verified |
| F-007 | high | Downloaded snapshot cannot be restored | `src/components/generics/nav-drawer.vue:206` | safe | fixed (code or test cites it) |
| F-008 | high | Import wizard posts fields the API rejects | `src/components/generics/ImportWizard.vue:165`, `:307` | safe | fixed (code or test cites it) |
| F-009 | high | Saving the profile erases the photo | `src/views/profile/ProfileView.vue:414`, `:464` | safe | fixed (code or test cites it) |
| F-010 | high | "JSON Snapshot" export downloads a broken file | `src/components/generics/ExportWizard.vue:53` | safe | fixed (code or test cites it) |
| F-011 | medium | Queued stock movements replay against whichever location is current | `src/components/generics/StockAdjustmentModal.vue:105`, `src/api/custom-fetch.js:42` | safe | fixed (code or test cites it) |
| F-012 | medium | A failed request after a token refresh logs the user out | `src/api/custom-fetch.js:93` | safe | fixed (code or test cites it) |
| F-013 | medium | After paying, the app still shows the free plan | `src/views/profile/ProfileView.vue:401` | safe | not re-verified |
| F-014 | medium | Joining an organisation leaves the user without locations | `src/store/auth.ts:185` | safe | fixed (code or test cites it) |
| F-015 | medium | Password change reports success for an empty password; failures are silent | `src/views/profile/ProfileView.vue:479` | safe | not re-verified |
| F-016 | medium | History times are shifted and mis-sorted | `src/views/dashboard/DashboardView.vue:132`, `:574` | safe | fixed (code or test cites it) |
| F-017 | low | Backend error messages are replaced by "HTTP 400" | `src/api/custom-fetch.js:57` | safe | not re-verified |

Counts: 2 critical, 8 high, 6 medium, 1 low. All 17 are `safe`.

---

## F-001 Two syncs at once apply the same stock movement twice

- **Severity**: critical
- **Location**: `src/utils/sync-service.js:48-49` (no lock; queue read once at
  the start, entries removed only after each request returns);
  `src/components/generics/StockAdjustmentModal.vue:115-117`;
  `src/App.vue:176-187` (its `isSyncing` flag is local to that file)
- **Trigger**: come back online with a backlog; while it is being sent, record
  a stock entry on any product. Or simply record two adjustments within one
  network round trip.
- **Impact**: the modal starts a second `runSync` that reads the entries the
  first has not removed yet and posts them again. The server adds or removes
  the quantity twice and writes two history rows. Stock is wrong and the
  audit trail looks legitimate.
- **Proposed fix**: a module-level in-flight promise in `runSync`
  (`if (running) return running`), remove the flag in `App.vue`, and add
  `if (loading.value) return` at the top of the modal's `submit`.
- **Fix risk**: safe
- **Test**: fake-indexeddb, `apiFetch` mocked with a deferred promise; enqueue
  one `entry`, call `runSync()` twice without awaiting, resolve, assert one
  POST to `/products/1/entry`.

## F-002 Items created or edited on desktop never reach the server

- **Severity**: critical
- **Location**: `src/utils/sync-service.js:61-65` (create body keeps
  `id: localId` from `src/api/generic-fetch-queries.js:70`), `:79-83` (update
  body adds `id` and carries the whole row), `:100-105` (only 402 and 403 are
  dropped)
- **Trigger**: create or edit a product, category, shelf or rack, then let the
  sync run.
- **Impact**: the body contains `id` (and `barcode` for products), so the
  backend answers 400 every time. "HTTP 400" matches neither 402 nor 403, so
  the entry is retried for ever and the error dialog returns on every sync.
  A real "Product limit reached" 400 is retried for ever too.
- **Proposed fix**: send only the DTO fields (drop `id`, `org_id`,
  `location_id`, `created_at`, `updated_at`, `_unsynced`, and `barcode` until
  the backend stores it); treat 4xx other than 401, 408 and 429 as final:
  remove the entry and keep its message for the dialog.
- **Fix risk**: safe
- **Test**: fake-indexeddb and a `fetch` mock that returns 400 for unknown
  keys; `createMutation({name: 'x'})`, `runSync()`, assert the POST body has
  no `id` and the queue is empty after a 201.

## F-003 Background refresh deletes items that are not synced yet

- **Severity**: high
- **Location**: `src/api/generic-fetch-queries.js:21-33`;
  `src/components/generics/generic-table-crud.js:158-166`;
  `src/App.vue:179` (watch is not `immediate`)
- **Trigger**: online, create a product. The list reloads.
- **Impact**: the refresh removes every local row, including `_unsynced`
  ones, and reloads the server list, so the new item vanishes seconds after
  the "created" message while its queue entry remains. The sync only runs on a
  connectivity change or a stock adjustment, never at startup. Users re-enter
  the item and get duplicates once the queue drains.
- **Proposed fix**: skip rows with `_unsynced` when deleting, call `runSync()`
  after create, update and delete when online (behind the lock from F-001),
  and add `{ immediate: true }` to the `canSync` watch.
- **Fix risk**: safe
- **Test**: add `{id: 51, _unsynced: true}`, mock `/products` returning `[]`,
  run the refresh, assert row 51 still exists.

## F-004 Upgrade buttons do nothing

- **Severity**: high
- **Location**: `src/views/profile/ProfileView.vue:504-515`;
  `src/views/profile/CheckoutModal.vue:81`
- **Trigger**: Profile, click any upgrade button.
- **Impact**: the response is `{ data: { client_secret } }` but the code reads
  `res.client_secret`, so the modal never opens and nothing is shown. Even
  unwrapped, the modal loads Stripe with a hard-coded **test** publishable
  key, which cannot mount a session created by the live backend. Desktop
  users cannot pay.
- **Proposed fix**: read `res?.data?.client_secret ?? res?.client_secret` as
  the web app does, take the key from
  `import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY`, and show a message when
  there is no secret or the mount fails.
- **Fix risk**: safe
- **Test**: mock `apiFetch` returning `{data: {client_secret: 'cs'}}`, click
  upgrade, assert `checkoutModalOpen` is true.

## F-005 After logout the next user writes into the previous user's location

- **Severity**: high
- **Location**: `src/store/auth.ts:177-183`, `:79`;
  `src/api/custom-fetch.js:42-48`
- **Trigger**: user A (location 7) logs out. User B from another organisation
  logs in on the same computer and creates products.
- **Impact**: `logout` does not reset `currentLocationId` or `locations`, and
  `fetchLocations` only sets a location when none is set. B's requests carry
  `X-Location-Id: 7`, which the backend accepts unchecked (backend F-015).
  B's rows are stored under A's location, B's own lists stay empty, and the
  rows are deleted if A's organisation deletes that location. A's sync queue
  also survives a forced logout and is retried under B's token.
- **Proposed fix**: in `logout()`, add `this.currentLocationId = null;
  this.locations = [];` as the web store already does.
- **Fix risk**: safe
- **Test**: set `currentLocationId = 7`, call `logout()`, expect `null`.

## F-006 Suppliers list is always empty

- **Severity**: high
- **Location**: `src/components/generics/generic-table-crud.js:84-95`
- **Trigger**: open Suppliers, or create a supplier.
- **Impact**: `loadItems` has no `case 'suppliers'`, so it falls to
  `default: items.value = []`. The table shows nothing even after "created
  successfully"; suppliers cannot be edited or deleted.
- **Proposed fix**: add `case 'suppliers': items.value = data.suppliers; break;`.
- **Fix risk**: safe
- **Test**: mount with endpoint `suppliers`, mock the data with one supplier,
  assert one row renders.

## F-007 Downloaded snapshot cannot be restored

- **Severity**: high
- **Location**: `src/components/generics/nav-drawer.vue:204-206`
- **Trigger**: download the global snapshot, later restore that file.
- **Impact**: only `response.data` (the bare collections) is saved, without
  `schema` and `version`, so the importer rejects the file. Users believe
  they have a backup. The file name is also literal text: the template string
  on the `link.download` line uses double quotes.
- **Proposed fix**: save `response` instead of `response.data`, and use
  backticks for the file name.
- **Fix risk**: safe
- **Test**: mock `/snapshots/catalog` with the full shape and assert the saved
  Blob text contains `"schema"`.

## F-008 Import wizard posts fields the API rejects

- **Severity**: high
- **Location**: `src/components/generics/ImportWizard.vue:165`, `:307`
- **Trigger**: import an xlsx with "Category Name", "Shelf Name" or
  "Description" columns, or a blank Quantity cell.
- **Impact**: same as web F-003: every row gets 400 ("Imported 0/N"), columns
  empty in the first row are dropped, a blank quantity causes a 500.
- **Proposed fix**: same as web F-003.
- **Fix risk**: safe
- **Test**: same as web F-003.

## F-009 Saving the profile erases the photo

- **Severity**: high
- **Location**: `src/views/profile/ProfileView.vue:414-417`, `:464-470`
- **Trigger**: a user with a photo changes only the name and saves.
- **Impact**: `fetchProfile` reads `me.photo_url` from a `{ data: ... }`
  response, gets `''`, and the save posts `photo_url: ''`.
- **Proposed fix**: read `.data`, and send `photo_url` only when a new file
  was picked.
- **Fix risk**: safe
- **Test**: same as web F-004.

## F-010 "JSON Snapshot" export downloads a broken file

- **Severity**: high
- **Location**: `src/components/generics/ExportWizard.vue:53-54`
- **Trigger**: a Pro or Max user exports "JSON Snapshot".
- **Impact**: the token key and the environment variable it reads do not
  exist, so the download URL is invalid and the saved file is not a snapshot.
- **Proposed fix**: fetch `/snapshots/catalog` through `apiFetch` and save the
  result as a Blob.
- **Fix risk**: safe
- **Test**: same as web F-005.

## F-011 Queued stock movements replay against whichever location is current

- **Severity**: medium
- **Location**: `src/components/generics/StockAdjustmentModal.vue:105-113`;
  `src/api/custom-fetch.js:42-48`
- **Trigger**: offline in location 1, withdraw 3 of a product; switch to
  location 2; reconnect.
- **Impact**: the queued entry holds no location, so it is sent with
  `X-Location-Id: 2`, gets 404, and is retried for ever.
- **Proposed fix**: store the location id in each queued operation and send
  it as the header when replaying.
- **Fix risk**: safe
- **Test**: enqueue with location 1, set the current location to 2, run the
  sync, assert the header is `1`.

## F-012 A failed request after a token refresh logs the user out

- **Severity**: medium
- **Location**: `src/api/custom-fetch.js:93-98`
- **Trigger**: the access token has expired and the next request is rejected
  by the server (for example a poisoned queue entry from F-002).
- **Impact**: the retry's 400 is thrown inside the `try` whose `catch` fires
  `auth:logout`. With F-002 this logs the user out on every sync.
- **Proposed fix**: move the retry out of the `try`; log out only when the
  refresh itself fails.
- **Fix risk**: safe
- **Test**: mock 401, refresh 200, retry 400; assert no `auth:logout` event.

## F-013 After paying, the app still shows the free plan

- **Severity**: medium
- **Location**: `src/views/profile/ProfileView.vue:399-408`
- **Trigger**: return from checkout.
- **Impact**: posts to `/billing/upgrade`, which does not exist; the error is
  swallowed and the stored plan is not refreshed.
- **Proposed fix**: call `auth.fetchUser()` until `plan_id` changes.
- **Fix risk**: safe
- **Test**: same as web F-006.

## F-014 Joining an organisation leaves the user without locations

- **Severity**: medium
- **Location**: `src/store/auth.ts:185-206`
- **Trigger**: log in with a pending invitation code.
- **Impact**: the token still carries the old `org_id`, so loading the new
  organisation's locations gets 403.
- **Proposed fix**: refresh the access token after a successful accept and
  reset `currentLocationId`.
- **Fix risk**: safe
- **Test**: same as web F-009.

## F-015 Password change reports success for an empty password; failures are silent

- **Severity**: medium
- **Location**: `src/views/profile/ProfileView.vue:479-494`, `:473`
- **Trigger**: submit with both fields empty, or while offline.
- **Impact**: same as web F-010.
- **Proposed fix**: same as web F-010.
- **Fix risk**: safe
- **Test**: same as web F-010.

## F-016 History times are shifted and mis-sorted

- **Severity**: medium
- **Location**: `src/views/dashboard/DashboardView.vue:132`, `:557-562`, `:574`
- **Trigger**: a user outside UTC views history that mixes server rows
  (`2026-11-16 20:00:00`, UTC without a marker) and rows written locally (ISO
  with `Z`).
- **Impact**: server rows are parsed as local time, so they show the wrong
  hour and sort out of order against local rows. The offline "movements
  today" count compares the two formats as text and misses server rows.
- **Proposed fix**: normalise zone-less strings with
  `value.replace(' ', 'T') + 'Z'` before parsing or comparing.
- **Fix risk**: safe
- **Test**: with `TZ=America/Mexico_City`, a server row at `20:00:00` and a
  local row at `19:30Z` sort in the right order.

## F-017 Backend error messages are replaced by "HTTP 400"

- **Severity**: low
- **Location**: `src/api/custom-fetch.js:57`
- **Trigger**: any rejected request, for example the product limit.
- **Impact**: the user sees "HTTP 400" instead of "Product limit reached ...
  Please upgrade your plan."
- **Proposed fix**: read `message` from the response body as the web
  `custom-fetch.ts` does.
- **Fix risk**: safe
- **Test**: mock a 400 with `{message: 'Product limit reached'}` and assert
  the thrown error carries it.

---

## Not investigated further

- `runSync` clears all id maps and local stores even when queued entries still reference local ids (`src/utils/sync-service.js:111-145`).
- When embedded checkout fails to start, the modal stays empty (`src/views/profile/CheckoutModal.vue:96`).
- Free plan card says "5 Accounts"; the backend table says 1 (`src/views/profile/ProfileView.vue:122`).
- The form's second Enter key press can submit a stock adjustment twice (covered by the fix for F-001).
- Not checked: the auto-updater flow end to end, small window sizes, missing keys per locale.


---

# Re-audit 2026-12-20

Branch `audit/2026-12-20`. Read-only. The status column above was re-checked;
"cites it" means a fix or test in the code names the finding, not that it was
re-exercised. No P0 was found in this client; the backend P0 fixes need no
client change (an ended session already gets a 401 on refresh, which logs out).

| ID | P | Title | Location | Status |
| --- | --- | --- | --- | --- |
| R-001 | P1 | Electron 32.0.1 is out of support and no longer gets Chromium security fixes | `package.json:82` | open |
| R-002 | P1 | No `setWindowOpenHandler` or `will-navigate` guard: a link or injected script can load a remote page into the app window | `src/main.js:26` | open |
| R-003 | P2 | CSP allows `unsafe-eval` and plain-HTTP `http://165.227.205.129:8080` | `src/main.js:49` | open |
| R-004 | P2 | Tokens in `localStorage` (same as web) | `src/api/custom-fetch.js` | open |
| R-005 | P2 | Installers are not code-signed; the updater opens the release page, so users install unsigned binaries by hand | `forge.config.*`, `src/utils/github-updater.js` | open |
