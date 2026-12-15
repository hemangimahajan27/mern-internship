// Where each role lands after login, and which dashboard the "Dashboard" link opens.
export const homeFor = (role) =>
  role === "admin" ? "/admin/dashboard" : role === "recruiter" ? "/recruiter/dashboard" : "/candidate/dashboard";
export const STAFF = ["recruiter", "admin"];
