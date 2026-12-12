# CareerConnect MongoDB Database (Day 13)

The persistent data layer for CareerConnect: five collections, realistic seed data, every query,
update and delete from the exercises, indexes and data-quality checks. Everything is a plain
`mongosh` script, so you can read it, run it, and copy lines into the shell.

| Seed data | Count |
| --- | --- |
| companies | 6 |
| users (recruiters) | 6 |
| jobs | 17 (15 open, 2 closed) |
| candidates | 28 (Applied 7, Shortlisted 6, Interview 6, Rejected 4, Hired 5) |
| applications | 35 (all reference existing candidates and jobs) |

## 1. Install what you need

1. **MongoDB Community Server** (runs the database): https://www.mongodb.com/try/download/community
   On Windows choose the MSI installer and keep "Install MongoDB as a Service" ticked, so it is
   already running on `localhost:27017`.
2. **mongosh** (the shell the scripts use): https://www.mongodb.com/try/download/shell
3. Optional: **MongoDB Compass** (a visual browser for the data) is included in the Windows installer.
4. Check it works:

        mongosh --eval "db.runCommand({ ping: 1 })"

Using MongoDB Atlas instead? Put your connection string in place of
`mongodb://localhost:27017/careerconnect` in the `scripts` section of `package.json`.

## 2. Run the scripts (from this folder)

First-time setup (creates collections, loads the seed data, creates indexes):

    npm run db:setup

Then, in any order:

| Command | Script | What it does |
| --- | --- | --- |
| `npm run db:practical` | `03-practical-queries.js` | Practical exercises: 7 job queries and 9 candidate queries |
| `npm run db:queries` | `04-project-queries.js` | The 12 business questions + a `$lookup` bonus |
| `npm run db:updates` | `05-updates.js` | Shortlisted -> Interview, the pipeline moves, close a job, add a skill, `$inc` a counter, each verified |
| `npm run db:deletes` | `06-deletes.js` | Creates `[TEST]` data, `deleteOne`, `deleteMany`, proves real data is unchanged |
| `npm run db:indexes` | `07-indexes.js` | Creates the indexes, explains why, shows query plans, tests the unique index |
| `npm run db:quality` | `08-data-quality-checks.js` | 13 data-quality checks |
| `npm run db:quality-demo` | `09-data-quality-demo.js` | Inserts bad test data to show the checks catching it, then cleans up |

Or without npm: `mongosh "mongodb://localhost:27017/careerconnect" --file scripts/04-project-queries.js`

Good to know:

- `02-seed-data.js` **drops and rebuilds** the five collections (development data only). Running
  `npm run db:setup` again resets everything, including the changes made by `05-updates.js`.
- Run the queries (`03`, `04`) **before** the updates (`05`) if you want the numbers in `docs/` and your notes
  to match; after the updates, statuses and counts have moved.
- `05` changes statuses with guarded filters, so a second run moves nobody twice.
- `06` and `09` mark everything they insert with `isTestData: true`, preview each delete with `find()`
  first and stop if the filter would touch anything else.

## 3. Documentation

- `docs/data-model.md` - collections, fields, relationships, design choices, index reasons
- `docs/query-cheatsheet.md` - the operators used in these scripts
- `docs/express-mongoose-architecture.md` - how the Day 12 API (Express -> Controller -> Service -> array)
  becomes Express -> Controller -> Service -> Mongoose -> MongoDB tomorrow

## Where is the rest of CareerConnect?

`../careerconnect-api` and `../careerconnect` are the Day 12 Express API and React dashboard,
unchanged. They still use in-memory data; Day 14 connects the API to this database with Mongoose.
