# CareerConnect – Live Recruitment Dashboard (Day 9 mini project)

Demonstrates `useState`, `useEffect`, loading / error / empty states, search, filtering,
derived statistics, document-title sync, automatic refresh with cleanup.

## Run (simulated API – default)

    npm install
    npm run dev

Opens at http://localhost:3000. Data comes from `src/services/candidateService.js`,
which simulates a 1-second network delay. Tick **Simulate error** in the header to see the error state.

## Run with the real API (project enhancement)

1. Start the API (port 5000):

        cd server
        npm install
        npm start

2. In this folder, copy `.env.example` to `.env` and set `REACT_APP_USE_API=true`.
3. Restart `npm run dev`. The header badge changes to **Live API**.

The React app calls `GET /api/candidates`; the `proxy` setting in `package.json`
forwards it to `http://localhost:5000`.

## Structure

    src/
    ├── components/   DashboardHeader, StatsCard, SearchBar, StatusFilter,
    │                 CandidateList, CandidateCard, LoadingState
    ├── data/candidates.js        12 candidates
    ├── services/candidateService.js   simulated + real API
    ├── App.jsx       state, effects, derived data
    ├── main.jsx      React entry point
    ├── index.js      required by react-scripts; just loads main.jsx
    └── index.css
