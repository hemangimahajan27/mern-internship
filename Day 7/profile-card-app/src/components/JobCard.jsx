
function JobCard({ job }) {
    return (
        <div className="job-card">
            {job.featured && (
                <span className="featured">Featured Job</span>
            )}

            <h2>{job.title}</h2>
            <h3>{job.company}</h3>

            <p><strong>Location:</strong> {job.location}</p>
            <p><strong>Salary:</strong> {job.salary}</p>
            <p><strong>Experience:</strong> {job.experience}</p>
            <p><strong>Employment Type:</strong> {job.employmentType}</p>

            <div>
                <strong>Skills:</strong>
                <ul>
                    {job.skills.map((skill, index) => (
                        <li key={index}>{skill}</li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

export default JobCard;
