# CareerConnect - React Dashboard (Day 14: Express + MongoDB)

Cumulative project: everything from Days 8-13 is still here. All data now lives in MongoDB and is served
by the Express + Mongoose API in `../careerconnect-api`.

## Run

1. MongoDB running, then start the API (first time: `npm install` and `npm run seed`):

        cd ../careerconnect-api
        npm start

2. Start this app:

        npm install
        npm run dev

Opens at http://localhost:3000.

## What talks to the API

| Screen / action | Request |
| --- | --- |
| Jobs list (company shown from `populate`) | `GET /api/jobs?limit=100` |
| Job details, apply page | `GET /api/jobs/:id` |
| Candidates list: search, status, experience, sort, **pagination** | `GET /api/candidates?search=&status=&experienceMin=&sort=&page=&limit=9` |
| Dashboard statistics | `GET /api/jobs`, `GET /api/candidates?limit=100` |
| Candidate details (with their applications) | `GET /api/candidates/:id`, `GET /api/applications?candidateId=` |
| Add Candidate form | `POST /api/candidates` -> `navigate("/candidates")`; a duplicate email shows under the email field |
| Job application form | find or create the candidate, then `POST /api/applications` |
| Change status / delete on candidate details | `PATCH` / `DELETE /api/candidates/:id` |

The Candidates page keeps its filters and page number in the URL (`?q=react&status=Interview&page=2`), debounces the
search box, and lets the server do the searching and paging. The Jobs page loads the open positions once and filters them in the browser.

Ids are now MongoDB ObjectIds (24-character strings) and the job fields changed
(`experienceMin/Max`, `salaryMin/Max`, `company.name`); `src/utils/format.js` turns them into text such as "2-4 years" and "₹6-10 LPA".

If the API or MongoDB is not running, each page shows the error state with a **Try again** button.

## Features (cumulative - Days 8 to 14)

- **Day 8:** job search + filters, Save job (no duplicates), saved jobs page, application form with validation and success message.
- **Day 9:** dashboard statistics, loading / error / empty states, "Last updated" + Refresh, automatic refresh every 60 s, document-title sync.
- **Day 10:** React Router (routes, NavLink, useParams, useNavigate, query parameters), details pages, add candidate form, service layer.
- **Day 11-12:** `fetch` to a real backend, CORS, full create / read / update / delete through Express.
- **Day 14:** MongoDB persistence: populated company data, server-side search / filter / sort / pagination,
  applications linked to candidates and jobs, duplicate-email and validation messages from the API.

## Structure

    src/
    ├── components/  Navbar, Sidebar, Footer, JobCard, CandidateCard, Pagination, SaveButton, SearchBar, StatusFilter, StatsCard,
    │                RefreshBar, ApplicationForm, SuccessMessage, Loading/Error/EmptyState, DevControl
    ├── pages/       Home, Dashboard, Jobs, JobDetails, ApplyJob, SavedJobs, Candidates, CandidateDetails,
    │                AddCandidate, Login, Register, NotFound
    ├── services/    apiClient (fetch wrapper + ApiRequestError), jobService, candidateService, applicationService
    ├── context/     JobActivityContext (saved + applied jobs)
    ├── hooks/       useFetch, useDocumentTitle
    ├── utils/       format.js
    ├── data/        constants.js
    └── App.jsx · main.jsx · index.js (required by react-scripts) · index.css

Login and Register are interface-only until authentication is added.
