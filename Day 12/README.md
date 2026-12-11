# Day 12 – Express.js REST API

| Folder | What it is |
| --- | --- |
| `careerconnect-api/` | Project 3: Job Portal REST API (Express, in-memory data) |
| `careerconnect/` | The cumulative React dashboard, now using the API for jobs and candidates |

## Run

Terminal 1 – API (http://localhost:5000):

    cd careerconnect-api
    npm install
    npm start

Terminal 2 – React app (http://localhost:3000):

    cd careerconnect
    npm install
    npm run dev

## Test the API

With the API running:

    cd careerconnect-api
    npm run test:api      # 37 automated checks covering every endpoint and error case

Or open `careerconnect-api/requests.http` in VS Code (REST Client extension).
See `careerconnect-api/README.md` for endpoints, validation rules and the architecture.
