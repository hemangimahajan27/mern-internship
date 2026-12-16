import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { companiesApi, jobsApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";
import DataState from "../components/DataState";
import FieldError from "../components/FieldError";
import Alert from "../components/Alert";
import { describeError, fieldErrors } from "../utils/errors";

const TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Remote"];
const BLANK = { title: "", company: "", location: "", employmentType: "Full-time", salaryMin: "", salaryMax: "", experienceMin: "", experienceMax: "", skills: "", description: "", status: "open" };
const toForm = (j) => ({ title: j.title, company: j.company?._id || "", location: j.location, employmentType: j.employmentType, salaryMin: String(j.salaryMin ?? ""), salaryMax: String(j.salaryMax ?? ""), experienceMin: String(j.experienceMin ?? ""), experienceMax: String(j.experienceMax ?? ""), skills: (j.skills || []).join(", "), description: j.description || "", status: j.status });

// Create: /jobs/new (any logged-in user can open it; the BACKEND decides, so candidates see a 403 message).
// Edit:   /recruiter/jobs/:id/edit (owner recruiter or admin).
export default function JobFormPage() {
  const { id } = useParams();
  const editing = !!id;
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const companies = useFetch(() => companiesApi.list({ limit: 100 }), []);
  const job = useFetch(() => (editing ? jobsApi.managed(id) : Promise.resolve(null)), [id, editing]);
  useEffect(() => { if (job.data?.job) setForm(toForm(job.data.job)); }, [job.data]);

  const onChange = (e) => { setForm((p) => ({ ...p, [e.target.name]: e.target.value })); setErrors((p) => ({ ...p, [e.target.name]: "" })); };

  const validate = () => {
    const e = {};
    if (form.title.trim().length < 3) e.title = "Title is required (min 3 characters)";
    if (!form.company) e.company = "Select a company";
    if (!form.location.trim()) e.location = "Location is required";
    if (form.salaryMin !== "" && form.salaryMax !== "" && Number(form.salaryMax) < Number(form.salaryMin)) e.salaryMax = "Salary max cannot be less than salary min";
    if (form.experienceMin !== "" && form.experienceMax !== "" && Number(form.experienceMax) < Number(form.experienceMin)) e.experienceMax = "Experience max cannot be less than experience min";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault(); setMessage("");
    const e = validate(); setErrors(e);
    if (Object.keys(e).length) return;
    const body = { ...form, skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean) };
    ["salaryMin", "salaryMax", "experienceMin", "experienceMax"].forEach((k) => { body[k] = body[k] === "" ? 0 : Number(body[k]); });
    setBusy(true);
    try {
      if (editing) {
        await jobsApi.update(id, body);                 // PATCH /api/jobs/:id
        navigate(`/recruiter/jobs/${id}`, { state: { notice: "Job updated." } });
      } else {
        const r = await jobsApi.create(body);           // POST /api/jobs (JWT attached by services/api.js)
        navigate("/recruiter/jobs", { state: { created: { id: r.job._id, title: r.job.title } } });
      }
    } catch (err) {
      const fe = fieldErrors(err);
      if (Object.keys(fe).length) setErrors(fe);
      setMessage(err.status === 403 && !editing
        ? `Permission denied. Your account (${user.role}) is not allowed to create jobs. Only recruiters and admins can post jobs.`
        : describeError(err));
    } finally { setBusy(false); }
  };

  return (
    <section>
      <Link to={editing ? `/recruiter/jobs/${id}` : "/recruiter/jobs"}>← Back</Link>
      <h2>{editing ? "Edit job" : "Create job"}</h2>
      <DataState state={editing ? job.state : "ok"} error={job.error} onRetry={job.reload}>
        <Alert type="error" onClose={() => setMessage("")}>{message}</Alert>
        <form className="card form grid2" onSubmit={submit} noValidate>
          <label>Title<input name="title" value={form.title} onChange={onChange} /><FieldError message={errors.title} /></label>
          <label>Company<select name="company" value={form.company} onChange={onChange}><option value="">Select…</option>{(companies.data?.companies || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select><FieldError message={errors.company} /></label>
          <label>Location<input name="location" value={form.location} onChange={onChange} /><FieldError message={errors.location} /></label>
          <label>Employment type<select name="employmentType" value={form.employmentType} onChange={onChange}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>Salary min (₹)<input name="salaryMin" type="number" min="0" value={form.salaryMin} onChange={onChange} /></label>
          <label>Salary max (₹)<input name="salaryMax" type="number" min="0" value={form.salaryMax} onChange={onChange} /><FieldError message={errors.salaryMax} /></label>
          <label>Experience min (yrs)<input name="experienceMin" type="number" min="0" value={form.experienceMin} onChange={onChange} /></label>
          <label>Experience max (yrs)<input name="experienceMax" type="number" min="0" value={form.experienceMax} onChange={onChange} /><FieldError message={errors.experienceMax} /></label>
          <label>Status<select name="status" value={form.status} onChange={onChange}><option value="open">Open</option><option value="closed">Closed</option></select></label>
          <label className="span2">Skills (comma separated)<input name="skills" value={form.skills} onChange={onChange} /></label>
          <label className="span2">Description<textarea name="description" rows="3" value={form.description} onChange={onChange} /></label>
          <div className="span2 row"><button className="btn" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Create job"}</button></div>
        </form>
      </DataState>
    </section>
  );
}
