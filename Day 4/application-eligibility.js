
// Candidate Information
const candidate = {
    id: 1,
    name: "Rahul Kumar",
    experience: 2,
    skills: ["JavaScript", "React", "Node.js", "MongoDB"]
};

// Job Information
const job = {
    id: 101,
    title: "MERN Stack Developer",
    company: "Tech Solutions",
    requiredExperience: 1,
    requiredSkills: ["JavaScript", "React", "Node.js"],
    status: "open"
};

// Function to check application eligibility
function checkEligibility(candidate, job) {

    // Check whether the job is open
    if (job.status !== "open") {
        return "Candidate is not eligible: Job is closed.";
    }

    // Check candidate experience
    if (candidate.experience < job.requiredExperience) {
        return "Candidate is not eligible: Insufficient experience.";
    }

    // Check required skills
    const hasRequiredSkills = job.requiredSkills.every(skill =>
        candidate.skills.includes(skill)
    );

    if (!hasRequiredSkills) {
        return "Candidate is not eligible: Required skills are missing.";
    }

    return "Candidate is eligible to apply.";
}

// Function call
const result = checkEligibility(candidate, job);

// Display result
console.log("Candidate Name:", candidate.name);
console.log("Job Title:", job.title);
console.log("Required Experience:", job.requiredExperience);
console.log("Candidate Experience:", candidate.experience);
console.log("Required Skills:", job.requiredSkills);

console.log("------------------------------");
console.log(result);
