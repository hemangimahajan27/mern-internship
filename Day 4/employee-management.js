
// Employee Management Data
const employees = [
    {
        id: 1,
        name: "Rahul Kumar",
        department: "IT",
        position: "MERN Developer",
        salary: 40000,
        experience: 2,
        status: "Active"
    },
    {
        id: 2,
        name: "Priya Sharma",
        department: "HR",
        position: "HR Executive",
        salary: 30000,
        experience: 3,
        status: "Active"
    },
    {
        id: 3,
        name: "Amit Patil",
        department: "IT",
        position: "Python Developer",
        salary: 45000,
        experience: 3,
        status: "Active"
    },
    {
        id: 4,
        name: "Sneha Joshi",
        department: "Finance",
        position: "Accountant",
        salary: 35000,
        experience: 2,
        status: "Inactive"
    },
    {
        id: 5,
        name: "Rohit Verma",
        department: "IT",
        position: "Frontend Developer",
        salary: 38000,
        experience: 1,
        status: "Active"
    },
    {
        id: 6,
        name: "Neha Singh",
        department: "Marketing",
        position: "Marketing Executive",
        salary: 32000,
        experience: 2,
        status: "Active"
    },
    {
        id: 7,
        name: "Karan Shah",
        department: "IT",
        position: "Backend Developer",
        salary: 55000,
        experience: 4,
        status: "Inactive"
    },
    {
        id: 8,
        name: "Pooja Deshmukh",
        department: "HR",
        position: "HR Manager",
        salary: 60000,
        experience: 5,
        status: "Active"
    },
    {
        id: 9,
        name: "Akash More",
        department: "Finance",
        position: "Finance Executive",
        salary: 42000,
        experience: 3,
        status: "Active"
    },
    {
        id: 10,
        name: "Anjali Gupta",
        department: "Marketing",
        position: "Digital Marketer",
        salary: 28000,
        experience: 1,
        status: "Inactive"
    }
];

// 1. Display all employees
console.log("All Employees:");
console.log(employees);

// 2. Find employee by ID
const employeeById = employees.find(employee => employee.id === 3);

console.log("\nEmployee With ID 3:");
console.log(employeeById);

// 3. Filter employees by department
const itEmployees = employees.filter(employee => employee.department === "IT");

console.log("\nIT Department Employees:");
console.log(itEmployees);

// 4. Filter employees with salary above 40000
const highSalaryEmployees = employees.filter(employee => employee.salary > 40000);

console.log("\nEmployees With Salary Above 40000:");
console.log(highSalaryEmployees);

// 5. Filter active employees
const activeEmployees = employees.filter(employee => employee.status === "Active");

console.log("\nActive Employees:");
console.log(activeEmployees);

// 6. Create an array containing only employee names
const employeeNames = employees.map(employee => employee.name);

console.log("\nEmployee Names:");
console.log(employeeNames);
