# Day 11 – Node.js Fundamentals

| Folder / file | What it is |
| --- | --- |
| `practice.js`, `readJobs.js`, `candidateStats.js`, `httpServer.js`, `data/` | Practical exercises (plain Node.js, no dependencies) |
| `careerconnect-api/` | Mini project: CareerConnect API built with the native `http` module |
| `careerconnect/` | The cumulative React dashboard (Days 8–11), now loading jobs from the API |

Requires Node.js 20.6 or newer.

## Practical exercises (run from this folder)

    npm run practice    # Node basics: name, version, platform, map/filter
    npm run jobs        # reads data/jobs.json, finds Bangalore jobs
    npm run stats       # candidate statistics from data/candidates.json
    npm run server      # HTTP API on http://localhost:5001  (/api/status, /api/jobs, /api/candidates)

## Mini project: API + React (two terminals)

Terminal 1 – the API:

    cd careerconnect-api
    npm start

Test it: http://localhost:5000/api/status, /api/jobs, /api/candidates, /api/jobs/101, /api/candidates/1

Terminal 2 – the React app:

    cd careerconnect
    npm install
    npm run dev

Open http://localhost:3000 and go to **Jobs**. The header line shows "Source: Node.js API".
Stop the API and refresh to see the error state; start it again and press **Try again**.
