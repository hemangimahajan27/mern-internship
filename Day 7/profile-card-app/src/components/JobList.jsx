
import JobCard from "./JobCard";

const jobs = [
    {
        id: 1,
        title: "MERN Stack Developer",
        company: "Tech Solutions",
        location: "Pune",
        salary: "3-5 LPA",
        experience: "0-1 Years",
        employmentType: "Full Time",
        skills: ["React", "Node.js", "MongoDB"],
        featured: true
    },
    {
        id: 2,
        title: "Frontend Developer",
        company: "Web Innovators",
        location: "Mumbai",
        salary: "3-4 LPA",
        experience: "Fresher",
        employmentType: "Full Time",
        skills: ["HTML", "CSS", "JavaScript"],
        featured: false
    },
    {
        id: 3,
        title: "Python Developer",
        company: "CodeCraft",
        location: "Pune",
        salary: "3-6 LPA",
        experience: "0-1 Years",
        employmentType: "Full Time",
        skills: ["Python", "Django", "MySQL"],
        featured: true
    },
    {
        id: 4,
        title: "React Developer",
        company: "Digital World",
        location: "Bangalore",
        salary: "4-6 LPA",
        experience: "1-2 Years",
        employmentType: "Full Time",
        skills: ["React", "Redux", "JavaScript"],
        featured: false
    },
    {
        id: 5,
        title: "Backend Developer",
        company: "SoftTech",
        location: "Hyderabad",
        salary: "3-5 LPA",
        experience: "0-1 Years",
        employmentType: "Full Time",
        skills: ["Node.js", "Express", "MongoDB"],
        featured: false
    },
    {
        id: 6,
        title: "Java Developer",
        company: "Enterprise Apps",
        location: "Chennai",
        salary: "4-7 LPA",
        experience: "1-2 Years",
        employmentType: "Full Time",
        skills: ["Java", "Spring Boot", "SQL"],
        featured: true
    },
    {
        id: 7,
        title: "Full Stack Developer Intern",
        company: "Startup Hub",
        location: "Pune",
        salary: "10,000-15,000/month",
        experience: "Fresher",
        employmentType: "Internship",
        skills: ["React", "Node.js", "HTML", "CSS"],
        featured: false
    },
    {
        id: 8,
        title: "UI Developer",
        company: "Creative Minds",
        location: "Delhi",
        salary: "3-4 LPA",
        experience: "0-1 Years",
        employmentType: "Full Time",
        skills: ["HTML", "CSS", "Bootstrap"],
        featured: false
    }
];

function JobList() {
    return (
        <div className="job-list">
            <h1>Latest Job Openings</h1>

            <div className="jobs-container">
                {jobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                ))}
            </div>
        </div>
    );
}

export default JobList;
