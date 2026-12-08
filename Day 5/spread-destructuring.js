
const user = {
    name: "Rohit",
    email: "rohit@example.com",
    role: "Developer",
    skills: ["JavaScript", "React"]
};

// Create a new user object using the spread operator
const updatedUser = {
    ...user,
    role: "MERN Stack Developer",
    skills: [...user.skills, "Node.js", "Express", "MongoDB"]
};

// Display original user
console.log("Original User:");
console.log(user);

// Display updated user
console.log("\nUpdated User:");
console.log(updatedUser);

// Check whether original object remains unchanged
console.log("\nOriginal Role:", user.role);
console.log("Original Skills:", user.skills);
