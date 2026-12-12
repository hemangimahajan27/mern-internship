import { Link } from "react-router-dom";

export default function Home() {
  return (
    <section className="hero">
      <h1>Hire faster with CareerConnect</h1>
      <p>Browse open roles, review candidates and keep every application in one place.</p>
      <div className="button-row">
        <Link to="/jobs" className="btn primary">Browse jobs</Link>
        <Link to="/dashboard" className="btn">Open dashboard</Link>
      </div>
    </section>
  );
}
