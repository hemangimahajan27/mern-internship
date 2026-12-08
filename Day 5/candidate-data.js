
const candidates = [
    {
        id: 1,
        name: "Amit Sharma",
        email: "amit@example.com",
        position: "Frontend Developer",
        experience: 2,
        skills: ["HTML", "CSS", "JavaScript"],
        status: "Shortlisted"
    },
    {
        id: 2,
        name: "Priya Singh",
        email: "priya@example.com",
        position: "Data Analyst",
        experience: 3,
        skills: ["Excel", "SQL", "Python"],
        status: "Applied"
    },
    {
        id: 3,
        name: "Rahul Kumar",
        email: "rahul@example.com",
        position: "MERN Developer",
        experience: 4,
        skills: ["JavaScript", "React", "Node.js", "MongoDB"],
        status: "Shortlisted"
    },
    {
        id: 4,
        name: "Neha Verma",
        email: "neha@example.com",
        position: "Backend Developer",
        experience: 5,
        skills: ["Node.js", "Express", "MongoDB"],
        status: "Rejected"
    },
    {
        id: 5,
        name: "Vikash Singh",
        email: "vikash@example.com",
        position: "React Developer",
        experience: 2,
        skills: ["JavaScript", "React"],
        status: "Applied"
    }
];

// 1. Create an array containing only candidate names
const candidateNames = candidates.map(candidate => candidate.name);
console.log("Candidate Names:", candidateNames);

// 2. Create an array containing only candidate email addresses
const candidateEmails = candidates.map(candidate => candidate.email);
console.log("\nCandidate Emails:", candidateEmails);

// 3. Filter all shortlisted candidates
const shortlistedCandidates = candidates.filter(
    candidate => candidate.status === "Shortlisted"
);
console.log("\nShortlisted Candidates:", shortlistedCandidates);

// 4. Filter candidates with at least three years of experience
const experiencedCandidates = candidates.filter(
    candidate => candidate.experience >= 3
);
console.log("\nCandidates with 3+ Years Experience:", experiencedCandidates);

// 5. Find the candidate with ID 3
const candidateById = candidates.find(candidate => candidate.id === 3);
console.log("\nCandidate with ID 3:", candidateById);

// 6. Check whether any candidate has more than five years of experience
const hasMoreThanFiveYears = candidates.some(
    candidate => candidate.experience > 5
);
console.log("\nAny Candidate with More than 5 Years Experience:", hasMoreThanFiveYears);

// 7. Check whether all candidates have at least one skill
const allHaveSkills = candidates.every(
    candidate => candidate.skills.length > 0
);
console.log("\nAll Candidates Have at Least One Skill:", allHaveSkills);

// 8. Create a list of all unique skills
const uniqueSkills = [...new Set(
    candidates.flatMap(candidate => candidate.skills)
)];
console.log("\nUnique Skills:", uniqueSkills);

// 9. Create a new array with an isExperienced property
const candidatesWithExperience = candidates.map(candidate => ({
    ...candidate,
    isExperienced: candidate.experience >= 3
}));
console.log("\nCandidates with isExperienced Property:", candidatesWithExperience);

// 10. Use destructuring to extract name, email, and position
const { name, email, position } = candidates[0];

console.log("\nDestructured Candidate Details:");
console.log("Name:", name);
console.log("Email:", email);
console.log("Position:", position);

// 11. Use template literals to create a candidate summary
const candidateSummary = `Candidate ${name} has applied for the ${position} position. Contact: ${email}.`;

console.log("\nCandidate Summary:");
console.log(candidateSummary);

// 12. Use optional chaining when accessing candidate information
const selectedCandidate = candidates.find(candidate => candidate.id === 10);

console.log("\nOptional Chaining Example:");
console.log("Candidate Name:", selectedCandidate?.name);
console.log("Candidate Email:", selectedCandidate?.email);
console.log("Candidate First Skill:", selectedCandidate?.skills?.[0] ?? "No skill information available");
