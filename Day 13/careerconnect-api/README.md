# CareerConnect API (Day 12 – Express REST API)

Job Portal REST API with Express.js. Data is kept in memory (resets when the server restarts);
Days 13–14 replace the `services/` layer with MongoDB + Mongoose.

## Run

    npm install
    npm start          # or: npm run dev  (restarts on file changes)

Server: http://localhost:5000  ·  Settings live in `.env` (PORT, NODE_ENV, CLIENT_URL for CORS).

## Test everything

    npm run test:api   # runs 37 checks against the running API (creates and deletes its own records)

or open `requests.http` in VS Code (REST Client extension), or use the browser / curl for GET requests.

## Endpoints

| Method | URL | Notes |
| --- | --- | --- |
| GET | `/api/status` | Service status |
| GET | `/api/jobs` | `?search=` (title, company, skills) `&location=` `&employmentType=` `&status=` |
| GET | `/api/jobs/:id` | 404 if missing, 400 if the id is invalid |
| POST | `/api/jobs` | Validated; returns 201 |
| PUT | `/api/jobs/:id` | Replace the whole job |
| PATCH | `/api/jobs/:id` | Update only the sent fields |
| DELETE | `/api/jobs/:id` | |
| GET | `/api/candidates` | `?search=` (name, email, position, skills) `&status=` `&location=` `&position=` |
| GET | `/api/candidates/:id` | |
| POST | `/api/candidates` | Validated; returns 201 |
| PUT | `/api/candidates/:id` | Replace the whole candidate |
| PATCH | `/api/candidates/:id` | e.g. `{ "status": "Interview" }` |
| DELETE | `/api/candidates/:id` | |
| GET | `/api/test-error` | Development only: triggers a deliberate server error |

Filters can be combined: `/api/candidates?status=Interview&location=Bangalore&search=react`.

## Response format

    { "success": true, "count": 15, "data": [] }                       // collections
    { "success": true, "data": {} }                                    // one resource
    { "success": false, "message": "Candidate not found" }             // errors
    { "success": false, "message": "Validation failed", "errors": ["Email must be a valid email address"] }

Status codes: 200 OK · 201 Created · 400 bad input / invalid JSON / invalid id · 404 not found /
unknown route · 413 body too large · 500 unexpected error (details are only written to the server log).

## Validation

- **Job:** title, company, location, employmentType (Full-time, Part-time, Contract, Internship),
  experience required; skills must be an array; status is Open or Closed (default Open).
- **Candidate:** name, email (valid format), position, experience (number 0–50), location, status
  (Applied, Shortlisted, Interview, Hired, Rejected) required; skills must be an array; phone,
  appliedDate, jobId, company, resumeFilename, coverLetter are optional.

## Architecture

    src/
    ├── routes/        URL -> controller (jobRoutes, candidateRoutes, statusRoutes)
    ├── controllers/   read the request, call a service, send the response
    ├── services/      the data logic (in-memory now, MongoDB later)
    ├── validators/    input rules for jobs and candidates
    ├── middleware/    requestLogger, validateId, errorHandler (+ notFound)
    ├── utils/         ApiError, asyncHandler, query + validation helpers
    ├── data/          seed data: 11 jobs, 17 candidates
    └── server.js      app setup: CORS, logging, JSON parsing, routers, error handling
