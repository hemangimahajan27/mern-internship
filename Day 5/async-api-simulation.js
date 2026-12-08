
const getCandidates = () => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            resolve([
                {
                    name: "Amit",
                    position: "Frontend Developer"
                },
                {
                    name: "Priya",
                    position: "Data Analyst"
                }
            ]);
        }, 1500);
    });
};

// Async function to fetch candidates
async function displayCandidates() {
    try {
        // Wait for the Promise to resolve
        const candidates = await getCandidates();

        // Print all candidates
        console.log("All Candidates:");
        console.log(candidates);

        // Extract candidate names
        const candidateNames = candidates.map(candidate => candidate.name);

        console.log("\nCandidate Names:");
        console.log(candidateNames);

        // Display formatted message for each candidate
        console.log("\nCandidate Details:");

        candidates.forEach(candidate => {
            console.log(
                `${candidate.name} has applied for the ${candidate.position} position.`
            );
        });

    } catch (error) {
        console.log("Error fetching candidates:", error.message);
    }
}

// Call the async function
displayCandidates();
