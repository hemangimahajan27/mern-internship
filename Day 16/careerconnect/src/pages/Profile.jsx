import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { date } from "../utils/format";

export default function Profile() {
  const { user: sessionUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");

  // GET /api/auth/profile with the Authorization: Bearer <token> header (added by services/api.js)
  useEffect(() => {
    let cancelled = false;
    authApi.profile()
      .then((r) => { if (!cancelled) { setProfile(r.user); setState("ok"); } })
      .catch((e) => { if (!cancelled) { setError(e.message); setState("error"); } });
    return () => { cancelled = true; };
  }, []);

  if (state === "loading") return <p className="state">Loading profile…</p>;
  if (state === "error") return <p className="state error">{error}</p>;

  return (
    <section className="card narrow">
      <h2>My profile</h2>
      <dl className="details">
        <dt>User ID</dt><dd>{profile.id}</dd>
        <dt>Name</dt><dd>{profile.name}</dd>
        <dt>Email</dt><dd>{profile.email}</dd>
        <dt>Role</dt><dd><span className={`role role-${profile.role}`}>{profile.role}</span></dd>
        <dt>Account</dt><dd>{profile.isActive ? "Active" : "Deactivated"}</dd>
        <dt>Member since</dt><dd>{date(profile.createdAt)}</dd>
      </dl>
      {sessionUser?.role === "candidate" && (
        <p className="notice">Permission test: candidates are not allowed to post jobs. <Link to="/jobs/new">Try creating a job</Link> and the server will reject it.</p>
      )}
    </section>
  );
}
