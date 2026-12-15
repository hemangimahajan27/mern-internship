import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi, applicationsApi, candidatesApi, companiesApi, jobsApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";
import DataState from "../components/DataState";
import { time } from "../utils/format";

export default function Dashboard() {
  const { user } = useAuth();
  const [updated, setUpdated] = useState(null);
  const { data, state, error, reload } = useFetch(async () => {
    const one = { limit: 1 };
    const usersPromise = user.role === "admin" ? adminApi.users() : Promise.resolve(null);
    const [all, open, closed, apps, applied, cands, comps, users] = await Promise.all([
      jobsApi.mine(one), jobsApi.mine({ ...one, status: "open" }), jobsApi.mine({ ...one, status: "closed" }),
      applicationsApi.list(one), applicationsApi.list({ ...one, status: "Applied" }),
      candidatesApi.list(one), companiesApi.list(one), usersPromise,
    ]);
    return { jobs: all.pagination.total, open: open.pagination.total, closed: closed.pagination.total, apps: apps.pagination.total, newApps: applied.pagination.total, candidates: cands.pagination.total, companies: comps.pagination.total, users: users ? users.count : null };
  }, []);

  useEffect(() => { if (state === "ok") setUpdated(new Date()); }, [data, state]);
  useEffect(() => { if (data) document.title = `${data.apps} Applications · CareerConnect`; }, [data]);
  useEffect(() => { const id = setInterval(() => reload(true), 60000); return () => clearInterval(id); }, [reload]);

  return (
    <section>
      <div className="row between"><h2>{user.role === "admin" ? "Admin" : "Recruiter"} dashboard</h2><span className="muted">{updated && `Last updated ${time(updated)}`} <button className="btn btn-outline btn-sm" onClick={() => reload()}>Refresh</button></span></div>
      <DataState state={state} error={error} onRetry={reload}>
        {data && (
          <>
            <div className="stats">
              <Link to="/recruiter/jobs" className="stat"><b>{data.jobs}</b>{user.role === "admin" ? "All jobs" : "My jobs"}</Link>
              <Link to="/recruiter/jobs?status=open" className="stat"><b>{data.open}</b>Open</Link>
              <Link to="/recruiter/jobs?status=closed" className="stat"><b>{data.closed}</b>Closed</Link>
              <Link to="/applications" className="stat"><b>{data.apps}</b>Applications</Link>
              <Link to="/applications?status=Applied" className="stat"><b>{data.newApps}</b>Awaiting review</Link>
              <Link to="/candidates" className="stat"><b>{data.candidates}</b>Candidates</Link>
              <Link to="/companies" className="stat"><b>{data.companies}</b>Companies</Link>
              {data.users !== null && <Link to="/admin/users" className="stat"><b>{data.users}</b>Users</Link>}
            </div>
            <div className="row">
              <Link className="btn" to="/jobs/new">+ Create job</Link>
              <Link className="btn btn-outline" to="/candidates/new">+ Add candidate</Link>
              <Link className="btn btn-outline" to="/companies/new">+ New company</Link>
            </div>
          </>
        )}
      </DataState>
    </section>
  );
}
