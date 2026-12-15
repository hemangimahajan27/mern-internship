export const money = (n) => (n ? `₹${Number(n).toLocaleString("en-IN")}` : "—");
export const salary = (j) => (j.salaryMin || j.salaryMax ? `${money(j.salaryMin)} – ${money(j.salaryMax)}` : "Not disclosed");
export const experience = (j) => (j.experienceMax ? `${j.experienceMin}–${j.experienceMax} yrs` : j.experienceMin ? `${j.experienceMin}+ yrs` : "Fresher");
export const date = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
export const time = (d) => d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
