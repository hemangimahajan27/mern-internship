import { NavLink } from "react-router-dom";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/jobs", label: "Jobs" },
  { to: "/candidates", label: "Candidates", end: true },
  { to: "/candidates/new", label: "Add Candidate" },
  { to: "/saved", label: "Saved Jobs" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Section navigation">
      <ul>
        {links.map((link) => (
          <li key={link.to}>
            <NavLink
              to={link.to}
              end={link.end}
              className={({ isActive }) => (isActive ? "side-link active" : "side-link")}
            >
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </aside>
  );
}
