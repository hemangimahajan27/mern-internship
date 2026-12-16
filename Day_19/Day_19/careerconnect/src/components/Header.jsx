import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSavedJobs } from "../context/SavedJobsContext";
import { homeFor } from "../utils/roles";

export default function Header() {
  const { user, logout } = useAuth();
  const { saved } = useSavedJobs();
  const navigate = useNavigate();
  const cls = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

  const handleLogout = async () => { await logout(); navigate("/login", { replace: true }); };

  return (
    <header className="header">
      <Link to="/" className="brand">CareerConnect</Link>
      <nav className="nav" aria-label="Main">
        <NavLink to="/" end className={cls}>Home</NavLink>
        {user && <NavLink to={homeFor(user.role)} className={cls}>Dashboard</NavLink>}
        <NavLink to="/jobs" className={cls}>Jobs</NavLink>
        {user?.role === "candidate" && <NavLink to="/saved" className={cls}>Saved <span className="badge">{saved.length}</span></NavLink>}
        {user?.role === "candidate" && <NavLink to="/my-applications" className={cls}>My Applications</NavLink>}
        {user?.role === "candidate" && <NavLink to="/my-details" className={cls}>My Details</NavLink>}
        {user && ["recruiter", "admin"].includes(user.role) && <NavLink to="/recruiter/jobs" className={cls}>Manage Jobs</NavLink>}
        {user && ["recruiter", "admin"].includes(user.role) && <NavLink to="/candidates" className={cls}>Candidates</NavLink>}
        {user && ["recruiter", "admin"].includes(user.role) && <NavLink to="/companies" className={cls}>Companies</NavLink>}
        {user && ["recruiter", "admin"].includes(user.role) && <NavLink to="/applications" className={cls}>Applications</NavLink>}
        {user?.role === "admin" && <NavLink to="/admin/users" className={cls}>Users</NavLink>}
      </nav>
      <div className="nav-right">
        {user ? (
          <>
            <Link to="/profile" className="who">{user.name} <span className={`role role-${user.role}`}>{user.role}</span></Link>
            <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={cls}>Login</NavLink>
            <Link to="/register" className="btn">Register</Link>
          </>
        )}
      </div>
    </header>
  );
}
