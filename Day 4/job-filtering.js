
// Array containing 10 fictional jobs
const jobs = [
    {
        title: "MERN Stack Developer",
        company: "Tech Solutions",
        location: "Pune",
        experience: 1,
        workMode: "Remote",
        salary: 40000
    },
    {
        title: "Python Developer",
        company: "CodeWorks",
        location: "Mumbai",
        experience: 2,
        workMode: "Office",
        salary: 35000
    },
    {
        title: "Frontend Developer",
        company: "WebTech",
        location: "Pune",
        experience: 0,
        workMode: "Hybrid",
        salary: 30000
    },
    {
        title: "Backend Developer",
        company: "SoftTech",
        location: "Bangalore",
        experience: 3,
        workMode: "Remote",
        salary: 60000
    },
    {
        title: "React Developer",
        company: "Digital Solutions",
        location: "Hyderabad",
        experience: 1,
        workMode: "Office",
        salary: 45000
    },
    {
        title: "Node.js Developer",
        company: "InnovateTech",
        location: "Pune",
        experience: 2,
        workMode: "Remote",
        salary: 50000
    },
    {
        title: "Full Stack Developer",
        company: "NextGen",
        location: "Delhi",
        experience: 1,
        workMode: "Hybrid",
        salary: 55000
    },
    {
        title: "Java Developer",
        company: "Bright Systems",
        location: "Mumbai",
        experience: 4,
        workMode: "Office",
        salary: 65000
    },
    {
        title: "UI Developer",
        company: "Creative Minds",
        location: "Pune",
        experience: 0,
        workMode: "Remote",
        salary: 32000
    },
    {
        title: "Software Developer",
        company: "SmartTech",
        location: "Chennai",
        experience: 2,
        workMode: "Hybrid",
        salary: 48000
    }
];

// 1. Filter remote jobs
const remoteJobs = jobs.filter(job => job.workMode === "Remote");

console.log("Remote Jobs:");
console.log(remoteJobs);

// 2. Filter jobs requiring less than 2 years of experience
const fresherJobs = jobs.filter(job => job.experience < 2);

console.log("\nJobs Requiring Less Than 2 Years Experience:");
console.log(fresherJobs);

// 3. Filter jobs with salary above 40000
const highSalaryJobs = jobs.filter(job => job.salary > 40000);

console.log("\nJobs With Salary Above 40000:");
console.log(highSalaryJobs);

// 4. Find one specific job
const specificJob = jobs.find(job => job.title === "Python Developer");

console.log("\nSpecific Job:");
console.log(specificJob);
