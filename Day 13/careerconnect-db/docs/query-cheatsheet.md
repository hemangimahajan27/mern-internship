# mongosh cheat sheet (operators used in this project)

| Goal | Example |
| --- | --- |
| Equals | `{ status: "Open" }` |
| Greater / less than | `{ experience: { $gt: 3 } }`, `$gte`, `$lt`, `$lte` |
| One of several values | `{ location: { $in: ["Bangalore", "Delhi"] } }` |
| Either condition | `{ $or: [{ location: "Pune" }, { salaryMin: { $gt: 1000000 } }] }` |
| Array contains a value | `{ skills: "React" }` |
| Array contains all values | `{ skills: { $all: ["React", "Node.js"] } }` |
| Count | `db.jobs.countDocuments({ status: "Open" })` |
| Sort + limit | `.sort({ experience: -1 }).limit(5)` |
| Only some fields | `.find({}, { name: 1, status: 1, _id: 0 })` |
| Dates | `{ appliedAt: { $gt: ISODate("2026-11-15") } }` |
| Field missing / wrong type | `{ email: { $exists: false } }`, `{ experience: { $not: { $type: "number" } } }` |
| Change fields | `updateOne(filter, { $set: { status: "Interview" } })` |
| Add to array without duplicates | `{ $addToSet: { skills: "TypeScript" } }` |
| Add to a number | `{ $inc: { trackingCounter: 1 } }` |
| Set a field to "now" | `{ $currentDate: { updatedAt: true } }` |
| Delete | `deleteOne(filter)`, `deleteMany(filter)` - preview the filter with `find(filter)` first |
