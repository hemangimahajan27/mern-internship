# CareerConnect – React Dashboard (Day 12: connected to the Express API)

Cumulative project: everything from Days 8–11 is still here, and all data now comes from the
Express REST API in `../careerconnect-api`.

## Run (two terminals)

1. Start the API:

        cd ../careerconnect-api
        npm install
        npm start

2. Start this app:

        npm install
        npm run dev

Opens at http://localhost:3000 (the API allows this address through CORS).

## What talks to the API

| Screen / action | Request |
| --- | --- |
| Jobs list, job details, apply page, dashboard | `GET /api/jobs`, `GET /api/jobs/:id` |
| Candidates list, details, dashboard | `GET /api/candidates`, `GET /api/candidates/:id` |
| Add Candidate form | `POST /api/candidates` → then `navigate("/candidates")` with a success banner |
| Job application form | `POST /api/candidates` (status "Applied") |
| Change status on candidate details | `PATCH /api/candidates/:id` with `{ "status": ... }` |
| Delete candidate | `DELETE /api/candidates/:id` |

Search and filters on the Jobs and Candidates pages run in the browser on the list returned by the
API (so typing never reloads the page). The services also accept filters, for example
`getJobs({ search: "react", location: "Pune" })`, which call `GET /api/jobs?search=react&location=Pune`.

If the API is not running, every page shows the error state ("Cannot reach the CareerConnect API...")
with a **Try again** button. API validation messages are shown on the forms.

## Features (cumulative – Days 8 to 12)

- **Day 8:** job search + filters + clear, Save job (no duplicates, count in navbar), saved jobs page,
  application form with validation and success message, footer.
- **Day 9:** dashboard statistics, candidate search and status filter, loading / error / empty states,
  "Last updated" + Refresh, automatic refresh every 60 s with cleanup, document-title sync.
- **Day 10:** React Router (routes, NavLink, useParams, useNavigate, query parameters), job and
  candidate details, add candidate form, service layer, "Simulate API error" switch.
- **Day 11:** `fetch` to a real backend, network-failure handling, CORS.
- **Day 12:** full REST integration – create, read, update (PATCH) and delete through Express;
  closed jobs can't be applied for.

## Structure

    src/
    ├── components/  Navbar, Sidebar, Footer, JobCard, CandidateCard, SaveButton, SearchBar, StatusFilter,
    │                StatsCard, RefreshBar, ApplicationForm, SuccessMessage, Loading/Error/EmptyState, DevControl
    ├── pages/       Home, Dashboard, Jobs, JobDetails, ApplyJob, SavedJobs, Candidates, CandidateDetails,
    │                AddCandidate, Login, Register, NotFound
    ├── services/    apiClient (fetch wrapper), jobService, candidateService, apiConfig (error switch)
    ├── context/     JobActivityContext (saved + applied jobs)
    ├── hooks/       useFetch, useDocumentTitle
    ├── data/        constants.js (status and employment-type lists)
    ├── App.jsx · main.jsx · index.js (required by react-scripts) · index.css

Login and Register are interface-only until authentication is added.
