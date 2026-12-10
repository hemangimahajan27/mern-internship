# CareerConnect – Job Application Dashboard

A React mini project covering state, events, controlled forms and lifting state up.

## Run

    npm install
    npm run dev

Opens at http://localhost:3000.

## Structure

    src/
    ├── components/   Header, SearchBar, JobFilters, JobList, JobCard, SaveButton,
    │                 ApplicationForm, SuccessMessage, Footer
    ├── data/jobs.js  14 sample jobs
    ├── App.jsx       owns the state: filters, saved jobs, application flow
    ├── main.jsx      React entry point
    ├── index.js      tiny file required by react-scripts; it just loads main.jsx
    └── index.css

## Notes

- Saved jobs use immutable updates (`[...prev, job]`, `filter`) and a duplicate check.
- The filtered list is derived on each render, not stored in state.
- Built on react-scripts (JavaScript-only tooling) so it works on PCs that block native binaries.
