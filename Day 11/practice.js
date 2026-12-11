// Practical Exercise — Node.js Basics
const appName = "CareerConnect";

console.log("Application name:", appName);
console.log("Node.js version:", process.version);
console.log("Platform:", process.platform);

const jobs = [
  { id: 101, title: "MERN Stack Developer", location: "Bangalore" },
  { id: 102, title: "Frontend Developer", location: "Pune" },
  { id: 103, title: "Backend Developer", location: "Mumbai" },
  { id: 104, title: "UI/UX Designer", location: "Remote" },
  { id: 105, title: "DevOps Engineer", location: "Hyderabad" },
  { id: 106, title: "QA Engineer", location: "Chennai" },
];

// map: turn each job object into just its title
const titles = jobs.map((job) => job.title);
console.log("\nJob titles:");
titles.forEach((title) => console.log(" -", title));

// filter: keep only developer jobs
const developerJobs = jobs.filter((job) => job.title.toLowerCase().includes("developer"));
console.log("\nDeveloper jobs:");
developerJobs.forEach((job) => console.log(" -", job.title));

// a function that returns the number of jobs
function countJobs(jobList) {
  return jobList.length;
}

console.log("\nTotal jobs:", countJobs(jobs));
console.log("Developer jobs:", countJobs(developerJobs));
