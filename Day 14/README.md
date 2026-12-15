# Day 14 - MongoDB + Mongoose integration

| Folder | What it is |
| --- | --- |
| `careerconnect-api/` | **Updated today:** the Express API now stores everything in MongoDB through Mongoose (4 models, 4 resources) |
| `careerconnect/` | **Updated today:** the cumulative React dashboard, adapted to the database-backed API (pagination, populated data, ObjectIds) |
| `careerconnect-db/` | The Day 13 database scripts (mongosh), unchanged |

## Run everything

1. Start MongoDB (installation steps in `careerconnect-db/README.md`).
2. API (terminal 1):

        cd careerconnect-api
        npm install
        npm run seed
        npm start

3. React app (terminal 2):

        cd careerconnect
        npm install
        npm run dev

4. Check the API: `cd careerconnect-api && npm run test:api`

Two ways to load the same development data: `npm run seed` (Node + Mongoose, used by the API) or
`npm run db:setup` in `careerconnect-db` (mongosh scripts from Day 13). Either one resets the shared
`careerconnect` database; use whichever you prefer, not both at once.
