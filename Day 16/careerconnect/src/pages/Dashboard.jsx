import { useCallback, useEffect, useState } from "react";
import { applicationsApi, companiesApi, jobsApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import FieldError from "../components/FieldError";
import { date, time } from "../utils/format";

const TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Remote"];
const STATUSES = ["Applied", "Shortlisted", "Interview", "Hired", "Rejected"];
const BLANK = { title: "", company: "", location: "", employmentType: "Full-time", salaryMin: "", salaryMax: "", experienceMin: "", experienceMax: "", skills: "", description: "" };

export default function Dashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [state, setState] = useState("loading");
  const [updated, setUpdated] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async (silent = false) => {
    if (!silent) setState("loading");
    try {
      const [j, a, c] = await Promise.all([jobsApi.mine(), applicationsApi.list(), companiesApi.list()]);
      setJobs(j.jobs); setApps(a.applications); setCompanies(c.companies); setState("ok"); setUpdated(new Date());
    } catch (e) { setState("error"); setError(e.message); }
  }, []);

  useEffect(() => { document.title = `${apps.length} Applications · CareerConnect`; }, [apps.length]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { const id = setInterval(() => load(true), 60000); return () => clearInterval(id); }, [load]);

  const onChange = (e) => { setForm((p) => ({ ...p, [e.target.name]: e.target.value })); setErrors((p) => ({ ...p, [e.target.name]: "" })); };

  const createJob = async (ev) => {
    ev.preventDefault(); setMessage(""); setError("");
    const body = { ...form, skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean) };
    ["salaryMin", "salaryMax", "experienceMin", "experienceMax"].forEach((k) => { body[k] = body[k] === "" ? 0 : Number(body[k]); });
    try { await jobsApi.create(body); setForm(BLANK); setErrors({}); setMessage("Job created."); load(true); }
    catch (e) { if (e.errors && Object.keys(e.errors).length) setErrors(e.errors); else setError(e.message); }
  };

  const toggleStatus = async (job) => {
    try { await jobsApi.update(job._id, { status: job.status === "open" ? "closed" : "open" }); load(true); } catch (e) { setError(e.message); }
  };
  const removeJob = async (job) => {
    if (!window.confirm(`Delete "${job.title}" and its applications?`)) return;
    try { await jobsApi.remove(job._id); load(true); } catch (e) { setError(e.message); }
  };
  const setAppStatus = async (a, status) => {
    try { await applicationsApi.setStatus(a._id, status); setApps((p) => p.map((x) => (x._id === a._id ? { ...x, status } : x))); } catch (e) { setError(e.message); }
  };

  if (state === "loading") return <p className="state">Loading dashboard…</p>;
  if (state === "error") return <p className="state error">{error} <button className="btn btn-sm" onClick={() => load()}>Try again</button></p>;

  const open = jobs.filter((j) => j.status === "open").length;
  return (
    <section>
      <div className="row between"><h2>{user.role === "admin" ? "Admin" : "Recruiter"} dashboard</h2><span className="muted">Last updated {time(updated)} <button className="btn btn-outline btn-sm" onClick={() => load()}>Refresh</button></span></div>
      {error && <p className="state error">{error}</p>}
      <div className="stats">
        <div className="stat"><b>{jobs.length}</b>{user.role === "admin" ? "All jobs" : "My jobs"}</div>
        <div className="stat"><b>{open}</b>Open</div>
        <div className="stat"><b>{jobs.length - open}</b>Closed</div>
        <div className="stat"><b>{apps.length}</b>Applications</div>
      </div>

      <h3>Post a new job</h3>
      <form className="card form grid2" onSubmit={createJob} noValidate>
        <label>Title<input name="title" value={form.title} onChange={onChange} /><FieldError message={errors.title} /></label>
        <label>Company<select name="company" value={form.company} onChange={onChange}><option value="">Select…</option>{companies.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select><FieldError message={errors.company} /></label>
        <label>Location<input name="location" value={form.location} onChange={onChange} /><FieldError message={errors.location} /></label>
        <label>Type<select name="employmentType" value={form.employmentType} onChange={onChange}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label>Salary min (₹)<input name="salaryMin" type="number" min="0" value={form.salaryMin} onChange={onChange} /></label>
        <label>Salary max (₹)<input name="salaryMax" type="number" min="0" value={form.salaryMax} onChange={onChange} /><FieldError message={errors.salaryMax} /></label>
        <label>Experience min<input name="experienceMin" type="number" min="0" value={form.experienceMin} onChange={onChange} /></label>
        <label>Experience max<input name="experienceMax" type="number" min="0" value={form.experienceMax} onChange={onChange} /><FieldError message={errors.experienceMax} /></label>
        <label className="span2">Skills (comma separated)<input name="skills" value={form.skills} onChange={onChange} /></label>
        <label className="span2">Description<textarea name="description" rows="3" value={form.description} onChange={onChange} /></label>
        <div className="span2 row"><button className="btn">Create job</button>{message && <span className="success-text">{message}</span>}</div>
      </form>

      <h3>{user.role === "admin" ? "All jobs" : "My jobs"}</h3>
      {jobs.length === 0 && <p className="state">No jobs yet.</p>}
      {jobs.map((j) => (
        <article className="card row between" key={j._id}>
          <div><strong>{j.title}</strong> <span className={`status status-${j.status}`}>{j.status}</span><br /><span className="muted">{j.company?.name} · {j.location}</span></div>
          <div className="row"><button className="btn btn-outline btn-sm" onClick={() => toggleStatus(j)}>{j.status === "open" ? "Close" : "Reopen"}</button><button className="btn btn-danger btn-sm" onClick={() => removeJob(j)}>Delete</button></div>
        </article>
      ))}

      <h3>Applications</h3>
      {apps.length === 0 && <p className="state">No applications yet.</p>}
      {apps.map((a) => (
        <article className="card row between" key={a._id}>
          <div><strong>{a.name}</strong> applied for <strong>{a.jobId?.title}</strong><br /><span className="muted">{a.email} · {a.phone} · {a.experience} yrs · {date(a.createdAt)}</span><p>{a.coverLetter}</p></div>
          <select value={a.status} onChange={(e) => setAppStatus(a, e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        </article>
      ))}
    </section>
  );
}
