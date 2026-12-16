# CareerConnect – Deployment Guide and Checklists

## Chosen architecture

```
Browser ──https──> Vercel or Netlify (static React build, SPA rewrite)
   │
   └──https (REACT_APP_API_URL)──> Render web service (Express API, NODE_ENV=production)
                                         │ MONGODB_URI (TLS)
                                         └──> MongoDB Atlas (free M0 cluster)
```

Any equivalent works (Railway/Fly for the API, Netlify/Cloudflare Pages for the frontend). Reasons for this one: free tiers, automatic HTTPS, the API host terminates TLS and forwards `X-Forwarded-*` (hence `TRUST_PROXY=1`), the frontend and API are on different origins (hence strict CORS).

Free-tier note: a free Render service sleeps when idle; the first request can take 30-60 s. Expect that during the smoke test.

## Step 1 – Production database (MongoDB Atlas)

1. Create a project and a cluster (M0). Create a **database user** with a long random password and the *readWrite* role on one database only (not "Atlas admin").
2. Network access: Atlas → Network Access. A hosted API without a static IP usually needs `0.0.0.0/0`; compensate with the strong user password and TLS. Prefer your host's static outbound IPs if the plan offers them.
3. Copy the connection string: `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/careerconnect?retryWrites=true&w=majority` (URL-encode special characters in the password).

## Step 2 – Secrets

Generate the JWT secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Use a **different** secret from development.

Backend environment variables (set in the Render dashboard, never in Git):

| Variable | Production value |
|---|---|
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Atlas string from step 1 |
| `JWT_SECRET` | the generated 96-character value |
| `JWT_EXPIRES_IN` | `1h` |
| `CLIENT_URL` | `https://<your-frontend>.vercel.app` (exact origin, https, no trailing slash; comma-separate several) |
| `TRUST_PROXY` | `1` |
| `PORT` | provided by Render (do not set) |
| `ENABLE_DEV_TOOLS` | not set / `false` |

The API refuses to start (and says why in the log) if any of these are unsafe, e.g. placeholder secret, localhost database, `http://` origin.

Frontend environment variable (Vercel/Netlify project settings, **before the build**; it is public):

| Variable | Value |
|---|---|
| `REACT_APP_API_URL` | `https://<your-api>.onrender.com/api` |

## Step 3 – Verify Git security, then push

```powershell
cd careerconnect-api ; npm run check:git
cd ..\careerconnect  ; node ..\careerconnect-api\scripts\check-git-security.js .
git status            # .env must NOT be listed
git log -p -S JWT_SECRET --all   # nothing real should appear in history
```
If a secret was ever committed: **rotate it** (new JWT secret, new Atlas password); deleting the file is not enough because history keeps it.

## Step 4 – Build checks locally

```powershell
cd careerconnect
$env:REACT_APP_API_URL="https://<your-api>.onrender.com/api"; $env:CI="true"; npm run build
```
`CI=true` makes lint warnings fail the build. Confirm `build/static/js` has no `.map` files.

## Step 5 – Deploy

**API (Render)**: New → Web Service → connect repo. Root directory `careerconnect-api` (if the repo contains both folders), build `npm ci --omit=dev`, start `npm start`, health check path `/api/health`. `render.yaml` in `careerconnect-api` is a Blueprint with the same settings (move it to the repository root if you use it; its `rootDir` assumes a monorepo). Add the environment variables from step 2.

**Frontend (Vercel)**: Import repo, root directory `careerconnect`, framework Create React App, build `npm run build`, output `build`. Add `REACT_APP_API_URL`. `vercel.json` (SPA rewrite + basic headers) is included; for Netlify `public/_redirects` does the same.

After the first frontend deploy, copy its final URL into the API's `CLIENT_URL` and redeploy the API (CORS must match exactly).

## Step 6 – Initialise the production database

```powershell
cd careerconnect-api
# Use the production values in THIS shell only (they are not stored anywhere)
$env:MONGODB_URI="<atlas string>"; $env:JWT_SECRET="<anything 32+ chars, not used here>"
npm run indexes
$env:ADMIN_NAME="Site Admin"; $env:ADMIN_EMAIL="you@yourdomain.com"; $env:ADMIN_PASSWORD="<long unique password>"
npm run create-admin
Remove-Item Env:ADMIN_PASSWORD
```
**Never run `npm run seed` against production: it deletes all data and creates well-known demo passwords.** Create recruiter accounts from /admin/users. Create test data with obviously fake names and delete it afterwards.

## Deployment checklist

| ✓ | Item |
|---|---|
| ☐ | Production MongoDB database configured (Atlas user, network access, DB name) |
| ☐ | Backend environment variables configured (table above) |
| ☐ | Frontend API URL configured (`REACT_APP_API_URL`, https) |
| ☐ | Authentication secret generated randomly and stored only in the host dashboard |
| ☐ | CORS restricted: `CLIENT_URL` is the exact frontend origin |
| ☐ | Health endpoint works: `https://<api>/api/health` → `{"status":"ok","db":"connected"}` |
| ☐ | Production build succeeds (`CI=true npm run build`) |
| ☐ | Git repository contains no secrets (`npm run check:git`, history checked) |
| ☐ | Database indexes reviewed and created (`npm run indexes`, `npm run explain`) |
| ☐ | API error handling reviewed (`npm run test:resilience` passes) |
| ☐ | Authentication / authorization / CRUD tested locally (`npm run test:api`, `npm test`) |
| ☐ | Responsive UI tested (checklist section 9) |
| ☐ | Production URLs verified (https, no mixed content, no console errors) |
| ☐ | Frontend can reach backend (Network tab shows 200 from the API, no CORS error) |
| ☐ | Backend can reach database (`/api/health` shows connected) |
| ☐ | Login works in production |
| ☐ | Protected routes work |
| ☐ | Logout works |

## Production smoke test (do it in order; write the result next to each step)

| # | Step | Expected |
|---|---|---|
| 1 | Open the production URL | Homepage loads over https, padlock, no console errors |
| 2 | `https://<api>/api/health` | 200, `db: connected` (first call may be slow if the host was asleep) |
| 3 | Open Jobs | List loads, pagination and search work |
| 4 | Open a Job Details page | Details load; refresh the page keeps working (SPA rewrite) |
| 5 | Login as the production admin | Admin dashboard |
| 6 | Call a protected API (DevTools → Network shows `Authorization: Bearer …` on `/api/auth/profile`) | 200 with token; without the token 401 |
| 7 | Create a test company and job ("SMOKE TEST – delete me"), edit it | Visible in the UI |
| 8 | Verify the database (Atlas → Browse Collections) | Document exists with the edits |
| 9 | Fail login 11 times from the same network with a fake email | 429 for you only; another device still logs in (proves `TRUST_PROXY`) |
| 10 | Logout | Header shows Login/Register; Local Storage token removed |
| 11 | Open `/recruiter/jobs` and call `/api/auth/profile` with the old token | Redirect to /login; API 401 `TOKEN_REVOKED` |
| 12 | Open `/jobs` directly in a new tab and refresh `/login` | Page loads (no host 404) |
| 13 | `http://<api>/api/jobs` (plain http) | Redirects to https |
| 14 | Delete the smoke-test job and company | Gone from UI and Atlas |

## Production security review

| ✓ | Check | How |
|---|---|---|
| ☐ | No plaintext passwords | Atlas → `users.password` starts with `$2a$`/`$2b$` (`verify-db` checks this); API never returns it |
| ☐ | No authentication secrets in frontend source | `grep -r "JWT_SECRET" careerconnect/build` finds nothing; only `REACT_APP_API_URL` is baked in |
| ☐ | No production secrets committed | `npm run check:git`; `git log -p -S <part of secret>` is empty |
| ☐ | HTTPS used for production traffic | https URLs, HTTP redirects (`FORCE_HTTPS`), `Strict-Transport-Security` header present |
| ☐ | Backend authorization enforced | `npm run test:api` section "Authorization" passes; direct API calls with the wrong role return 403 |
| ☐ | Ownership checks enforced | Test O1-O6 |
| ☐ | CORS appropriately restricted | Request with `Origin: https://evil.example` gets no `Access-Control-Allow-Origin`; no `*` |
| ☐ | Error responses do not expose internals | 404/500/503 bodies contain only message/code/requestId; no stack, no connection string |
| ☐ | Authentication endpoints protected | Login limiter (failed attempts), register limiter, generic "invalid credentials" message |
| ☐ | Database credentials protected | Only in the host dashboard; Atlas user has least privilege; password rotated if ever exposed |
| ☐ | `/api/dev/*` absent in production | `POST https://<api>/api/dev/expired-token` → 404 |

## Rollback and operations

- Keep the previous deployment: both Render and Vercel can redeploy an earlier build in one click.
- Logs: Render → Logs. Search by the `requestId` a user reports (shown in error responses and the `X-Request-Id` header).
- Uptime: point a free monitor (UptimeRobot, Better Stack) at `/api/health`; it also keeps a free-tier service awake.
- Back up: Atlas M0 has no automated backups; export with `mongodump` before risky changes, or use a paid tier.
