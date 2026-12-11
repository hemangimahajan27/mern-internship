# CareerConnect API (Day 11 – Node.js without Express)

The first backend foundation for CareerConnect, built with only Node.js built-in modules
(`http`, `fs/promises`, `path`, `url`). Tomorrow Express will replace the routing code in
`src/server.js`; the data files and utilities stay the same.

## Run

Requires Node.js 20.6 or newer (the `.env` file is loaded with Node's own `--env-file` flag,
so there are no dependencies to install).

    npm start          # or: npm run dev   (restarts when files change)

Server: http://localhost:5000

## Endpoints

| Method | URL | Result |
| --- | --- | --- |
| GET | `/api/status` | Service status |
| GET | `/api/jobs` | All jobs |
| GET | `/api/jobs/:id` | One job (404 if missing, 400 if the id isn't a number) |
| GET | `/api/candidates` | All candidates |
| GET | `/api/candidates/:id` | One candidate |
| any other | | `404 { "success": false, "message": "Route not found" }` |

## Test with curl

    curl http://localhost:5000/api/status
    curl http://localhost:5000/api/jobs
    curl http://localhost:5000/api/jobs/101
    curl http://localhost:5000/api/candidates/1
    curl -i http://localhost:5000/api/jobs/999      # 404
    curl -i http://localhost:5000/api/unknown       # 404

On Windows PowerShell use `curl.exe` instead of `curl`, or just open the URLs in the browser.

## Environment (.env)

    PORT=5000
    NODE_ENV=development
    CLIENT_URL=http://localhost:3000   # origin allowed by CORS (the React app)

If you open the React app at a different address (for example `127.0.0.1:3000`), put that
exact address in `CLIENT_URL` and restart the server.

## Structure

    src/
    ├── data/       jobs.json (11 jobs), candidates.json (17 candidates)
    ├── utils/      file.js (readJsonFile), response.js (sendJson)
    └── server.js   HTTP server, manual URL parsing, error handling
