# CareerConnect API (Day 14 - Express + Mongoose + MongoDB)

The Day 12 REST API with its in-memory arrays replaced by MongoDB, using Mongoose models.

    Request -> Route -> Controller -> Service -> Mongoose model -> MongoDB

## Run

1. Make sure MongoDB is running (see `../careerconnect-db/README.md`; on Windows the installer runs it as a service).
2. Install and fill the database:

        npm install
        npm run seed        # 6 companies, 17 jobs, 28 candidates, 35 applications

3. Start the API:

        npm start           # or: npm run dev  (restarts on file changes)

You should see:

    MongoDB connected: 127.0.0.1:27017/careerconnect
    CareerConnect API running in development mode at http://localhost:5000

Settings live in `.env`: `PORT`, `NODE_ENV`, `MONGODB_URI`, `CLIENT_URL` (CORS). `.env.example` shows the format.
Use `127.0.0.1` rather than `localhost` in `MONGODB_URI`: newer Node versions may resolve `localhost` to IPv6,
which gives `ECONNREFUSED` when MongoDB listens on IPv4 only.

`npm run seed` EMPTIES the companies, jobs, candidates and applications collections before inserting (development only;
it refuses to run when `NODE_ENV=production`). It uses the same data as the Day 13 mongosh seed.
With MongoDB Atlas, put your connection string in `MONGODB_URI`.

## Test

With the API running:

    npm run test:api    # 83 automated checks: every endpoint, validation, duplicates, bad ids, paging, populate

or use `requests.http` (VS Code REST Client extension), Postman, Insomnia, Thunder Client or curl.

## Endpoints

| Resource | Endpoints |
| --- | --- |
| Status | `GET /api/status` (includes the database connection state) |
| Companies | `GET/POST /api/companies` · `GET/PATCH/DELETE /api/companies/:id` |
| Jobs | `GET/POST /api/jobs` · `GET/PUT/PATCH/DELETE /api/jobs/:id` |
| Candidates | `GET/POST /api/candidates` · `GET/PUT/PATCH/DELETE /api/candidates/:id` |
| Applications | `GET/POST /api/applications` · `GET/PATCH/DELETE /api/applications/:id` |

### Query parameters (all combinable)

| Resource | Parameters |
| --- | --- |
| all lists | `page` (default 1), `limit` (default 10, max 100), `sort` (e.g. `-experience,name`), `fields` (projection, e.g. `name,email,status`) |
| candidates | `search` (name, email, position, skills) · `status` · `location` · `email` · `skill` · `experienceMin` · `experienceMax` |
| jobs | `search` (title, skills, description, **company name**) · `location` · `employmentType` · `status` · `companyId` · `skill` · `experience` (jobs whose range includes N years) · `minSalary` |
| companies | `search` · `industry` · `location` · `isActive` |
| applications | `candidateId` · `jobId` · `status` |

Examples: `/api/candidates?status=Interview&location=Bangalore` · `/api/candidates?experienceMin=3&sort=-experience&page=1&limit=10` ·
`/api/jobs?search=react&status=Open`

## Response format

    { "success": true, "count": 10, "data": [], "pagination": { "page": 1, "limit": 10, "total": 28, "totalPages": 3 } }
    { "success": true, "data": {} }
    { "success": false, "message": "Candidate not found" }
    { "success": false, "message": "Validation failed", "errors": ["Email must be a valid email address", "Experience cannot be negative"] }

| Code | Meaning |
| --- | --- |
| 200 / 201 | OK / created |
| 400 | validation failed, malformed id (`abc123`), invalid JSON, bad query parameter, job closed, unknown reference |
| 404 | valid id but no such document, or unknown route |
| 409 | duplicate (candidate email, company name, second application for the same job) or company that still has jobs |
| 500 | unexpected error (details only in the server log) |

## Models (src/models)

| Model | Highlights |
| --- | --- |
| `Company` | unique name, `companySize` enum, URL check for `website`, `isActive` default true, timestamps |
| `Job` | `companyId` ObjectId reference (must exist), `employmentType` / `status` enums, `experienceMax >= experienceMin`, `salaryMax >= salaryMin`, at least one skill, `closedAt` set automatically, timestamps |
| `Candidate` | unique lower-cased `email`, email/phone format, experience 0-50, `status` enum (default Applied), `appliedAt` default now, timestamps |
| `Application` | `candidateId` + `jobId` references (must exist), unique pair (apply once), `status`, `trackingCounter`, timestamps |

## Behaviours worth knowing

- **Populate:** jobs return `company: { id, name, industry, location }` only; applications return `candidate` and `job` summaries (the job includes its company name).
- **Responses use `id`** (a 24-character string) instead of `_id`; `__v` is hidden.
- **Updates validate:** PATCH loads the document, changes it and calls `save()`, so every schema rule (including max >= min) runs.
- **Safe input:** only whitelisted body fields are accepted (`_id`, `createdAt`... are ignored), query values must be plain strings (no `?status[$ne]=x` tricks), and search text is escaped, so `.*` is not a regex.
- **No orphans:** deleting a candidate or job also deletes its applications; a company with jobs cannot be deleted.
- **Closed jobs** do not accept new applications.

## Verify in MongoDB (Compass or mongosh)

    mongosh "mongodb://127.0.0.1:27017/careerconnect"
    db.getCollectionNames()
    db.candidates.findOne()                         // ObjectId _id, createdAt, updatedAt
    db.jobs.findOne()                               // companyId is an ObjectId
    db.companies.findOne({ _id: db.jobs.findOne().companyId })   // the reference points at a real company
    db.candidates.getIndexes()                      // email_1 is unique
    db.candidates.insertOne({ email: "rahul@example.com" })      // E11000 duplicate key error

## Structure

    src/
    ├── config/db.js            connectDB(): the reusable MongoDB connection
    ├── models/                 Company, Job, Candidate, Application (+ toJSONOptions)
    ├── services/               Mongoose queries: filters, search, sort, paging, projection, populate
    ├── controllers/            thin HTTP layer (generated by utils/crudController.js)
    ├── routes/                 routers; router.param("id") rejects malformed ids with a 400
    ├── middleware/             requestLogger, validateObjectId, errorHandler (+ notFound)
    ├── utils/                  ApiError, asyncHandler, query helpers, list/update helpers
    ├── seed/                   seed.js + seedData.js
    ├── app.js                  Express app: CORS, logging, JSON parsing, routers, error handling
    └── server.js               connect to MongoDB, then listen
