import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { authApi, devApi, tokenStore } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { date } from "../utils/format";

// Shown only outside production builds. Lets you test how the app reacts to a bad session.
function DevTools() {
  const [msg, setMsg] = useState("");
  const run = async (kind) => {
    setMsg("");
    try {
      if (kind === "expired") {
        const r = await devApi.expiredToken();   // needs ENABLE_DEV_TOOLS=true in the API .env
        tokenStore.set(r.token);
      } else tokenStore.set("this.is.not-a-real-token");
      await authApi.profile();                   // protected request: the API answers 401, the app logs out
      setMsg("The server still accepted the token (unexpected).");
    } catch (e) {
      setMsg(e.status === 404 ? "Dev tools are disabled on the server (set ENABLE_DEV_TOOLS=true in the API .env)." : "");
    }
  };
  return (
    <div className="notice">
      <strong>Developer tools</strong> (not shown in production builds)
      <div className="row"><button className="btn btn-outline btn-sm" onClick={() => run("expired")}>Simulate expired session</button><button className="btn btn-outline btn-sm" onClick={() => run("invalid")}>Simulate invalid token</button></div>
      {msg && <p className="field-error">{msg}</p>}
    </div>
  );
}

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
      {process.env.NODE_ENV !== "production" && <DevTools />}
      {sessionUser?.role === "candidate" && (
        <p className="notice">Permission test: candidates are not allowed to post jobs. <Link to="/jobs/new">Try creating a job</Link> and the server will reject it.</p>
      )}
    </section>
  );
}
