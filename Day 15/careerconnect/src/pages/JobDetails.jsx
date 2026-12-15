import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { applicationsApi, jobsApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useSavedJobs } from "../context/SavedJobsContext";
import FieldError from "../components/FieldError";
import { experience, salary } from "../utils/format";

const EMPTY = { phone: "", experience: "", location: "", resumeFilename: "", coverLetter: "" };

export default function JobDetails() {
  const { jobId } = useParams();
  const { user } = useAuth();
  const { isSaved, saveJob } = useSavedJobs();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [state, setState] = useState("loading");
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    jobsApi.get(jobId).then((r) => { setJob(r.job); setState("ok"); }).catch((e) => setState(e.status === 404 || e.status === 400 ? "missing" : "error"));
  }, [jobId]);

  const onChange = (e) => { const { name, value } = e.target; setForm((p) => ({ ...p, [name]: value })); setErrors((p) => ({ ...p, [name]: "" })); };

  const validate = () => {
    const e = {};
    if (!form.phone.trim()) e.phone = "Phone is required";
    else if (!/^\+?\d{10,15}$/.test(form.phone.replace(/[\s-]/g, ""))) e.phone = "Enter a valid phone number (10–15 digits)";
    if (form.experience === "") e.experience = "Experience is required";
    else if (Number.isNaN(Number(form.experience)) || Number(form.experience) < 0 || Number(form.experience) > 50) e.experience = "Experience must be between 0 and 50";
    if (!form.coverLetter.trim()) e.coverLetter = "Cover letter is required";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setFormError("");
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    try {
      await applicationsApi.create({ jobId: job._id, ...form, experience: Number(form.experience) });
      setSuccess(true); setShowForm(false); setForm(EMPTY);
    } catch (err) {
      if (err.status === 400 && Object.keys(err.errors).length) setErrors(err.errors);
      else setFormError(err.message);
    } finally { setSubmitting(false); }
  };

  if (state === "loading") return <p className="state">Loading job…</p>;
  if (state === "missing") return <p className="state">This job was not found, or it is closed. <Link to="/jobs">Back to jobs</Link></p>;
  if (state === "error") return <p className="state error">Could not load the job.</p>;

  return (
    <section>
      <Link to="/jobs">← All jobs</Link>
      <div className="card">
        <h2>{job.title}</h2>
        <p className="muted">{job.company?.name} · {job.location} · {job.employmentType}</p>
        <p>{salary(job)} · {experience(job)}</p>
        <p>{job.description}</p>
        <p>{job.skills.map((s) => <span key={s} className="chip">{s}</span>)}</p>

        {success && (
          <div className="success"><h3>Application Submitted Successfully</h3><p><strong>{job.title}</strong><br />{job.company?.name}</p><p>Your application has been recorded.</p>
            <Link to="/my-applications">View my applications</Link></div>
        )}

        {!user && <p className="notice">Please <Link to="/login" state={{ from: `/jobs/${job._id}` }}>log in</Link> or <Link to="/register">register</Link> as a candidate to apply.</p>}
        {user && user.role !== "candidate" && <p className="notice">Only candidate accounts can apply for jobs. You are signed in as {user.role}.</p>}

        {(!user || user.role === "candidate") && !success && (
          <div className="row">
            <button className="btn btn-outline" disabled={isSaved(job._id)} onClick={() => saveJob(job)}>{isSaved(job._id) ? "Saved ✓" : "Save Job"}</button>
            {user && !showForm && <button className="btn" onClick={() => setShowForm(true)}>Apply</button>}
          </div>
        )}
      </div>

      {showForm && user?.role === "candidate" && (
        <form className="card form" onSubmit={handleSubmit} noValidate>
          <h3>Applying for:<br />{job.title}</h3>
          <p className="muted">Company: {job.company?.name}</p>
          <p className="muted">Applying as {user.name} ({user.email})</p>
          {formError && <p className="state error">{formError}</p>}
          <label>Phone<input name="phone" value={form.phone} onChange={onChange} /><FieldError message={errors.phone} /></label>
          <label>Experience (years)<input name="experience" type="number" min="0" max="50" value={form.experience} onChange={onChange} /><FieldError message={errors.experience} /></label>
          <label>Current location<input name="location" value={form.location} onChange={onChange} /></label>
          <label>Resume filename<input name="resumeFilename" placeholder="my-resume.pdf" value={form.resumeFilename} onChange={onChange} /></label>
          <label>Cover letter<textarea name="coverLetter" rows="5" value={form.coverLetter} onChange={onChange} /><FieldError message={errors.coverLetter} /></label>
          <div className="row"><button className="btn" disabled={submitting}>{submitting ? "Submitting…" : "Submit application"}</button><button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Cancel</button></div>
        </form>
      )}
    </section>
  );
}
