import JobCard from "../components/JobCard.jsx";
import jobs from "../data/jobs.js";

export default function Jobs() {
  return (
    <section>
      <h1>Jobs</h1>
      <div className="grid">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
    </section>
  );
}
