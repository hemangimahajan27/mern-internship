
// Job Listings
const jobs = [
    {
        id: 1,
        title: "MERN Stack Developer",
        company: "Tech Solutions",
        location: "Pune",
        mode: "Hybrid",
        experience: 2,
        salary: 600000,
        skills: ["JavaScript", "React", "Node.js"],
        status: "open"
    },
    {
        id: 2,
        title: "Python Developer",
        company: "CodeWorks",
        location: "Mumbai",
        mode: "Remote",
        experience: 1,
        salary: 450000,
        skills: ["Python", "Django", "SQL"],
        status: "open"
    },
    {
        id: 3,
        title: "Frontend Developer",
        company: "WebTech",
        location: "Pune",
        mode: "Office",
        experience: 0,
        salary: 300000,
        skills: ["HTML", "CSS", "JavaScript"],
        status: "open"
    },
    {
        id: 4,
        title: "Backend Developer",
        company: "SoftTech",
        location: "Bangalore",
        mode: "Remote",
        experience: 3,
        salary: 700000,
        skills: ["Node.js", "Express", "MongoDB"],
        status: "open"
    },
    {
        id: 5,
        title: "React Developer",
        company: "Digital Solutions",
        location: "Hyderabad",
        mode: "Hybrid",
        experience: 1,
        salary: 500000,
        skills: ["React", "JavaScript", "CSS"],
        status: "closed"
    },
    {
        id: 6,
        title: "Node.js Developer",
        company: "InnovateTech",
        location: "Pune",
        mode: "Remote",
        experience: 2,
        salary: 650000,
        skills: ["Node.js", "JavaScript", "Express"],
        status: "open"
    },
    {
        id: 7,
        title: "Full Stack Developer",
        company: "NextGen",
        location: "Delhi",
        mode: "Hybrid",
        experience: 1,
        salary: 550000,
        skills: ["JavaScript", "React", "MongoDB"],
        status: "open"
    },
    {
        id: 8,
        title: "Java Developer",
        company: "Bright Systems",
        location: "Mumbai",
        mode: "Office",
        experience: 4,
        salary: 800000,
        skills: ["Java", "Spring Boot", "SQL"],
        status: "closed"
    },
    {
        id: 9,
        title: "UI Developer",
        company: "Creative Minds",
        location: "Pune",
        mode: "Remote",
        experience: 0,
        salary: 350000,
        skills: ["HTML", "CSS", "JavaScript"],
        status: "open"
    },
    {
        id: 10,
        title: "Software Developer",
        company: "SmartTech",
        location: "Chennai",
        mode: "Hybrid",
        experience: 2,
        salary: 600000,
        skills: ["Python", "Java", "SQL"],
        status: "open"
    },
    {
        id: 11,
        title: "Angular Developer",
        company: "AppWorks",
        location: "Bangalore",
        mode: "Remote",
        experience: 3,
        salary: 750000,
        skills: ["Angular", "TypeScript", "JavaScript"],
        status: "open"
    },
    {
        id: 12,
        title: "PHP Developer",
        company: "WebCraft",
        location: "Hyderabad",
        mode: "Office",
        experience: 2,
        salary: 480000,
        skills: ["PHP", "Laravel", "MySQL"],
        status: "closed"
    },
    {
        id: 13,
        title: "Python Full Stack Developer",
        company: "DataTech",
        location: "Pune",
        mode: "Hybrid",
        experience: 1,
        salary: 500000,
        skills: ["Python", "Django", "JavaScript"],
        status: "open"
    },
    {
        id: 14,
        title: "DevOps Engineer",
        company: "Cloud Systems",
        location: "Mumbai",
        mode: "Remote",
        experience: 4,
        salary: 900000,
        skills: ["AWS", "Docker", "Linux"],
        status: "open"
    },
    {
        id: 15,
        title: "Junior Web Developer",
        company: "StartUp Hub",
        location: "Pune",
        mode: "Office",
        experience: 0,
        salary: 280000,
        skills: ["HTML", "CSS", "JavaScript"],
        status: "closed"
    }
];

// Calculate Dashboard Statistics
const statistics = {
    // Total jobs
    totalJobs: jobs.length,

    // Jobs by status
    openJobs: jobs.filter(job => job.status === "open").length,
    closedJobs: jobs.filter(job => job.status === "closed").length,

    // Jobs by work mode
    remoteJobs: jobs.filter(job => job.mode === "Remote").length,
    hybridJobs: jobs.filter(job => job.mode === "Hybrid").length,
    officeJobs: jobs.filter(job => job.mode === "Office").length,

    // Jobs by required skills
    javascriptJobs: jobs.filter(job =>
        job.skills.includes("JavaScript")
    ).length,

    reactJobs: jobs.filter(job =>
        job.skills.includes("React")
    ).length,

    nodeJsJobs: jobs.filter(job =>
        job.skills.includes("Node.js")
    ).length
};

// Display Dashboard Statistics
console.log("========== JOB PORTAL DASHBOARD ==========");

console.log("Total Jobs:", statistics.totalJobs);
console.log("Open Jobs:", statistics.openJobs);
console.log("Closed Jobs:", statistics.closedJobs);

console.log("------------------------------------------");

console.log("Remote Jobs:", statistics.remoteJobs);
console.log("Hybrid Jobs:", statistics.hybridJobs);
console.log("Office Jobs:", statistics.officeJobs);

console.log("------------------------------------------");

console.log("JavaScript Jobs:", statistics.javascriptJobs);
console.log("React Jobs:", statistics.reactJobs);
console.log("Node.js Jobs:", statistics.nodeJsJobs);

console.log("==========================================");

// Display complete statistics object
console.log("\nComplete Statistics Object:");
console.log(statistics);
