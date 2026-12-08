
 // JavaScript Job Portal Data Processor

// 1. Job Listings Array (15 Fictional Jobs)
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

// 2. Display all open jobs
const openJobs = jobs.filter(job => job.status === "open");

console.log("===== OPEN JOBS =====");
console.log(openJobs);

// 3. Find a job using its ID
const jobById = jobs.find(job => job.id === 1);

console.log("\n===== JOB BY ID =====");
console.log(jobById);

// 4. Filter jobs by location
const puneJobs = jobs.filter(job => job.location === "Pune");

console.log("\n===== PUNE JOBS =====");
console.log(puneJobs);

// 5. Filter remote jobs
const remoteJobs = jobs.filter(job => job.mode === "Remote");

console.log("\n===== REMOTE JOBS =====");
console.log(remoteJobs);

// 6. Filter jobs based on minimum experience
const minimumExperience = 2;

const experienceJobs = jobs.filter(
    job => job.experience >= minimumExperience
);

console.log("\n===== JOBS REQUIRING MINIMUM 2 YEARS EXPERIENCE =====");
console.log(experienceJobs);

// 7. Filter jobs above a specified salary
const minimumSalary = 500000;

const highSalaryJobs = jobs.filter(
    job => job.salary > minimumSalary
);

console.log("\n===== JOBS ABOVE 500000 SALARY =====");
console.log(highSalaryJobs);

// 8. Find jobs requiring JavaScript
const javascriptJobs = jobs.filter(
    job => job.skills.includes("JavaScript")
);

console.log("\n===== JAVASCRIPT JOBS =====");
console.log(javascriptJobs);

// 9. Create an array containing only job titles
const jobTitles = jobs.map(job => job.title);

console.log("\n===== JOB TITLES =====");
console.log(jobTitles);

// 10. Create an array containing only company names
const companyNames = jobs.map(job => job.company);

console.log("\n===== COMPANY NAMES =====");
console.log(companyNames);

// 11. Display total number of jobs
const totalJobs = jobs.length;

console.log("\nTotal Number of Jobs:", totalJobs);

// 12. Display number of open jobs
const totalOpenJobs = openJobs.length;

console.log("Total Number of Open Jobs:", totalOpenJobs);
