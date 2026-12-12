# Day 13 – MongoDB

| Folder | What it is |
| --- | --- |
| `careerconnect-db/` | **New today:** the MongoDB database - seed data, queries, updates, deletes, indexes, quality checks, docs |
| `careerconnect-api/` | The Day 12 Express API (unchanged, still in-memory until Day 14) |
| `careerconnect/` | The cumulative React dashboard (unchanged, talks to the API) |

Start with `careerconnect-db/README.md`: install MongoDB + mongosh, then `npm run db:setup`.

To run the app as before (jobs and candidates from the in-memory API):

    cd careerconnect-api && npm install && npm start        # terminal 1
    cd careerconnect && npm install && npm run dev          # terminal 2
