# Day 15 – CareerConnect Authentication & Authorization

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
