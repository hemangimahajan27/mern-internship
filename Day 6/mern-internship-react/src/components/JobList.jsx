
import JobCard from './JobCard';

function JobList() {

    const jobs = [
        {
            id: 1,
            title: "Frontend Developer",
            company: "Tech Solutions",
            location: "Pune",
            type: "Full Time",
            salary: "₹3 - 5 LPA",
            skills: ["React", "JavaScript", "CSS"]
        },
        {
            id: 2,
            title: "MERN Stack Developer",
            company: "Digital Labs",
            location: "Mumbai",
            type: "Full Time",
            salary: "₹4 - 7 LPA",
            skills: ["MongoDB", "Express", "React"]
        },
        {
            id: 3,
            title: "Python Developer",
            company: "CodeWorks",
            location: "Bangalore",
            type: "Internship",
            salary: "₹15,000/month",
            skills: ["Python", "Django", "MySQL"]
        },
        {
            id: 4,
            title: "Backend Developer",
            company: "Software Hub",
            location: "Hyderabad",
            type: "Full Time",
            salary: "₹5 - 8 LPA",
            skills: ["Node.js", "Express", "SQL"]
        },
        {
            id: 5,
            title: "UI/UX Designer",
            company: "Creative Studio",
            location: "Pune",
            type: "Part Time",
            salary: "₹2 - 4 LPA",
            skills: ["Figma", "UI Design", "Prototyping"]
        },
        {
            id: 6,
            title: "Full Stack Developer",
            company: "Innovation Tech",
            location: "Remote",
            type: "Remote",
            salary: "₹5 - 9 LPA",
            skills: ["React", "Node.js", "MongoDB"]
        }
    ];

    return (
        <section className="job-list-section" id="jobs">

            <div className="section-heading">
                <span>CAREER OPPORTUNITIES</span>
                <h2>Explore Latest Jobs</h2>
                <p>
                    Find exciting opportunities from companies
                    looking for talented professionals.
                </p>
            </div>

            <div className="job-list-container">

                {jobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                ))}

            </div>

        </section>
    );
}

export default JobList;
