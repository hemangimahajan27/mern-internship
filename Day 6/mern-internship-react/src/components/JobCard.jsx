
function JobCard({ job }) {
    return (
        <div className="job-card">

            <div className="job-card-top">
                <div className="company-icon">
                    {job.company.charAt(0)}
                </div>

                <span className="job-type">
                    {job.type}
                </span>
            </div>

            <h3>{job.title}</h3>

            <p className="job-company">{job.company}</p>

            <p className="job-location">
                📍 {job.location}
            </p>

            <p className="job-salary">
                {job.salary}
            </p>

            <div className="job-skills">
                {job.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                ))}
            </div>

            <button className="job-apply-btn">
                Apply Now
            </button>

        </div>
    );
}

export default JobCard;
