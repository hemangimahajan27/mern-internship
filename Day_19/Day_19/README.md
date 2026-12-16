# Day 19 – Testing, Debugging, Optimization and Production Readiness

Built on Day 18. **No `.env` is shipped any more** (Git-security fix): copy `careerconnect-api/.env.example` to `.env` (your old Day 18 `.env` keeps working), and `careerconnect/.env.example` to `.env.local` if you need to change the API URL.

## What is new

| Area | Change |
|---|---|
| Docs (`docs/`) | `TEST_CHECKLIST.md` (every exercise and project requirement), `DEFECT_LOG.md` (13 fixed + 4 open defects with root causes), `PERFORMANCE_REVIEW.md` (8 optimizations), `DEPLOYMENT.md` (architecture, env vars, checklists, smoke test, security review) |
| API | `/api/health` (readiness, 503 when DB is down) and `/api/status` (liveness); safe 503 `DB_UNAVAILABLE`; request ids + JSON logs; startup config validation; paginated public jobs (`/api/jobs?page&limit&search&location&employmentType`) and `/api/jobs/locations`; gzip; indexes; register rate limit; HTTPS redirect and trust-proxy for production; graceful shutdown |
| React | Jobs page uses server-side search/filter/pagination; 15 s request timeout; `ErrorBoundary`; accessibility fixes; SPA rewrite files; no source maps in production |
| Scripts | `npm run test:resilience`, `indexes`, `explain`, `check:git`, `create-admin` |

## Commands

```powershell
# API (MongoDB running, seeded database)
cd careerconnect-api ; npm install ; npm run seed ; npm run dev
npm run test:resilience   # 39 checks, needs NO database (config, DB-down behaviour, CORS, headers, production mode)
npm run test:api          # full API suite, needs the API running + seeded DB
npm run verify-db ; npm run explain ; npm run check:git
# React
cd ..\careerconnect ; npm install ; npm test    # 50 UI tests
$env:CI="true"; npm run build                     # production build, lint warnings fail it
```

Status of verification when this package was produced: `test:resilience` 39/39, UI tests 50/50, production build OK (main.js 69.6 kB gzipped), `check:git` OK. `test:api`, `explain`, deployment and the manual browser exercises need MongoDB or a hosting account and were **not** run here: do them with the checklist and record results in `docs/`.

## Day 19 exercise map

| Exercise | Where |
|---|---|
| Complete authentication test | `docs/TEST_CHECKLIST.md` sections 1-2 + `test:api` |
| Complete job CRUD test | section 3 |
| API failure / empty state / slow network | sections 5-6 (UI tests cover states automatically) |
| Database failure | section 7 + `test:resilience` |
| Performance review (3+ optimizations) | `docs/PERFORMANCE_REVIEW.md` |
| Defect log | `docs/DEFECT_LOG.md` |
| Deployment checklist, smoke test, security review | `docs/DEPLOYMENT.md` |

---

# Day 18 – Frontend Authentication, Role Checks and Session Handling

Built on Day 17. New today: role-based dashboards and URLs, `GET /api/applications/:id` with privacy rules, a real logout (`POST /api/auth/logout` invalidates the token), a controlled expired-session scenario, and tests for every exercise (`npm run test:api`: 186 checks, `npm test` in `careerconnect`: 39 tests).

## Day 18 guide

Demo accounts (after `npm run seed`): `admin@careerconnect.test` / `Admin@12345`, `recruiter1@careerconnect.test` and `recruiter2@careerconnect.test` / `Recruit@12345`, `asha@careerconnect.test` and `neha@careerconnect.test` / `Candidate@123`.

### URLs by role

| Role | Lands on | Pages |
|---|---|---|
| Candidate | /candidate/dashboard | /jobs, /saved, /my-applications, /my-applications/:id, /my-details, /profile |
| Recruiter | /recruiter/dashboard | /recruiter/jobs (+ /:id, /:id/edit), /candidates, /companies, /applications, /jobs/new |
| Admin | /admin/dashboard | everything the recruiter has, plus /admin/users |

`/dashboard` redirects to the right dashboard for the logged-in role. A role opening a page it may not use gets the 403 page; a logged-out visitor is sent to /login.

### Exercise checklist

| Exercise | What to do | Expected |
|---|---|---|
| Candidate login | Register at /register (or log in as asha). | Login succeeds, your name appears in the header, candidate navigation (Dashboard, Jobs, Saved, My Applications, My Details), candidate dashboard opens, Jobs and My Applications pages load. |
| Recruiter login | Log in as recruiter1. | Recruiter navigation, recruiter dashboard, Manage Jobs, Candidates (edit only your own), Applications (only for your jobs). |
| Administrator login | Log in as admin. | Admin dashboard, Companies (edit/delete), Users, all applications. |
| Candidate permission test | Log in as asha and type /recruiter/jobs and /admin/users in the address bar. Then run the curl commands below. | The browser shows the 403 page and makes no API call. curl returns 403 for a candidate token and 401 with no token. |
| Recruiter ownership test | Admin creates Recruiter A and B at /admin/users. A creates a job, B tries to change it (API: PATCH /api/jobs/:id with B's token). | 403 `NOT_OWNER`; the job is unchanged. B does not see it in Manage Jobs. |
| Application privacy | Register two candidates. A applies to a job. B opens /my-applications/<A's application id> or calls GET /api/applications/<id>. | 403. B's list does not include it. Only A, the job's recruiter, and an admin can read it. |
| Logout | Log in, open a dashboard, click Logout. | Header returns to Login/Register, the token is removed from Local Storage, protected URLs go to /login, the old token fails with 401 `TOKEN_REVOKED`. |
| Expired authentication | Profile page → Developer tools → "Simulate expired session" (or "invalid token"). | The next API call gets 401, the app logs you out and shows "Your session has expired" on the login page. |

curl examples (replace the token and ids):

```powershell
# log in as a candidate and keep the token
$t = (Invoke-RestMethod -Method Post http://localhost:5000/api/auth/login -ContentType 'application/json' -Body '{"email":"asha@careerconnect.test","password":"Candidate@123"}').token
# should be 403
curl.exe -i http://localhost:5000/api/admin/users -H "Authorization: Bearer $t"
curl.exe -i http://localhost:5000/api/jobs/mine  -H "Authorization: Bearer $t"
# should be 401 (no token)
curl.exe -i http://localhost:5000/api/admin/users
```

### Expired token scenarios

1. Profile page → Developer tools (visible in `npm run dev`, hidden in production builds). The buttons need `ENABLE_DEV_TOOLS=true` in the API `.env`, which is set in the shipped `.env`. The API mounts `/api/dev/*` only when that flag is true and `NODE_ENV` is not `production`.
2. Or generate a token from the command line: `npm run make-token -- asha@careerconnect.test expired` (also `invalid`, `wrongsecret`, `valid`), then in the browser console `localStorage.setItem("cc_token", "<token>")` and click any protected page.
3. Or really wait: set `JWT_EXPIRES_IN=30s` in the API `.env`, restart, log in, and wait.

### How logout works (and its limit)

A JWT cannot be "deleted" on the server, so each user has a `tokenVersion` number. Tokens carry the version they were issued with, `protect` compares it, and logout increments it. The old token is therefore rejected straight away. Side effect: logging out on one device signs the same account out everywhere. The React app also removes the token locally even if the server is unreachable, and logs out other open tabs.

### Remaining honest limits

- The token is kept in `localStorage`, which any XSS bug could read. Production systems usually use httpOnly cookies.
- Hiding links and redirecting in React is only usability. Every rule above is also enforced by the API, and the API tests prove it.

## Day 17 notes


Built on Day 16. New today: full CRUD screens for jobs, candidates, companies and applications, role-based buttons, delete confirmations, server-confirmed updates, a candidate self-profile, `npm run verify-db`, and UI tests (`npm test` in `careerconnect`). Day 16 notes follow below.

## Day 17 at a glance

| Screen | URL | Who |
|---|---|---|
| Dashboard (counts, links) | /dashboard | recruiter, admin |
| Manage jobs (search, location, type, status, sort, pagination) | /recruiter/jobs | recruiter (own jobs), admin (all) |
| Create job / Edit job / Job detail | /jobs/new, /recruiter/jobs/:id/edit, /recruiter/jobs/:id | recruiter, admin (/jobs/new opens for any login so the permission test works) |
| Candidates (search, status, location, min/max experience, sort, pagination) | /candidates | recruiter, admin |
| Candidate add / detail / edit | /candidates/new, /candidates/:id, /candidates/:id/edit | edit/delete: see rules below |
| Companies list, detail, create | /companies, /companies/:id, /companies/new | recruiter (view + create), admin |
| Company edit / delete | /companies/:id/edit | admin only |
| Applications (status updates) | /applications | recruiter (own jobs), admin (all) |
| My applications (withdraw) | /my-applications | candidate |
| My details (own candidate profile) | /my-details | candidate |

Ownership rules enforced by the API: a recruiter edits/deletes only their own jobs; edits/deletes only candidates they added or who applied to one of their jobs (everyone else is read-only and the UI hides those buttons using the `canManage` flag from the API); changes application status only for their own jobs. A candidate manages only their own profile (`/api/candidates/me`) and withdraws only their own applications. Admin can do everything.

### Complete CRUD demonstration

Log in as `recruiter1@careerconnect.test`.

1. Manage Jobs → **+ Create job** → fill the form → Create. You land on the list with a success message and the new row highlighted.
2. Click **View** → check the details. Click **Edit** → change location, salary, skills, status → Save changes → you return to the detail page showing the new values and a later Last updated date.
3. Click **Delete** → dialog appears → **Cancel** (no request is sent; check the Network tab) → Delete again → **Delete**. The row disappears after the server confirms.
4. Repeat for a candidate: Candidates → + Add candidate → View → Edit → Delete.
5. Verify in MongoDB: `npm run verify-db` in `careerconnect-api`, or in mongosh: `db.jobs.find({title:/Temp/})`.

### API error scenarios and what the UI shows

| Scenario | How to trigger | Message |
|---|---|---|
| Invalid form data / missing field | submit an empty form | field errors under the inputs, no request sent |
| Server-side validation | job salary max below min | error under the field |
| Duplicate email | add a candidate with an existing email | "email already exists" under Email |
| Invalid ObjectId | open /candidates/abc123 | "That ID is not valid." |
| Not found | open /candidates/000000000000000000000000 | "That record was not found." |
| Unauthorized | delete the token in DevTools (Application → Local Storage `cc_token`) and act | session message, redirect to login |
| Forbidden | candidate opens /jobs/new and submits | "Permission denied..." |
| Not owner | recruiter2 tries to edit a job/candidate owned by recruiter1 (use the API or an old tab) | "You can only change records that you own." |
| Network failure / backend down | stop the API and click Refresh | "Cannot reach the server..." with Try again |

### Database verification

`npm run verify-db` (in `careerconnect-api`) reads MongoDB directly and checks: every job has a valid company and recruiter, every application points to a real job and user, no duplicate applications, valid candidate references, lowercase unique emails, bcrypt password hashes, salary/experience ranges, and `updatedAt >= createdAt`. `npm run test:api` also re-reads records after create/update/delete and checks `updatedAt` moves while `createdAt` does not.

### Tests

- API: `npm run test:api` (125 checks, run with the API started and seeded)
- UI: `npm test` in `careerconnect` (16 tests with a mocked API: states, role-based buttons, delete confirmation, cancel sends no request, server-confirmed status updates)

---


Built on Day 15 (authentication and authorization). New today: candidate creation (`POST /api/candidates`), experience filter on `GET /api/candidates`, Create Job and Add Candidate pages, a Profile page that calls `GET /api/auth/profile`, and the permission test. Everything else from Day 15 is unchanged.

Two folders:

- `careerconnect-api/`  Express + Mongoose API with JWT login and role-based access
- `careerconnect/`      React app (react-scripts, no native binaries) with login flow

## Run

1. Start MongoDB (service on Windows, or `mongod`). Use `127.0.0.1`, not `localhost`, in `MONGODB_URI`.
2. API (terminal 1):
   ```powershell
   cd careerconnect-api
   npm install
   npm run seed      # creates demo users, companies, jobs (resets the database!)
   npm run dev       # or npm start  -> http://localhost:5000
   ```
3. React app (terminal 2):
   ```powershell
   cd careerconnect
   npm install
   npm run dev       # http://localhost:3000
   ```
4. Tests (API must be running and seeded): `cd careerconnect-api` then `npm run test:api`

`.env` files are included with development values. Before any real use, generate a new `JWT_SECRET`:
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

## Demo accounts (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| admin | admin@careerconnect.test | Admin@12345 |
| recruiter | recruiter1@careerconnect.test | Recruit@12345 |
| recruiter | recruiter2@careerconnect.test | Recruit@12345 |
| candidate | asha@careerconnect.test | Candidate@123 |

## Permission matrix (enforced by the backend)

| Operation | Candidate | Recruiter | Admin |
|---|---|---|---|
| Register (public) | yes | no, created by admin | no, created by admin |
| Login | yes | yes | yes |
| View open jobs | yes | yes | yes |
| Create job | no | yes | yes |
| Update / delete job | no | own jobs only | any job |
| Submit application | yes | no | no |
| View applications | own | for own jobs | all |
| Change application status | no | own jobs only | any |
| View / change candidates | no | yes | yes (delete: admin only) |
| View own profile | yes | yes | yes |
| `/api/admin/*` (list, create, activate/deactivate, change role) | no | no | yes |

## Endpoints

```
POST   /api/auth/register          public, always creates role "candidate"
POST   /api/auth/login             public, rate limited
GET    /api/auth/profile           protect

GET    /api/jobs                   public (open jobs)
GET    /api/jobs/:id               public
GET    /api/jobs/mine              protect + recruiter/admin
POST   /api/jobs                   protect -> authorize("recruiter","admin") -> createJob
PATCH  /api/jobs/:id               protect + recruiter/admin + ownership
DELETE /api/jobs/:id               protect + recruiter/admin + ownership

POST   /api/applications           protect -> authorize("candidate")
GET    /api/applications           protect (scoped by role)
PATCH  /api/applications/:id/status  protect + recruiter/admin + ownership

GET    /api/candidates             protect + recruiter/admin (search, status, page, limit)
PATCH  /api/candidates/:id         protect + recruiter/admin
DELETE /api/candidates/:id         protect + admin

GET    /api/companies              public
POST   /api/companies              protect + recruiter/admin
PATCH/DELETE /api/companies/:id    protect + admin

GET    /api/admin/users            protect -> authorize("admin")
POST   /api/admin/users            create recruiter/admin accounts
PATCH  /api/admin/users/:id        change role or isActive
```

## Security decisions

- Passwords hashed with bcryptjs (12 rounds, pure JavaScript so Windows Application Control does not block it). Never returned: `select: false` plus a single `toSafeObject()`.
- Public registration cannot choose a role. Any `role` in the body is ignored.
- Login gives the same message for unknown email and wrong password, and does the same hashing work in both cases.
- JWT: HS256 only, secret from `.env` (server refuses to start if missing or under 32 chars), payload holds only `userId` and `role`.
- `protect` re-reads the user: a deactivated user loses access immediately and a changed role applies immediately.
- Distinct responses: no token, bad header, invalid token, expired token (`TOKEN_EXPIRED`), inactive account.
- Ownership: `recruiterId` comes from `req.user.userId`. Applicant identity (userId, name, email) comes from the account, never the request body. Only whitelisted body fields are accepted.
- Helmet, CORS limited to `CLIENT_URL`, 10kb body limit, `$`-operator stripping, login rate limit (failed attempts only), general API limit.
- Token is kept in `localStorage` in the React app. That is simple for learning but readable by any XSS bug. Production apps often use httpOnly cookies.


## Day 16 manual test checklist

Start MongoDB, run `npm run seed` and `npm run dev` in `careerconnect-api`, then `npm run dev` in `careerconnect`.

| Exercise | How to check |
|---|---|
| Connect Jobs | Open /jobs. Cards show company, location, type, skills. Stop the API and press Refresh to see the error state; delete all jobs in MongoDB to see the empty state. |
| Job Details | Click "View & Apply". The URL param `:jobId` loads that job from `GET /api/jobs/:id`. /jobs/abc shows "not found". |
| Candidates | Log in as a recruiter, open /candidates. Try search, status, Min/Max years and Prev/Next. |
| Candidate creation | Candidates → "+ Add candidate" (/candidates/new). Success message appears, form clears, the list shows the new person. A repeated email shows an error under Email. |
| Candidate update | Press "Move to Shortlisted/Interview/Hired" or use the dropdown, then refresh the page: the status is still there (stored in MongoDB). |
| Login | Valid, wrong password, unknown email (same message), empty fields (field errors, no request sent), "Signing in…" state, API stopped (network error message). |
| Profile | After login open /profile. It calls `GET /api/auth/profile` with the Bearer token and shows name, email, role. |
| Protected job creation | Log in as recruiter1, open Create Job. In the browser DevTools Network tab, `POST /api/jobs` has an `Authorization: Bearer ...` header and returns 201. You land on /jobs with the new job listed. |
| Candidate permission test | Log in as asha (candidate), open /profile and click "Try creating a job" (or go to /jobs/new). Submit the form. The API returns 403 and the page shows "Permission denied". |

`npm run test:api` in `careerconnect-api` checks the same API behaviour automatically (73 checks).
