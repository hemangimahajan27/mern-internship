// 02 - Seed realistic development data.
//
//   6 companies, 6 users, 17 jobs, 28 candidates, 35 applications
//
// WARNING: this script DROPS the five CareerConnect collections and rebuilds them.
// It is meant for development data only. Run 07-indexes.js afterwards (dropping a
// collection also drops its indexes).

db = db.getSiblingDB("careerconnect");

["applications", "jobs", "candidates", "users", "companies"].forEach((name) => db.getCollection(name).drop());
["companies", "users", "jobs", "candidates", "applications"].forEach((name) => db.createCollection(name));

const d = (text) => new Date(`${text}T09:00:00Z`);

// ---------------------------------------------------------------- companies
const companyData = [
  { name: "CareerConnect Technologies", industry: "Technology", location: "Bangalore", website: "https://careerconnect.example.com", companySize: "201-500", description: "Technology and recruitment solutions company." },
  { name: "Pixel Labs", industry: "Software", location: "Pune", website: "https://pixellabs.example.com", companySize: "51-200", description: "Product studio building web and mobile applications." },
  { name: "DataBridge Analytics", industry: "Data & Analytics", location: "Mumbai", website: "https://databridge.example.com", companySize: "201-500", description: "Data engineering and business intelligence consultancy." },
  { name: "CloudNine Systems", industry: "Cloud Infrastructure", location: "Hyderabad", website: "https://cloudnine.example.com", companySize: "501-1000", description: "Managed cloud, DevOps and reliability services." },
  { name: "Designwave Studio", industry: "Design", location: "Delhi", website: "https://designwave.example.com", companySize: "11-50", description: "Digital product design and front-end engineering studio." },
  { name: "Launchpad Ventures", industry: "Startup Incubator", location: "Delhi", website: "https://launchpad.example.com", companySize: "11-50", description: "Incubator that builds and funds early-stage products." },
];
const companyResult = db.companies.insertMany(companyData.map((c) => ({ ...c, createdAt: d("2026-09-01") })));
const companyId = {};
companyData.forEach((c, i) => { companyId[c.name] = companyResult.insertedIds[i]; });

// -------------------------------------------------------------------- users (recruiters)
const userData = [
  { name: "Aarav Kulkarni", email: "aarav@careerconnect.example.com", role: "admin", company: "CareerConnect Technologies" },
  { name: "Ishita Rao", email: "ishita@careerconnect.example.com", role: "recruiter", company: "CareerConnect Technologies" },
  { name: "Nitin Chawla", email: "nitin@pixellabs.example.com", role: "recruiter", company: "Pixel Labs" },
  { name: "Pallavi Joshi", email: "pallavi@databridge.example.com", role: "recruiter", company: "DataBridge Analytics" },
  { name: "Vivek Menon", email: "vivek@cloudnine.example.com", role: "recruiter", company: "CloudNine Systems" },
  { name: "Zoya Ahmed", email: "zoya@designwave.example.com", role: "recruiter", company: "Designwave Studio" },
];
db.users.insertMany(
  userData.map(({ company, ...u }) => ({ ...u, companyId: companyId[company], isActive: true, createdAt: d("2026-09-05") }))
);

// --------------------------------------------------------------------------- jobs
// `key` is only used inside this script to link applications to jobs; it is not stored.
const CT = "CareerConnect Technologies", PX = "Pixel Labs", DB = "DataBridge Analytics";
const CN = "CloudNine Systems", DW = "Designwave Studio", LP = "Launchpad Ventures";
const jobData = [
  { key: "mern-ct", title: "MERN Stack Developer", company: CT, location: "Bangalore", employmentType: "Full-time", experienceMin: 2, experienceMax: 4, salaryMin: 600000, salaryMax: 1000000, skills: ["React", "Node.js", "MongoDB", "Express.js"], status: "Open", postedAt: "2026-10-01" },
  { key: "fe-ct", title: "Frontend Developer", company: CT, location: "Bangalore", employmentType: "Full-time", experienceMin: 1, experienceMax: 3, salaryMin: 500000, salaryMax: 900000, skills: ["React", "JavaScript", "CSS", "TypeScript"], status: "Open", postedAt: "2026-10-05" },
  { key: "be-ct", title: "Node.js Backend Developer", company: CT, location: "Bangalore", employmentType: "Full-time", experienceMin: 3, experienceMax: 5, salaryMin: 900000, salaryMax: 1500000, skills: ["Node.js", "Express.js", "MongoDB", "REST APIs"], status: "Open", postedAt: "2026-10-08" },
  { key: "qa-ct", title: "QA Automation Engineer", company: CT, location: "Bangalore", employmentType: "Contract", experienceMin: 2, experienceMax: 4, salaryMin: 500000, salaryMax: 800000, skills: ["Selenium", "Jest", "Cypress"], status: "Open", postedAt: "2026-10-12" },
  { key: "fe-px", title: "React Developer", company: PX, location: "Pune", employmentType: "Full-time", experienceMin: 2, experienceMax: 4, salaryMin: 700000, salaryMax: 1100000, skills: ["React", "Redux", "JavaScript"], status: "Open", postedAt: "2026-10-03" },
  { key: "ux-px", title: "UI/UX Designer", company: PX, location: "Pune", employmentType: "Full-time", experienceMin: 1, experienceMax: 3, salaryMin: 450000, salaryMax: 800000, skills: ["Figma", "Prototyping", "User Research"], status: "Open", postedAt: "2026-10-15" },
  { key: "mobile-px", title: "React Native Developer", company: PX, location: "Remote", employmentType: "Contract", experienceMin: 2, experienceMax: 5, salaryMin: 800000, salaryMax: 1300000, skills: ["React Native", "TypeScript", "Firebase"], status: "Open", postedAt: "2026-10-20" },
  { key: "de-db", title: "Data Engineer", company: DB, location: "Mumbai", employmentType: "Full-time", experienceMin: 3, experienceMax: 6, salaryMin: 1200000, salaryMax: 2000000, skills: ["Python", "SQL", "Airflow", "AWS"], status: "Open", postedAt: "2026-10-10" },
  { key: "da-db", title: "Data Analyst", company: DB, location: "Mumbai", employmentType: "Full-time", experienceMin: 0, experienceMax: 2, salaryMin: 400000, salaryMax: 700000, skills: ["SQL", "Excel", "Power BI"], status: "Open", postedAt: "2026-10-18" },
  { key: "be-db", title: "Backend Developer", company: DB, location: "Delhi", employmentType: "Full-time", experienceMin: 3, experienceMax: 5, salaryMin: 1000000, salaryMax: 1600000, skills: ["Node.js", "PostgreSQL", "Docker"], status: "Closed", postedAt: "2026-09-20" },
  { key: "devops-cn", title: "DevOps Engineer", company: CN, location: "Hyderabad", employmentType: "Full-time", experienceMin: 4, experienceMax: 7, salaryMin: 1400000, salaryMax: 2200000, skills: ["AWS", "Docker", "Kubernetes", "CI/CD"], status: "Open", postedAt: "2026-10-06" },
  { key: "sre-cn", title: "Site Reliability Engineer", company: CN, location: "Bangalore", employmentType: "Full-time", experienceMin: 5, experienceMax: 8, salaryMin: 1800000, salaryMax: 2800000, skills: ["Linux", "Kubernetes", "Terraform", "Monitoring"], status: "Open", postedAt: "2026-10-14" },
  { key: "intern-cn", title: "Cloud Support Intern", company: CN, location: "Hyderabad", employmentType: "Internship", experienceMin: 0, experienceMax: 1, salaryMin: 180000, salaryMax: 240000, skills: ["Linux", "Networking", "AWS"], status: "Open", postedAt: "2026-11-02" },
  { key: "fs-dw", title: "Full Stack Developer", company: DW, location: "Delhi", employmentType: "Full-time", experienceMin: 2, experienceMax: 5, salaryMin: 800000, salaryMax: 1400000, skills: ["React", "Node.js", "MongoDB", "TypeScript"], status: "Open", postedAt: "2026-10-09" },
  { key: "ux-dw", title: "Senior UI/UX Designer", company: DW, location: "Delhi", employmentType: "Full-time", experienceMin: 4, experienceMax: 7, salaryMin: 1200000, salaryMax: 1800000, skills: ["Figma", "Design Systems", "Accessibility"], status: "Open", postedAt: "2026-10-22" },
  { key: "pm-lp", title: "Product Manager", company: LP, location: "Delhi", employmentType: "Full-time", experienceMin: 5, experienceMax: 8, salaryMin: 1800000, salaryMax: 3000000, skills: ["Roadmapping", "Analytics", "Agile"], status: "Closed", postedAt: "2026-09-15" },
  { key: "content-lp", title: "Technical Content Writer", company: LP, location: "Remote", employmentType: "Part-time", experienceMin: 0, experienceMax: 2, salaryMin: 300000, salaryMax: 500000, skills: ["Technical Writing", "Markdown", "Research"], status: "Open", postedAt: "2026-11-05" },
];
const jobResult = db.jobs.insertMany(
  jobData.map(({ key, company, postedAt, ...job }) => ({ ...job, companyId: companyId[company], postedAt: d(postedAt) }))
);
const jobId = {};
jobData.forEach((j, i) => { jobId[j.key] = jobResult.insertedIds[i]; });

// ---------------------------------------------------------------------- candidates
// [name, email, phone, location, experience (years), currentPosition, skills, status, appliedAt]
const candidateRows = [
  ["Rahul Sharma", "rahul@example.com", "9876543210", "Bangalore", 3, "MERN Stack Developer", ["React", "Node.js", "MongoDB", "Express.js"], "Interview", "2026-11-02"],
  ["Priya Singh", "priya@example.com", "9876501234", "Delhi", 2, "Frontend Developer", ["React", "JavaScript", "CSS"], "Shortlisted", "2026-11-04"],
  ["Amit Verma", "amit@example.com", "9822012345", "Pune", 5, "Backend Developer", ["Node.js", "Express.js", "PostgreSQL"], "Hired", "2026-10-21"],
  ["Sneha Patil", "sneha@example.com", "9890123456", "Mumbai", 4, "UI/UX Designer", ["Figma", "Prototyping", "User Research"], "Applied", "2026-11-18"],
  ["Karan Mehta", "karan@example.com", "9811122233", "Hyderabad", 6, "DevOps Engineer", ["AWS", "Docker", "Kubernetes", "CI/CD"], "Interview", "2026-11-09"],
  ["Neha Joshi", "neha@example.com", "9765432109", "Pune", 2, "QA Engineer", ["Selenium", "Jest", "Cypress"], "Shortlisted", "2026-11-12"],
  ["Vikram Rao", "vikram@example.com", "9845098450", "Chennai", 1, "Junior Web Developer", ["React", "Express.js", "MongoDB"], "Rejected", "2026-10-28"],
  ["Anjali Nair", "anjali@example.com", "9446012345", "Bangalore", 3, "Data Analyst", ["SQL", "Excel", "Power BI", "Python"], "Applied", "2026-11-22"],
  ["Rohan Desai", "rohan@example.com", "9923456789", "Mumbai", 4, "Full Stack Developer", ["React", "Node.js", "TypeScript", "MongoDB"], "Hired", "2026-10-15"],
  ["Pooja Kulkarni", "pooja@example.com", "9870012345", "Pune", 1, "Frontend Developer", ["HTML", "CSS", "JavaScript", "React"], "Applied", "2026-11-25"],
  ["Sanjay Iyer", "sanjay@example.com", "9840098400", "Delhi", 3, "Mobile App Developer", ["React Native", "Firebase", "Redux"], "Interview", "2026-11-14"],
  ["Meera Kapoor", "meera@example.com", "9899988776", "Mumbai", 7, "Product Manager", ["Roadmapping", "Analytics", "Agile"], "Shortlisted", "2026-11-06"],
  ["Arjun Reddy", "arjun@example.com", "9700011122", "Hyderabad", 5, "DevOps Engineer", ["Kubernetes", "Terraform", "Linux", "AWS"], "Rejected", "2026-10-30"],
  ["Divya Menon", "divya@example.com", "9633344455", "Delhi", 2, "UI/UX Designer", ["Figma", "Design Systems", "Accessibility"], "Interview", "2026-11-20"],
  ["Nikhil Gupta", "nikhil@example.com", "9911223344", "Delhi", 3, "Backend Developer", ["Node.js", "MongoDB", "REST APIs", "Docker"], "Applied", "2026-12-01"],
  ["Kavya Shetty", "kavya@example.com", "9741234567", "Bangalore", 2, "MERN Stack Developer", ["React", "Node.js", "Express.js", "MongoDB"], "Hired", "2026-10-18"],
  ["Imran Shaikh", "imran@example.com", "9822334455", "Pune", 4, "QA Engineer", ["Cypress", "Postman", "Jest"], "Shortlisted", "2026-12-03"],
  ["Ritika Bansal", "ritika@example.com", "9810055566", "Bangalore", 5, "Senior Frontend Developer", ["React", "TypeScript", "Redux", "Next.js"], "Interview", "2026-11-10"],
  ["Harsh Vardhan", "harsh@example.com", "9811199900", "Delhi", 0, "Fresher", ["JavaScript", "HTML", "CSS"], "Applied", "2026-12-05"],
  ["Ananya Das", "ananya@example.com", "9742211100", "Bangalore", 6, "Data Engineer", ["Python", "SQL", "Airflow", "AWS"], "Shortlisted", "2026-11-16"],
  ["Siddharth Jain", "siddharth@example.com", "9820098200", "Mumbai", 8, "Engineering Manager", ["Node.js", "Leadership", "AWS", "Microservices"], "Rejected", "2026-10-25"],
  ["Fatima Khan", "fatima@example.com", "9848011223", "Hyderabad", 3, "Cloud Engineer", ["AWS", "Linux", "Networking", "Terraform"], "Applied", "2026-12-07"],
  ["Manish Tiwari", "manish@example.com", "9444400011", "Chennai", 4, "Full Stack Developer", ["React", "Node.js", "PostgreSQL"], "Rejected", "2026-11-01"],
  ["Lakshmi Narayan", "lakshmi@example.com", "9740012300", "Bangalore", 7, "Site Reliability Engineer", ["Kubernetes", "Linux", "Monitoring", "Terraform"], "Hired", "2026-10-12"],
  ["Tanvi Deshmukh", "tanvi@example.com", "9850077788", "Pune", 1, "React Developer", ["React", "JavaScript", "Redux"], "Shortlisted", "2026-11-28"],
  ["Gaurav Malhotra", "gaurav@example.com", "9818822233", "Delhi", 6, "Technical Lead", ["React", "Node.js", "MongoDB", "AWS"], "Interview", "2026-11-08"],
  ["Shreya Bose", "shreya@example.com", "9830011122", "Kolkata", 2, "Technical Writer", ["Technical Writing", "Markdown", "Research"], "Hired", "2026-11-11"],
  ["Yash Agarwal", "yash@example.com", "9811666777", "Delhi", 2, "React Native Developer", ["React Native", "TypeScript", "Firebase"], "Applied", "2026-12-08"],
];
const candidateDocs = candidateRows.map(([name, email, phone, location, experience, currentPosition, skills, status, appliedAt]) => ({
  name, email, phone, location, experience, currentPosition, skills, status,
  appliedAt: d(appliedAt),
  updatedAt: d(appliedAt),
}));
const candidateResult = db.candidates.insertMany(candidateDocs);
const candidateId = {};
candidateRows.forEach((row, i) => { candidateId[row[1]] = candidateResult.insertedIds[i]; });
const candidateDate = {};
candidateRows.forEach((row) => { candidateDate[row[1]] = row[8]; });
const candidateStatus = {};
candidateRows.forEach((row) => { candidateStatus[row[1]] = row[7]; });

// ------------------------------------------------------------------- applications
// [candidate email, job key, status, appliedAt]
// A null status / date means "same as the candidate's own status / applied date".
// Every candidate has at least one application; some have two.
const applicationRows = [
  ["rahul@example.com", "mern-ct", null, null],
  ["rahul@example.com", "fs-dw", "Applied", "2026-11-15"],
  ["priya@example.com", "fe-ct", null, null],
  ["priya@example.com", "fe-px", "Applied", "2026-11-12"],
  ["amit@example.com", "be-ct", null, null],
  ["sneha@example.com", "ux-px", null, null],
  ["karan@example.com", "devops-cn", null, null],
  ["neha@example.com", "qa-ct", null, null],
  ["vikram@example.com", "mern-ct", null, null],
  ["anjali@example.com", "da-db", null, null],
  ["rohan@example.com", "fs-dw", null, null],
  ["pooja@example.com", "fe-px", null, null],
  ["pooja@example.com", "fe-ct", "Applied", "2026-11-27"],
  ["sanjay@example.com", "mobile-px", null, null],
  ["meera@example.com", "pm-lp", null, null],
  ["arjun@example.com", "devops-cn", null, null],
  ["divya@example.com", "ux-dw", null, null],
  ["divya@example.com", "ux-px", "Applied", "2026-11-24"],
  ["nikhil@example.com", "be-ct", null, null],
  ["nikhil@example.com", "be-db", "Applied", "2026-12-02"],
  ["kavya@example.com", "mern-ct", null, null],
  ["imran@example.com", "qa-ct", null, null],
  ["ritika@example.com", "fe-ct", null, null],
  ["ritika@example.com", "fe-px", "Shortlisted", "2026-11-19"],
  ["harsh@example.com", "fe-ct", null, null],
  ["ananya@example.com", "de-db", null, null],
  ["siddharth@example.com", "be-ct", null, null],
  ["fatima@example.com", "devops-cn", null, null],
  ["manish@example.com", "fs-dw", null, null],
  ["lakshmi@example.com", "sre-cn", null, null],
  ["tanvi@example.com", "fe-px", null, null],
  ["gaurav@example.com", "mern-ct", null, null],
  ["gaurav@example.com", "fs-dw", "Interview", "2026-11-13"],
  ["shreya@example.com", "content-lp", null, null],
  ["yash@example.com", "mobile-px", null, null],
];
const applicationDocs = applicationRows.map(([email, key, status, appliedAt]) => ({
  candidateId: candidateId[email],
  jobId: jobId[key],
  status: status || candidateStatus[email],
  appliedAt: d(appliedAt || candidateDate[email]),
  trackingCounter: 0, // how many times a recruiter has opened this application
}));
db.applications.insertMany(applicationDocs);

// ------------------------------------------------------------------------ summary
print("Seed complete (development data was reset).\n");
["companies", "users", "jobs", "candidates", "applications"].forEach((name) =>
  print(`  ${name.padEnd(13)} ${db.getCollection(name).countDocuments({})}`)
);
print("\nCandidates by status:");
db.candidates.aggregate([{ $group: { _id: "$status", total: { $sum: 1 } } }, { $sort: { _id: 1 } }]).forEach((row) =>
  print(`  ${String(row._id).padEnd(12)} ${row.total}`)
);
print("\nNext: run 07-indexes.js (dropping collections removed their indexes).");
