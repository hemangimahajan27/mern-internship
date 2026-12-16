# CareerConnect – Production Readiness Test Checklist

How to use: work top to bottom. **Auto** = already covered by a script (run it and record the result). **Manual** = you do it in the browser/Postman and tick it. Put the date, result (Pass/Fail) and a defect ID for every failure (see `DEFECT_LOG.md`).

Accounts (after `npm run seed`, **local only**): admin `admin@careerconnect.test` / `Admin@12345`; recruiter1/2 `recruiterN@careerconnect.test` / `Recruit@12345`; candidates `asha@…`, `neha@…` / `Candidate@123`.

Scripts: `npm run test:resilience` (no database needed), `npm run test:api` (API + MongoDB running and seeded), `npm test` in `careerconnect` (UI), `npm run verify-db`, `npm run explain`, `npm run check:git`.

## 1. Authentication (practical exercise)

| # | Test | Expected | How | Result |
|---|---|---|---|---|
| A1 | Register a new candidate at /register | 201, lands on candidate dashboard, header shows name | Auto (`test:api`) + Manual | |
| A2 | Register sends `role: "admin"` in body (DevTools / curl) | Account is still `candidate` | Auto | |
| A3 | Register with duplicate email (different case) | 409, error under Email | Auto | |
| A4 | Register with empty/short/invalid fields | 400, field errors, no request sent for client-side errors | Auto + Manual | |
| A5 | Login as candidate / recruiter / admin | Each lands on its own dashboard | Auto + Manual | |
| A6 | Invalid login: wrong password, unknown email | Same 401 message for both (no user enumeration) | Auto | |
| A7 | 11 wrong logins quickly | 429 "Too many login attempts" | Auto | |
| A8 | Logout | Token removed from Local Storage, header returns to Login/Register, old token → 401 `TOKEN_REVOKED` | Auto + Manual | |
| A9 | Logged-out visitor opens /recruiter/jobs, /profile | Redirect to /login | Manual | |
| A10 | Candidate opens /recruiter/jobs and /admin/users | 403 page, no API call in Network tab | Manual | |
| A11 | Direct API access with no token: `GET /api/auth/profile`, `GET /api/admin/users` | 401 `NO_TOKEN` | Auto | |
| A12 | Garbage token / token signed with another secret / expired token | 401 `INVALID_TOKEN` / `TOKEN_EXPIRED` | Auto | |
| A13 | Candidate token on `/api/admin/users`, `POST /api/jobs` | 403 | Auto | |

## 2. Authorization and ownership

| # | Test | Expected | Result |
|---|---|---|---|
| O1 | Recruiter B `PATCH /api/jobs/<A's job>` | 403 `NOT_OWNER`, job unchanged in DB | |
| O2 | Recruiter B `DELETE /api/jobs/<A's job>` | 403, job still exists | |
| O3 | Body contains `recruiterId` of another user on create | Ignored; owner = token user | |
| O4 | Candidate B opens Candidate A's application (UI and `GET /api/applications/:id`) | 403 | |
| O5 | Candidate applies twice to same job | 409 "already applied" | |
| O6 | Recruiter changes status of application for someone else's job | 403 | |
| O7 | Deactivate a user in /admin/users, then use their old token | 403 `ACCOUNT_INACTIVE` immediately | |
| O8 | Admin can edit/delete any job | Succeeds | |

## 3. Job CRUD (practical exercise) – as recruiter1

| Step | Do | Verify |
|---|---|---|
| 1 | Create a job "QA Temp Job" | 201; success message |
| 2 | Database | `npm run verify-db` or mongosh: `db.jobs.find({title:/QA Temp/})` → one document, `recruiterId` = recruiter1, `createdAt` set |
| 3 | Frontend | Appears in /recruiter/jobs and (if open) in /jobs |
| 4 | Edit: change location and salary | Detail page shows new values |
| 5 | Database | Same document, new values, `updatedAt` > `createdAt`, `createdAt` unchanged |
| 6 | Delete (Cancel first: no DELETE request in Network tab; then confirm) | Row disappears after server confirms |
| 7 | Database | `db.jobs.find({title:/QA Temp/})` → empty |
| 8 | Frontend | Gone from /jobs and /recruiter/jobs; /jobs/<old id> shows "not found" |

(`npm run test:api` performs steps 1-8 against the API automatically.)

## 4. Forms, search, filters, pagination

| # | Test | Expected | Result |
|---|---|---|---|
| F1 | Submit empty job form | Field errors under inputs, no request | |
| F2 | salaryMax < salaryMin | Error under salaryMax | |
| F3 | Double-click Submit on slow network | One request only (button shows "Saving…"/disabled); DB has one record | |
| F4 | /jobs search "engineer", then "ENGINEER" | Same results (case-insensitive) | |
| F5 | /jobs search `.*` or `(` | Treated as text, no error | |
| F6 | /jobs filter by location + type, then Clear filters | Correct subset, then everything | |
| F7 | /jobs pagination (12 per page): Next/Prev, refresh on page 2, copy URL to new tab | Same page; URL holds `?page=2` | |
| F8 | Filter change while on page 3 | Returns to page 1 | |
| F9 | `GET /api/jobs?limit=9999` | `pagination.limit` = 50 | |
| F10 | Candidates: search, status, min/max experience, sort, pagination | Correct results | |

## 5. States (API error, empty, loading)

| # | Test | Expected | Result |
|---|---|---|---|
| S1 | **API failure**: stop the API, open /jobs | Red message "Cannot reach the server…" + **Try again**; no blank screen, console has no uncaught exception. Start API, click Try again → list loads | |
| S2 | API returns 500: temporarily throw in `getJobs` (dev only), reload | "Something went wrong on the server" + Try again; revert the change | |
| S3 | **Empty state**: search `zzzzzz` | "No jobs found for “zzzzzz”. Try a different keyword or clear the filters." | |
| S4 | Empty DB (fresh install) | "No jobs are available right now…" (different text from S3) | |
| S5 | **Loading state**: DevTools → Network → Slow 3G, reload /jobs | "Loading…" visible, then list | |
| S6 | Timeout: set `REACT_APP_API_TIMEOUT_MS=1000` in `careerconnect/.env.local`, restart `npm run dev`, throttle to Slow 3G, open /jobs | "The server is taking too long to respond" + Try again (remove the setting afterwards) | |
| S7 | Render crash: add `throw new Error("x")` to a page component temporarily | "Something went wrong" panel with Reload page; header still works; navigating away clears it | |
| S8 | Unknown URL /nope | 404 page with Go home | |
| S9 | /candidates/abc123 | "That ID is not valid." | |

## 6. Slow network (practical exercise)

DevTools → Network → throttle **Slow 3G** (or Custom: 400 kbps, 2000 ms latency). Observe and note:

| Item | What to check | Observed |
|---|---|---|
| Loading indicators | Appear immediately on every fetch; no layout jump | |
| Button states | Submit buttons disabled and relabelled ("Signing in…", "Saving…", "Submitting…") | |
| API behaviour | One request per action in the Network tab; stale responses never overwrite newer ones (type quickly in search) | |
| Duplicate submissions | Double-click, press Enter twice → single POST, single DB record (applications are also protected by a unique index) | |
| Timeout/error | Offline → NETWORK message; very slow (or lowered timeout, see S6) → TIMEOUT message | |

## 7. Database failure (practical exercise, local only)

1. Start the API normally (`npm run dev`) with MongoDB running, log in, open /jobs.
2. Stop MongoDB (Windows: `net stop MongoDB` in an admin shell; or `Stop-Service MongoDB`; Linux/mac: stop `mongod`).
3. In another terminal: `curl.exe -i http://localhost:5000/api/health` → **503**, `"db":"disconnected"`; `curl.exe -i http://localhost:5000/api/jobs` → **503** `DB_UNAVAILABLE`, `Retry-After: 5`, body has a `requestId` and **no** stack/connection string.
4. Check the API terminal: JSON log line with the same `reqId`, `"status":503`, `"message":"database not connected…"`. The process is still running.
5. Browser: click Refresh on /jobs → "The server is temporarily unavailable. Please try again shortly." with Try again.
6. Start MongoDB again, wait a few seconds (driver reconnects by itself), click Try again → works without restarting the API.

Auto: `npm run test:resilience` simulates steps 3-4 without any database (39 checks).

## 8. Persistence

| # | Test | Expected |
|---|---|---|
| P1 | Create job, restart API and MongoDB, reload | Job still there |
| P2 | Change candidate status, hard refresh | Status persists |
| P3 | `npm run verify-db` | All checks "ok" |

## 9. Responsive layout (DevTools device toolbar)

Test 360×640 (small phone), 768×1024 (tablet), 1280×800 (laptop) on: Home, Jobs, Job details + apply form, Login, Register, Manage jobs table, Candidates table.
Expected: no horizontal page scroll (tables scroll inside their own box), nav wraps, tap targets ≥ 40 px high, form fields full width, text readable without zoom.

## 10. Accessibility review

| # | Check | Tool | Result |
|---|---|---|---|
| X1 | Whole app usable with keyboard only (Tab, Shift+Tab, Enter, Space, Esc closes the delete dialog) | Keyboard | |
| X2 | Visible focus ring on every control | Keyboard | |
| X3 | "Skip to main content" appears on first Tab | Keyboard | |
| X4 | Every input has a visible or `aria-label` name | Lighthouse / axe DevTools | |
| X5 | Errors announced (`role="alert"`), loading announced (`role="status"`) | Screen reader (NVDA) | |
| X6 | Colour contrast ≥ 4.5:1 for body text, ≥ 3:1 large text | Lighthouse | |
| X7 | One `<h1>` per page and logical heading order | axe | |
| X8 | Lighthouse Accessibility score ≥ 90 on /, /jobs, /login | Lighthouse | |

Known gaps to consider: only Home has an `<h1>`; other pages start at `<h2>`. Form errors are not linked with `aria-describedby`/`aria-invalid`. Page title is updated only on some pages.

## 11. Performance, security, deployment

See `PERFORMANCE_REVIEW.md`, the *Production security review* and *Deployment checklist* in `DEPLOYMENT.md`.
