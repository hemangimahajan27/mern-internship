
function DynamicJobList() {

    const jobs = [
        {
            id: 1,
            title: "Frontend Developer",
            company: "Tech Solutions",
            location: "Bangalore"
        },
        {
            id: 2,
            title: "MERN Stack Developer",
            company: "Digital Labs",
            location: "Pune"
        },
        {
            id: 3,
            title: "Backend Developer",
            company: "Software Hub",
            location: "Hyderabad"
        }
    ];

    return (
        <section className="dynamic-jobs">

            <h2>Available Jobs</h2>

            <div className="dynamic-job-container">

                {jobs.map((job) => (
                    <div className="dynamic-job-card" key={job.id}>

                        <h3>{job.title}</h3>

                        <p>Company: {job.company}</p>

                        <p>Location: {job.location}</p>

                    </div>
                ))}

            </div>

        </section>
    );
}

export default DynamicJobList;
