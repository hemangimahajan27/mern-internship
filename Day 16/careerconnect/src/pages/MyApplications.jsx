import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { applicationsApi } from "../services/api";
import { date } from "../utils/format";

export default function MyApplications() {
  const [apps, setApps] = useState([]);
  const [state, setState] = useState("loading");
  useEffect(() => { applicationsApi.list().then((r) => { setApps(r.applications); setState("ok"); }).catch(() => setState("error")); }, []);
  if (state === "loading") return <p className="state">Loading…</p>;
  if (state === "error") return <p className="state error">Could not load your applications.</p>;
  return (
    <section>
      <h2>My applications</h2>
      {apps.length === 0 && <p className="state">No applications yet. <Link to="/jobs">Find a job</Link></p>}
      {apps.map((a) => (
        <article className="card" key={a._id}>
          <h3>{a.jobId?.title || "Job no longer available"}</h3>
          <p className="muted">{a.jobId?.company?.name} · applied {date(a.createdAt)}</p>
          <p>Status: <span className={`status status-${a.status}`}>{a.status}</span></p>
        </article>
      ))}
    </section>
  );
}
