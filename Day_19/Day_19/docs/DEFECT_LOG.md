# CareerConnect – Defect Log (Day 19)

**How these were found:** a structured review of the Day 18 code base against the exercises (API failure, empty state, slow network, database failure, performance, Git/security review), plus automated checks written for each. Defects BUG-001 to BUG-013 are real problems in the Day 18 project and each has a regression test or a verification command. Add your own findings from manual testing in the empty rows at the bottom.

Severity: **Critical** unusable/major security hole · **High** important function broken or serious risk · **Medium** significant, has a workaround · **Low** minor.

| ID | Problem | Severity | Root cause | Fix | Status | Verified by |
|---|---|---|---|---|---|---|
| BUG-001 | `/jobs` downloaded **every** open job, filtered in the browser, and re-downloaded all of them every 60 s. Page weight and DOM size grow with the database; no pagination. | High | `getJobs` had no `skip/limit`; `Jobs.jsx` fetched everything and filtered with `Array.filter`. | Server-side search/filter/pagination (`page`, `limit` ≤ 50, `pagination` block in the response); page driven by URL params; quiet refresh only on visible tabs. | Resolved | `test:api` (pagination, limit cap), UI test "pagination: page 2 is requested from the server" |
| BUG-002 | With MongoDB down, every API call waited ~10 s (Mongoose buffering) and then returned a generic 500; no way to see DB state; logs had no request context. | High | No connection-state check, default `bufferTimeoutMS`, driver errors not mapped, no health endpoint reporting the DB. | `requireDb` guard returns 503 `DB_UNAVAILABLE` immediately; driver/buffer errors mapped to 503 with `Retry-After`; `bufferTimeoutMS=5000`; `/api/health` (503 when DB down) and `/api/status` (liveness); automatic reconnect + connect retries. | Resolved | `test:resilience` (db-down checks) |
| BUG-003 | A stalled connection left the page on "Loading…" forever. | High | `fetch` had no timeout/abort. | `AbortController` timeout (15 s, `REACT_APP_API_TIMEOUT_MS`) → `TIMEOUT` ApiError with its own message. | Resolved | `apiclient.test.js` |
| BUG-004 | A JavaScript exception while rendering any page would blank the entire app. | High | No React error boundary. | `ErrorBoundary` around the routes (header stays usable), resets on navigation, Reload/Home buttons. | Resolved | UI test "a component that throws shows a fallback" |
| BUG-005 | Real `.env` (with `JWT_SECRET`) shipped inside the project archive; the frontend `.gitignore` did not exclude `.env` at all. One `git add .` would publish secrets. | High (security) | Convenience `.env` included; incomplete `.gitignore` files. | `.env` removed from the project; both `.gitignore` files ignore `.env` and `.env.*` (examples excepted); `npm run check:git` scans for secrets and un-ignored env files. **If an old `.env` was ever committed or shared, rotate the secret.** | Resolved | `npm run check:git` (also tested against a deliberately bad folder) |
| BUG-006 | The placeholder secret from `.env.example` (51 characters) passed the "≥ 32 characters" check, so production could start with a publicly known JWT secret. | High (security) | Length check only. | `validateEnv`: in production rejects placeholder-looking secrets, localhost DB, `http://`/localhost `CLIENT_URL`, wildcard CORS and `ENABLE_DEV_TOOLS=true`; server refuses to start. | Resolved | `test:resilience` (config validation) |
| BUG-007 | Behind a hosting proxy all users share the proxy's IP for rate limiting: ten failed logins by one attacker lock **everyone** out of login. | High | `trust proxy` not configured. | `TRUST_PROXY` (default 1 in production) so the limiter sees the real client IP; `X-Forwarded-Proto` also used for the HTTPS redirect. | Resolved | Config + `test:resilience` (production behaviour); confirm on the deployed URL (smoke test 9) |
| BUG-008 | Frequent queries had no matching indexes (public job list, candidates by status, `createdBy`, `userId`); two indexes were redundant. | Medium | Indexes only declared for a few single fields. | Compound indexes added, redundant ones removed; `npm run indexes` and `npm run explain` added; production `autoIndex` off. | Resolved | `npm run explain` (run it and keep the output) |
| BUG-009 | Server errors were logged as bare `console.error(err)`: no request id, path, user or status, so a user's report could not be matched to a log line. | Medium | No request correlation. | `X-Request-Id` on every response and in error bodies; one JSON log line per request and per 5xx error (stack only for unexpected errors; query strings never logged). | Resolved | `test:resilience` (log assertions) |
| BUG-010 | `POST /api/auth/register` had no rate limit (account-creation spam). | Medium | Only login was limited. | `registerLimiter` (20/hour/IP in production, configurable). | Resolved | Manual: 21 registrations from one IP in production |
| BUG-011 | Jobs page: error text came from the raw `e.message`; a no-result search said only "No jobs match your filters" rather than "No jobs found". | Low | Page-specific, inconsistent state handling. | Jobs page uses the shared `DataState`/`describeError`; empty text names the search term and differs from the "no data at all" text. | Resolved | UI tests (error, empty, empty-filtered) |
| BUG-012 | Accessibility: no skip link, no visible keyboard focus style, search/filter inputs without accessible names, `nav` unlabeled, loading not announced to screen readers. | Low | Not reviewed earlier. | Skip link, `:focus-visible` outline, `aria-label`s, `nav aria-label`, `role="status"` / `role="alert"` on states, reduced-motion CSS, larger tap targets on phones. | Resolved | Manual X1-X8 in `TEST_CHECKLIST.md` |
| BUG-013 | Production build would ship source maps (readable source code) and no SPA rewrite config, so refreshing `/jobs` or `/login` on a static host returns 404. | Medium | CRA defaults; no host config. | `.env.production` sets `GENERATE_SOURCEMAP=false`; `public/_redirects` (Netlify/Render) and `vercel.json` rewrite all paths to `index.html`. | Resolved | Build output contains no `.map`; smoke test 12 |

## Open items (known, not fixed)

| ID | Problem | Severity | Root cause | Suggested fix | Status |
|---|---|---|---|---|---|
| BUG-014 | Token kept in `localStorage`; any XSS bug could steal it. | Medium | Chosen for simplicity on earlier days. | httpOnly, Secure, SameSite cookie + CSRF protection. | Open (accepted risk, documented) |
| BUG-015 | Form errors not linked with `aria-describedby`; only Home has an `<h1>`. | Low | Not done. | Add `aria-invalid` + `aria-describedby`, one `<h1>` per page. | Open |
| BUG-016 | Title search is an unanchored regex (scans). | Low now / Medium at scale | Needed for partial matches. | Text index or Atlas Search. | Open |
| BUG-017 | Logging out on one device signs the account out everywhere (`tokenVersion`). | Low | By design on Day 18. | Per-session token ids if needed. | Open |

## Your findings from manual testing

| ID | Problem | Severity | Root cause (follow the chain: symptom → request → response → cause) | Fix | Status |
|---|---|---|---|---|---|
| BUG-018 | | | | | |
| BUG-019 | | | | | |

### Root-cause example (BUG-002)

```
Jobs page spins, then "Something went wrong"
   ↓
GET /api/jobs takes ~10 s, returns 500 "Internal server error"
   ↓
Server log: MongooseError "buffering timed out after 10000ms"
   ↓
mongod is not running; Mongoose queues queries until its buffer timeout
   ↓
ROOT CAUSE: no connection check or error mapping in the API
   ↓
Fix: fail fast (503 + Retry-After), safe message, diagnostic log with request id, health endpoint
```
