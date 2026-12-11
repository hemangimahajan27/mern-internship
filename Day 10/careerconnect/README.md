# CareerConnect – React Job Management Dashboard (Day 10 mini project)

React Router, dynamic routes, query parameters, forms, `useEffect` and a service layer
that can later be swapped for the real Node.js + Express backend.

## Run

    npm install
    npm run dev

Opens at http://localhost:3000.

## Routes

| URL | Page |
| --- | --- |
| `/` | Home (public landing page) |
| `/dashboard` | Dashboard statistics |
| `/jobs` | Job list – search & location filter (`?q=react&location=Pune`) |
| `/jobs/:jobId` | Job details + Apply |
| `/candidates` | Candidate list – search & status filter (`?q=react&status=Interview`) |
| `/candidates/new` | Add candidate (`?position=...` pre-fills the position) |
| `/candidates/:candidateId` | Candidate details (update status / delete) |
| `/login`, `/register` | Basic forms (no real authentication yet) |
| `*` | 404 page |

Flows to try:
- Home → Jobs → Job Details → **Apply** → Add Candidate → Candidates (success message)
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
    ├── components/  Navbar, Sidebar, StatsCard, JobCard, CandidateCard, SearchBar,
    │                StatusFilter, LoadingState, ErrorState, EmptyState, DevControl
    ├── pages/       Home, Dashboard, Jobs, JobDetails, Candidates, CandidateDetails,
    │                AddCandidate, Login, Register, NotFound
    ├── services/    apiConfig (delay + error simulation), jobService, candidateService
    ├── hooks/       useFetch (loading / error / data helper)
    ├── data/        jobs.js (11 jobs), candidates.js (17 candidates)
    ├── App.jsx      routes and layouts
    ├── main.jsx     BrowserRouter + React entry point
    ├── index.js     required by react-scripts; just loads main.jsx
    └── index.css
