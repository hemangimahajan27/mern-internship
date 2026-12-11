# CareerConnect – React Dashboard (Day 11: connected to the Node.js API)

React Router, dynamic routes, query parameters, forms, `useEffect` and a service layer
that can later be swapped for the real Node.js + Express backend.

## Run (two terminals)

1. Start the API (see `../careerconnect-api`):

        cd ../careerconnect-api
        npm start

2. Start this app:

        npm install
        npm run dev

Opens at http://localhost:3000. Jobs (list, details and the apply form) are now loaded from
`http://localhost:5000/api/jobs` with `fetch`. If the API is not running you will see the error
state ("Cannot reach the CareerConnect API...") with a Try again button.

Candidates, saving, applying and the other write operations still use the simulated service layer
until the Express backend adds those routes. The Dashboard shows total jobs from the API and the
other statistics from the simulated candidates.

## Routes

| URL | Page |
| --- | --- |
| `/` | Home (public landing page) |
| `/dashboard` | Dashboard statistics |
| `/jobs` | Job list – search, location & employment-type filters (`?q=react&location=Pune&type=Full-time`) |
| `/jobs/:jobId` | Job details + Apply + Save |
| `/jobs/:jobId/apply` | Application form → success message |
| `/saved` | Saved jobs |
| `/candidates` | Candidate list – search & status filter (`?q=react&status=Interview`) |
| `/candidates/new` | Add candidate (`?position=...` pre-fills the position) |
| `/candidates/:candidateId` | Candidate details (update status / delete) |
| `/login`, `/register` | Basic forms (no real authentication yet) |
| `*` | 404 page |

## Features (cumulative – everything from Days 8 to 11)

- **Day 8:** job search + filters + clear, Save job (immutable updates, no duplicates, count in navbar),
  saved jobs page, application form with validation and success message, footer.
- **Day 9:** dashboard statistics, candidate search and status filter, loading / error / empty states,
  "Last updated" + Refresh button, automatic refresh every 60 s with cleanup, document-title sync.
- **Day 10:** React Router (routes, NavLink, useParams, useNavigate, query parameters),
  job and candidate details, add candidate form, service layer, simulated API errors.
- **Day 11:** `fetch` to a real Node.js API (`services/apiClient.js`, `services/jobService.js`),
  network-failure error handling, CORS-enabled backend.

Flows to try:
- Home → Jobs → Job Details → **Apply** → application form → success message (the applicant appears in Candidates as "Applied")
- Candidates → Add Candidate → Candidates (success message)
- Dashboard → Candidates → Candidate Details

## Testing loading / error / empty states

- Every request waits 800 ms, so the loading state is visible.
- Tick **Simulate API error** in the navigation bar, then reload a page or press **Try again**.
- Search for something that doesn't exist to see the empty state.

## Replacing the simulated API

All data access lives in `src/services/`. The pages only call functions such as
`getJobs()` or `createCandidate()`. To connect Express later, change the bodies of those
functions to `fetch("/api/...")` calls; the pages keep working unchanged.

Note: data is kept in memory, so changes reset when you refresh the browser.

## Structure

    src/
    ├── context/     JobActivityContext (saved + applied jobs)
    ├── components/  Footer, RefreshBar, SaveButton, ApplicationForm, SuccessMessage, Navbar, Sidebar, StatsCard, JobCard, CandidateCard, SearchBar,
    │                StatusFilter, LoadingState, ErrorState, EmptyState, DevControl
    ├── pages/       Home, Dashboard, Jobs, JobDetails, Candidates, CandidateDetails,
    │                AddCandidate, ApplyJob, SavedJobs, Login, Register, NotFound
    ├── services/    apiClient (real fetch), apiConfig (delay + error simulation), jobService, candidateService
    ├── hooks/       useFetch (loading / error / refresh), useDocumentTitle
    ├── data/        jobs.js (11 jobs), candidates.js (17 candidates)
    ├── App.jsx      routes and layouts
    ├── main.jsx     BrowserRouter + React entry point
    ├── index.js     required by react-scripts; just loads main.jsx
    └── index.css
