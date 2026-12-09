import JobCard from "./JobCard";

const JobList = ({ jobs, onApply }) => (
  <section className="jobs-section" aria-labelledby="jobs-heading">
    <div className="section-heading">
      <div>
        <h2 id="jobs-heading">Latest Job Opportunities</h2>
        <p>Explore opportunities from top companies.</p>
      </div>
      <span>{jobs.length} Jobs Found</span>
    </div>
    {jobs.length > 0 ? (
      <div className="job-grid">
        {jobs.map((job) => <JobCard key={job.id} job={job} onApply={onApply} />)}
      </div>
    ) : (
      <div className="empty-state">No jobs found. Try another job title, company, location, or skill.</div>
    )}
  </section>
);
export default JobList;
