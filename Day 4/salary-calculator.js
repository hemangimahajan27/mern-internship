
// Function to calculate total monthly salary
function calculateSalary(basic, house, transport, other) {
    return basic + house + transport + other;
}

// Calculate monthly salary
const total = calculateSalary(30000, 5000, 3000, 2000);

// Calculate annual salary
const annualSalary = total * 12;

// Display salary details
console.log("Basic Salary: 30000");
console.log("House Allowance: 5000");
console.log("Transport Allowance: 3000");
console.log("Other Allowance: 2000");

console.log("-------------------------");
console.log("Total Monthly Salary:", total);
console.log("Annual Salary:", annualSalary);
