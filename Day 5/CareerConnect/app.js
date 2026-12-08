
// app.js

// Import service functions
const {
    getCandidates,
    getCandidateById
} = require("./candidateService");

// Main asynchronous application
const startApplication = async () => {
    try {
        console.log("====================================");
        console.log("CAREERCONNECT CANDIDATE SERVICE");
        console.log("====================================");

        // 1. Retrieve all candidates
        console.log("\nFetching candidates from service...");

        const candidates = await getCandidates();

        console.log("\nAll Candidates:");

        candidates.forEach(({ id, name, position, status }) => {
            console.log(
                `${id}. ${name} | ${position} | ${status}`
            );
        });

        // 2. Display candidate names
        const candidateNames = candidates.map(
            candidate => candidate.name
        );

        console.log("\nCandidate Names:");
        console.log(candidateNames);

        // 3. Display shortlisted candidates
        const shortlisted = candidates.filter(
            candidate => candidate.status === "Shortlisted"
        );

        console.log("\nShortlisted Candidates:");

        shortlisted.forEach(candidate => {
            console.log(candidate.name);
        });

        // 4. Calculate average experience
        const totalExperience = candidates.reduce(
            (total, candidate) => total + candidate.experience,
            0
        );

        const averageExperience = (
            totalExperience / candidates.length
        ).toFixed(2);

        console.log("\nAverage Candidate Experience:", averageExperience, "years");

        // 5. Retrieve one candidate by ID
        console.log("\nFetching Candidate with ID 3...");

        const candidate = await getCandidateById(3);

        console.log("\nCandidate Details:");
        console.log("Name:", candidate.name);
        console.log("Email:", candidate.email);
        console.log("Position:", candidate.position);
        console.log("Experience:", candidate.experience, "years");
        console.log("Location:", candidate.location);
        console.log("Skills:", candidate.skills.join(", "));
        console.log("Status:", candidate.status);

        // 6. Display formatted candidate summary
        const { name, position, location, experience } = candidate;

        const summary = `${name} is a ${position} with ${experience} years of experience from ${location}.`;

        console.log("\nCandidate Summary:");
        console.log(summary);

    } catch (error) {
        console.log("\nError:", error.message);
    }
};

// Start the application
startApplication();
