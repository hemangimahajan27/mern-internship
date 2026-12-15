# CareerConnect data model

Database `careerconnect`, five collections. MongoDB has no foreign keys; one document
*references* another by storing its `_id` (shown as `-> collection`).

```
companies ──< jobs ──< applications >── candidates
    └──────< users (recruiters)
```

| Collection | Key fields | References |
| --- | --- | --- |
| `companies` | name, industry, location, website, companySize, description, createdAt | |
| `users` | name, email (unique), role (`admin` / `recruiter`), isActive, createdAt | `companyId -> companies` |
| `jobs` | title, location, employmentType, experienceMin/Max, salaryMin/Max (INR per year), skills[], status (`Open` / `Closed`), postedAt, closedAt | `companyId -> companies` |
| `candidates` | name, email (unique), phone, location, experience (years), currentPosition, skills[], status, appliedAt, updatedAt | |
| `applications` | status, appliedAt, trackingCounter | `candidateId -> candidates`, `jobId -> jobs` |

Candidate / application status values: `Applied`, `Shortlisted`, `Interview`, `Rejected`, `Hired`.
Employment types: `Full-time`, `Part-time`, `Contract`, `Internship`.

## Design choices

- **Skills are arrays inside the document.** A skill list is small, always read together with the
  job or candidate, and `{ skills: "React" }` / `{ skills: { $all: [...] } }` search arrays directly.
- **Applications are their own collection.** A candidate can apply to many jobs and a job receives
  many applications, so the relationship lives in `applications` instead of being nested.
- **`candidates.status` is the candidate's current overall stage; `applications.status` is the stage
  for one specific job.** Keeping both is a simplification for this stage of the project.
- **Experience range is stored as two numbers** (`experienceMin`, `experienceMax`) and salary as two
  numbers in rupees per year, so range queries like `salaryMin > 500000` work. Text such as
  "2-4 years" cannot be compared.
- **Dates are real `Date` values** (`ISODate`), never strings, so they sort and compare correctly.
- **Seed data differs slightly from the Day 12 API data** (experience ranges, salary numbers, extra
  companies). Day 14 maps the API's fields onto this model.

## Indexes

| Index | Why |
| --- | --- |
| `candidates.email` (unique) | Emails identify people and must never repeat; the database enforces it. |
| `jobs.location` | "Jobs in Bangalore" is the most common job-board filter. |
| `applications.candidateId` | "All applications of this candidate" runs on every profile page; references are not indexed automatically. |
| `applications.jobId` | Counting / listing applications for one job. |
| `applications.{candidateId, jobId}` (unique) | A candidate can apply to a job only once. |
| `users.email` (unique) | Recruiter accounts must have distinct emails. |
