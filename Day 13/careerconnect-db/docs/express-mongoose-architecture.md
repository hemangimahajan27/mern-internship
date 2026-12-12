# From the in-memory API (Day 12) to MongoDB (Day 14)

## Day 12 – temporary storage

```
Request -> Express route -> Controller -> Service -> in-memory array
```

`services/jobService.js` and `services/candidateService.js` keep jobs and candidates in JavaScript
arrays. Restart the server and every change is lost.

## Day 14 – the target

```
Request -> Express route -> Controller -> Service -> Mongoose model -> MongoDB
```

| Layer | Responsibility | Changes on Day 14? |
| --- | --- | --- |
| Routes | URL + HTTP method -> controller | No |
| Controllers | read the request, validate, send the response | Small: ids become ObjectIds, async/await |
| Services | the data operations | **Rewritten**: array code becomes Mongoose calls |
| Models (new) | describe a collection: fields, types, rules | **New** |
| `config/db.js` (new) | connect with `mongoose.connect(process.env.MONGODB_URI)` | **New** |
| MongoDB | stores the documents | Seeded today |

## How the pieces translate

| Today (Day 12 service) | Tomorrow (Mongoose) | mongosh equivalent (this week) |
| --- | --- | --- |
| `jobs.filter(...)` | `Job.find({ location: "Bangalore" })` | `db.jobs.find({ location: "Bangalore" })` |
| `jobs.find(j => j.id === id)` | `Job.findById(id)` | `db.jobs.findOne({ _id: id })` |
| `[...jobs, newJob]` | `Job.create(data)` | `db.jobs.insertOne(data)` |
| `{ ...existing, ...changes }` | `Job.findByIdAndUpdate(id, changes, { new: true })` | `db.jobs.updateOne({ _id: id }, { $set: changes })` |
| `jobs.filter(j => j.id !== id)` | `Job.findByIdAndDelete(id)` | `db.jobs.deleteOne({ _id: id })` |
| `validators/*.js` | schema rules + keep the request validators | the quality checks in `08-data-quality-checks.js` |

Things that change for the React app and the API:

- `id: 101` becomes `_id: "6761..."` (a 24-character ObjectId string). Mongoose can expose it as `id`.
- Every service function becomes `async`; controllers already use `asyncHandler`, so errors still
  reach the central error handler.
- `companyId` is a reference. The API can return the company name with `.populate("companyId")`.
- Connection settings go in `.env`: `MONGODB_URI=mongodb://localhost:27017/careerconnect`.
