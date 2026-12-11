import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="hero">
      <h1>404 – Page not found</h1>
      <p>The page you're looking for doesn't exist or has moved.</p>
      <div className="button-row">
        <Link to="/" className="btn primary">Go to Home</Link>
        <Link to="/jobs" className="btn">Browse jobs</Link>
      </div>
    </section>
  );
}
