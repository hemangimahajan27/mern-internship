// Small helpers that turn API values into display text.

const lakhs = (amount) => (amount / 100000).toFixed(1).replace(/\.0$/, "");

export const formatExperience = (job) =>
  job.experienceMin === job.experienceMax ? `${job.experienceMin} years` : `${job.experienceMin}-${job.experienceMax} years`;

export const formatSalary = (job) => `₹${lakhs(job.salaryMin)}-${lakhs(job.salaryMax)} LPA`;

export const companyName = (job) => job.company?.name ?? "Unknown company";

export const formatDate = (isoString) =>
  new Date(isoString).toLocaleDateString(undefined, { dateStyle: "medium" });

export const pluralYears = (years) => (Number(years) === 1 ? "year" : "years");
