
// Create candidate object
const candidate = {
    name: "Rahul Kumar",
    age: 22,
    experience: 2,
    skills: ["JavaScript", "React", "Node.js"]
};

// Check candidate eligibility
if (
    candidate.age >= 18 &&
    candidate.experience >= 1 &&
    candidate.skills.includes("JavaScript")
) {
    console.log("Candidate is eligible");
} else {
    console.log("Candidate is not eligible");
}
