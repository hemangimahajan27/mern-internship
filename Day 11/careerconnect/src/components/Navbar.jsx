import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import DevControl from "./DevControl.jsx";
import { useJobActivity } from "../context/JobActivityContext.jsx";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { savedCount } = useJobActivity();
  const closeMenu = () => setMenuOpen(false);

  const links = [
    { to: "/", label: "Home", end: true },
    { to: "/dashboard", label: "Dashboard" },
    { to: "/jobs", label: "Jobs" },
    { to: "/candidates", label: "Candidates" },
    { to: "/saved", label: `Saved (${savedCount})` },
    { to: "/login", label: "Login" },
    { to: "/register", label: "Register" },
  ];

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>CareerConnect</Link>

        <button type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? "Close" : "Menu"}
        </button>

        <nav id="main-nav" className={menuOpen ? "main-nav open" : "main-nav"} aria-label="Main navigation">
          <ul>
            {links.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} onClick={closeMenu} className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <DevControl />
        </nav>
      </div>
    </header>
  );
}
