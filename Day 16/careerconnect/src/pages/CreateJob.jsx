import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { companiesApi, jobsApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import FieldError from "../components/FieldError";

const TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Remote"];
const BLANK = { title: "", company: "", location: "", employmentType: "Full-time", salaryMin: "", salaryMax: "", experienceMin: "", experienceMax: "", skills: "", description: "" };

// Any logged-in user can open this page so the permission test can be done from the UI.
// The BACKEND decides: POST /api/jobs is protect -> authorize("recruiter","admin").
export default function CreateJob() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [denied, setDenied] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => { companiesApi.list().then((r) => setCompanies(r.companies)).catch(() => setError("Could not load companies.")); }, []);

  const onChange = (e) => { setForm((p) => ({ ...p, [e.target.name]: e.target.value })); setErrors((p) => ({ ...p, [e.target.name]: "" })); };

  const validate = () => {
    const e = {};
    if (form.title.trim().length < 3) e.title = "Title is required (min 3 characters)";
    if (!form.company) e.company = "Select a company";
    if (!form.location.trim()) e.location = "Location is required";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault(); setError(""); setDenied(false);
    const e = validate(); setErrors(e);
    if (Object.keys(e).length) return;
    const body = { ...form, skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean) };
    ["salaryMin", "salaryMax", "experienceMin", "experienceMax"].forEach((k) => { body[k] = body[k] === "" ? 0 : Number(body[k]); });
    setBusy(true);
    try {
      const r = await jobsApi.create(body);               // JWT is attached by services/api.js
      navigate("/jobs", { state: { created: r.job.title } }); // the Jobs page re-fetches, so the new job appears
    } catch (err) {
      if (err.status === 403) setDenied(true);
      else if (err.status === 400 && err.errors && Object.keys(err.errors).length) setErrors(err.errors);
      else setError(err.message);
    } finally { setBusy(false); }
  };

  return (
    <section>
      <h2>Create job</h2>
      {denied && (
        <div className="state error" role="alert">
          <strong>Permission denied.</strong> Your account ({user.role}) is not allowed to create jobs. Only recruiters and admins can post jobs.
          <div><Link to="/jobs">Back to jobs</Link></div>
        </div>
      )}
      {error && <p className="state error">{error}</p>}
      <form className="card form grid2" onSubmit={submit} noValidate>
        <label>Title<input name="title" value={form.title} onChange={onChange} /><FieldError message={errors.title} /></label>
        <label>Company<select name="company" value={form.company} onChange={onChange}><option value="">Select…</option>{companies.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select><FieldError message={errors.company} /></label>
        <label>Location<input name="location" value={form.location} onChange={onChange} /><FieldError message={errors.location} /></label>
        <label>Employment type<select name="employmentType" value={form.employmentType} onChange={onChange}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label>Salary min (₹)<input name="salaryMin" type="number" min="0" value={form.salaryMin} onChange={onChange} /></label>
        <label>Salary max (₹)<input name="salaryMax" type="number" min="0" value={form.salaryMax} onChange={onChange} /><FieldError message={errors.salaryMax} /></label>
        <label>Experience min (yrs)<input name="experienceMin" type="number" min="0" value={form.experienceMin} onChange={onChange} /></label>
        <label>Experience max (yrs)<input name="experienceMax" type="number" min="0" value={form.experienceMax} onChange={onChange} /><FieldError message={errors.experienceMax} /></label>
        <label className="span2">Skills (comma separated)<input name="skills" value={form.skills} onChange={onChange} /></label>
        <label className="span2">Description<textarea name="description" rows="3" value={form.description} onChange={onChange} /></label>
        <div className="span2 row"><button className="btn" disabled={busy}>{busy ? "Creating…" : "Create job"}</button></div>
      </form>
    </section>
  );
}
