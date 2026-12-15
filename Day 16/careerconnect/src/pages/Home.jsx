import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  return (
    <section className="hero">
      <h1>Find your next role with CareerConnect</h1>
      <p>Candidates search and apply, recruiters post and manage jobs, administrators manage the platform.</p>
      <div className="row center">
        <Link className="btn" to="/jobs">Browse jobs</Link>
        {!user && <Link className="btn btn-outline" to="/register">Create candidate account</Link>}
        {user && <Link className="btn btn-outline" to="/profile">My profile</Link>}
      </div>
    </section>
  );
}
