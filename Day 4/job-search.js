
// Job Listings
const jobs = [
    {
        id: 1,
        title: "MERN Stack Developer",
        company: "Tech Solutions",
        location: "Pune",
        salary: 600000
    },
    {
        id: 2,
        title: "Python Developer",
        company: "CodeWorks",
        location: "Mumbai",
        salary: 450000
    },
    {
        id: 3,
        title: "Frontend Developer",
        company: "WebTech",
        location: "Pune",
        salary: 300000
    },
    {
        id: 4,
        title: "Backend Developer",
        company: "SoftTech",
        location: "Bangalore",
        salary: 700000
    },
    {
        id: 5,
        title: "React Developer",
        company: "Digital Solutions",
        location: "Hyderabad",
        salary: 500000
    },
    {
        id: 6,
        title: "Node.js Developer",
        company: "InnovateTech",
        location: "Pune",
        salary: 650000
    },
    {
        id: 7,
        title: "Full Stack Developer",
        company: "NextGen",
        location: "Delhi",
        salary: 550000
    },
    {
        id: 8,
        title: "Java Developer",
        company: "Bright Systems",
        location: "Mumbai",
        salary: 800000
    },
    {
        id: 9,
        title: "UI Developer",
        company: "Creative Minds",
        location: "Pune",
        salary: 350000
    },
    {
        id: 10,
        title: "Software Developer",
        company: "SmartTech",
        location: "Chennai",
        salary: 600000
    }
];

// Function to search jobs by title
function searchJobs(jobs, keyword) {
    return jobs.filter(job =>
        job.title.toLowerCase().includes(keyword.toLowerCase())
    );
}

// Search using different keywords
const developerJobs = searchJobs(jobs, "developer");

console.log("Jobs containing 'developer':");
console.log(developerJobs);

// Search for Python jobs
const pythonJobs = searchJobs(jobs, "python");

console.log("\nJobs containing 'python':");
console.log(pythonJobs);

// Search for React jobs
const reactJobs = searchJobs(jobs, "react");

console.log("\nJobs containing 'react':");
console.log(reactJobs);

// Search for MERN jobs
const mernJobs = searchJobs(jobs, "mern");

console.log("\nJobs containing 'mern':");
console.log(mernJobs);
