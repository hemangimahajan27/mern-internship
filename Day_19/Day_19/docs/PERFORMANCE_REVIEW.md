# CareerConnect – Performance Review

## What was measured vs. what you still measure

| Item | Result | Source |
|---|---|---|
| Frontend production bundle | `main.js` 242.6 kB raw, **69.6 kB gzipped**; one CSS file 2 kB | measured from `npm run build` in this review |
| Source maps in production | Removed (`GENERATE_SOURCEMAP=false`) | `.env.production` |
| Network requests on /jobs (before) | 1 request for **all** open jobs, repeated every 60 s | code review |
| Network requests on /jobs (after) | 1 request for 12 jobs + 1 small request for the location list (once) + quiet refresh each 60 s only while the tab is visible | code review + UI tests |
| Response size, render time, query time | **Measure on your machine** with the steps below and write the numbers in the table at the end | you |

## How to measure

1. **Network requests / size**: DevTools → Network → reload /jobs. Note request count, "transferred" vs "size" (transferred is smaller when gzip is working: response header `content-encoding: gzip`).
2. **Rendering time**: DevTools → Performance → record a reload; or React DevTools → Profiler → record typing in the search box. Look for long tasks (> 50 ms).
3. **Database query behaviour**: `npm run explain` prints, for each frequent query, whether it uses an index (`IXSCAN`) or scans the collection (`COLLSCAN`), docs examined vs returned. Only the title-regex search should scan (see Optimization 5).
4. **Large list**: seed extra data, e.g. in mongosh:
   `for (let i=0;i<5000;i++) db.jobs.insertOne({title:"Perf Job "+i, company:db.companies.findOne()._id, recruiterId:db.users.findOne({role:"recruiter"})._id, location:["Pune","Mumbai","Goa"][i%3], employmentType:"Full-time", status:"open", skills:[], createdAt:new Date(Date.now()-i*1000), updatedAt:new Date()})`
   Then compare /jobs before/after (old build vs new) and `curl.exe -s -o NUL -w "%{size_download} bytes %{time_total}s\n" "http://localhost:5000/api/jobs"` (Windows) – delete the Perf jobs afterwards: `db.jobs.deleteMany({title:/^Perf Job/})`.
5. **Search performance**: with 5000 jobs, time `GET /api/jobs?search=perf` and `GET /api/jobs?location=Pune`. Debounce means typing sends one request per pause (400 ms), not one per key.

## Optimizations applied (3 required, 8 done)

1. **Server-side pagination on the public jobs list** (`GET /api/jobs?page&limit`, default 12, max 50). Before: every open job was downloaded and rendered, and re-downloaded each minute. Payload and DOM size are now constant regardless of data volume.
2. **Search/filters move to the server** (title, location, type) so the browser never filters a big array; the Jobs page is driven by the URL, so refresh/back/share links work.
3. **Indexes matching real queries**: `jobs {status, createdAt, _id}` (public list + stable paging), `jobs {recruiterId, createdAt}`, `jobs {company}`, `candidates {status, createdAt}`, `{createdBy}`, `{userId}`. Removed redundant single-field indexes (`jobs.recruiterId`, `applications.userId`, covered by the compound unique index). Production uses `autoIndex:false`; run `npm run indexes` after deploy.
4. **gzip compression** (`compression` middleware) for JSON responses.
5. **`.lean()` on the public list** (plain objects instead of Mongoose documents) and `-recruiterId -__v` projection.
6. **Quiet refresh only when the tab is visible**, and a failed quiet refresh keeps the current list on screen.
7. **Stale-response protection** (`useFetch` ignores out-of-order responses) so a slow earlier request cannot overwrite a newer search.
8. **Request timeout (15 s)** so a stalled connection frees the UI instead of waiting forever.

## Recommended next steps (not done)

- **Title search at scale**: an unanchored case-insensitive regex cannot use an index; the planner scans the `status:"open"` index range. Fine for thousands of jobs; for more, add a MongoDB text index or Atlas Search and switch the query to `$text`/`$search`.
- **Candidates list**: `managedEmails()` runs two extra queries per request for recruiters (their jobs, then applications' emails) and the search `$or` over five regex fields scans. Cache per request, store a `jobIds`/`recruiterId` reference on the candidate, or add a text index.
- **List projections**: list endpoints return full documents (incl. 4000-char descriptions). Return a summary (`select("-description")`) for lists and the full text only on detail.
- **HTTP caching**: `Cache-Control: public, max-age=30` on `GET /api/jobs` and `/api/jobs/locations`.
- **Code splitting**: `React.lazy` per route (admin/recruiter pages) – worthwhile only once the bundle grows beyond ~150 kB gzipped.
- **Rate-limit store**: the in-memory limiter is per instance. If you run more than one API instance, use a shared store (Redis).
- Atlas free tier (M0) is slow on first request after idle and limited in connections; keep `maxPoolSize` small (`MONGO_POOL_SIZE=10`).

## Measurements (fill in)

| Scenario | Requests | Transferred | Time to render | API time | Notes |
|---|---|---|---|---|---|
| /jobs, 11 seeded jobs | | | | | |
| /jobs, 5000 jobs, old behaviour (all jobs) | | | | | |
| /jobs, 5000 jobs, paginated | | | | | |
| `GET /api/jobs?search=perf` | | | | | |
| `npm run explain` output summary | | | | | |
