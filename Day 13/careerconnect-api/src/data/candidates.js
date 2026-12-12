// Temporary in-memory seed data. Day 13-14 replace this with MongoDB + Mongoose.
const candidates = [
  {
    "id": 1,
    "name": "Rahul Sharma",
    "email": "rahul@example.com",
    "phone": "9876543210",
    "position": "MERN Stack Developer",
    "experience": 3,
    "location": "Bangalore",
    "status": "Interview",
    "skills": [
      "React",
      "Node.js",
      "MongoDB"
    ],
    "appliedDate": "2026-11-02"
  },
  {
    "id": 2,
    "name": "Priya Singh",
    "email": "priya@example.com",
    "phone": "9876501234",
    "position": "Frontend Developer",
    "experience": 2,
    "location": "Delhi",
    "status": "Shortlisted",
    "skills": [
      "React",
      "JavaScript",
      "CSS"
    ],
    "appliedDate": "2026-11-04"
  },
  {
    "id": 3,
    "name": "Amit Verma",
    "email": "amit@example.com",
    "phone": "9822012345",
    "position": "Backend Developer",
    "experience": 5,
    "location": "Pune",
    "status": "Hired",
    "skills": [
      "Node.js",
      "Express",
      "PostgreSQL"
    ],
    "appliedDate": "2026-10-21"
  },
  {
    "id": 4,
    "name": "Sneha Patil",
    "email": "sneha@example.com",
    "phone": "9890123456",
    "position": "UI/UX Designer",
    "experience": 4,
    "location": "Mumbai",
    "status": "Applied",
    "skills": [
      "Figma",
      "Prototyping",
      "User Research"
    ],
    "appliedDate": "2026-11-18"
  },
  {
    "id": 5,
    "name": "Karan Mehta",
    "email": "karan@example.com",
    "phone": "9811122233",
    "position": "DevOps Engineer",
    "experience": 6,
    "location": "Hyderabad",
    "status": "Interview",
    "skills": [
      "AWS",
      "Docker",
      "CI/CD"
    ],
    "appliedDate": "2026-11-09"
  },
  {
    "id": 6,
    "name": "Neha Joshi",
    "email": "neha@example.com",
    "phone": "9765432109",
    "position": "QA Engineer",
    "experience": 2,
    "location": "Pune",
    "status": "Shortlisted",
    "skills": [
      "Selenium",
      "Jest",
      "Test Plans"
    ],
    "appliedDate": "2026-11-12"
  },
  {
    "id": 7,
    "name": "Vikram Rao",
    "email": "vikram@example.com",
    "phone": "9845098450",
    "position": "MERN Stack Developer",
    "experience": 1,
    "location": "Chennai",
    "status": "Rejected",
    "skills": [
      "React",
      "Express",
      "MongoDB"
    ],
    "appliedDate": "2026-10-28"
  },
  {
    "id": 8,
    "name": "Anjali Nair",
    "email": "anjali@example.com",
    "phone": "9446012345",
    "position": "Data Analyst",
    "experience": 3,
    "location": "Bangalore",
    "status": "Applied",
    "skills": [
      "SQL",
      "Excel",
      "Power BI"
    ],
    "appliedDate": "2026-11-22"
  },
  {
    "id": 9,
    "name": "Rohan Desai",
    "email": "rohan@example.com",
    "phone": "9923456789",
    "position": "Full Stack Developer",
    "experience": 4,
    "location": "Mumbai",
    "status": "Hired",
    "skills": [
      "React",
      "Node.js",
      "TypeScript"
    ],
    "appliedDate": "2026-10-15"
  },
  {
    "id": 10,
    "name": "Pooja Kulkarni",
    "email": "pooja@example.com",
    "phone": "9870012345",
    "position": "Frontend Developer",
    "experience": 1,
    "location": "Pune",
    "status": "Applied",
    "skills": [
      "HTML",
      "CSS",
      "JavaScript"
    ],
    "appliedDate": "2026-11-25"
  },
  {
    "id": 11,
    "name": "Sanjay Iyer",
    "email": "sanjay@example.com",
    "phone": "9840098400",
    "position": "Mobile App Developer",
    "experience": 3,
    "location": "Delhi",
    "status": "Interview",
    "skills": [
      "React Native",
      "Firebase",
      "Redux"
    ],
    "appliedDate": "2026-11-14"
  },
  {
    "id": 12,
    "name": "Meera Kapoor",
    "email": "meera@example.com",
    "phone": "9899988776",
    "position": "Product Manager",
    "experience": 7,
    "location": "Mumbai",
    "status": "Shortlisted",
    "skills": [
      "Roadmapping",
      "Analytics",
      "Agile"
    ],
    "appliedDate": "2026-11-06"
  },
  {
    "id": 13,
    "name": "Arjun Reddy",
    "email": "arjun@example.com",
    "phone": "9700011122",
    "position": "DevOps Engineer",
    "experience": 5,
    "location": "Hyderabad",
    "status": "Rejected",
    "skills": [
      "Kubernetes",
      "Terraform",
      "Linux"
    ],
    "appliedDate": "2026-10-30"
  },
  {
    "id": 14,
    "name": "Divya Menon",
    "email": "divya@example.com",
    "phone": "9633344455",
    "position": "UI/UX Designer",
    "experience": 2,
    "location": "Remote",
    "status": "Interview",
    "skills": [
      "Figma",
      "Design Systems",
      "Accessibility"
    ],
    "appliedDate": "2026-11-20"
  },
  {
    "id": 15,
    "name": "Nikhil Gupta",
    "email": "nikhil@example.com",
    "phone": "9911223344",
    "position": "Backend Developer",
    "experience": 3,
    "location": "Delhi",
    "status": "Applied",
    "skills": [
      "Node.js",
      "MongoDB",
      "REST APIs"
    ],
    "appliedDate": "2026-12-01"
  },
  {
    "id": 16,
    "name": "Kavya Shetty",
    "email": "kavya@example.com",
    "phone": "9741234567",
    "position": "MERN Stack Developer",
    "experience": 2,
    "location": "Bangalore",
    "status": "Hired",
    "skills": [
      "React",
      "Node.js",
      "Express"
    ],
    "appliedDate": "2026-10-18"
  },
  {
    "id": 17,
    "name": "Imran Shaikh",
    "email": "imran@example.com",
    "phone": "9822334455",
    "position": "QA Engineer",
    "experience": 4,
    "location": "Pune",
    "status": "Shortlisted",
    "skills": [
      "Cypress",
      "Postman",
      "Jest"
    ],
    "appliedDate": "2026-12-03"
  }
];

export default candidates;
