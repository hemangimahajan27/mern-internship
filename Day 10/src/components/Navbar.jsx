import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/jobs", label: "Jobs" },
  { to: "/candidates", label: "Candidates" },
  { to: "/login", label: "Login" },
];

export default function Navbar() {
  return (
    <header className="navbar">
      <span className="brand">CareerConnect</span>
      <nav aria-label="Main navigation">
        <ul>
          {links.map((link) => (
            <li key={link.to}>
              {/* NavLink gives the callback an isActive flag for the current URL. */}
              <NavLink
                to={link.to}
                end={link.end}
                className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
