import { useState } from "react";
import { Link } from "react-router-dom";
import { candidatesApi } from "../services/api";
import FieldError from "../components/FieldError";
import { EMAIL_RE } from "../utils/format";

const EMPTY = { name: "", email: "", phone: "", position: "", experience: "", location: "", skills: "" };

export default function AddCandidate() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null);
  const [busy, setBusy] = useState(false);

  const onChange = (e) => { setForm((p) => ({ ...p, [e.target.name]: e.target.value })); setErrors((p) => ({ ...p, [e.target.name]: "" })); setCreated(null); };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Name is required (min 2 characters)";
    if (!form.email.trim()) e.email = "Email is required"; else if (!EMAIL_RE.test(form.email.trim())) e.email = "Enter a valid email";
    if (form.phone && !/^\+?\d{10,15}$/.test(form.phone.replace(/[\s-]/g, ""))) e.phone = "Enter a valid phone number (10–15 digits)";
    if (form.experience === "") e.experience = "Experience is required";
    else if (Number.isNaN(Number(form.experience)) || Number(form.experience) < 0 || Number(form.experience) > 50) e.experience = "Experience must be between 0 and 50";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault(); setError("");
    const e = validate(); setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const r = await candidatesApi.create({ ...form, experience: Number(form.experience) }); // POST /api/candidates
      setCreated(r.candidate);
      setForm(EMPTY);  // clear the form; the Candidates page loads fresh data from the API when opened
    } catch (err) {
      if (err.errors && Object.keys(err.errors).length) setErrors(err.errors); // e.g. duplicate email appears under the email field
      else if (err.status === 403) setError("You do not have permission to add candidates.");
      else setError(err.message);
    } finally { setBusy(false); }
  };

  return (
    <section>
      <h2>Add candidate</h2>
      {created && <div className="success"><strong>Candidate created:</strong> {created.name} ({created.email}), status {created.status}. <Link to="/candidates">View candidates</Link></div>}
      {error && <p className="state error">{error}</p>}
      <form className="card form grid2" onSubmit={submit} noValidate>
        <label>Full name<input name="name" value={form.name} onChange={onChange} /><FieldError message={errors.name} /></label>
        <label>Email<input name="email" type="email" value={form.email} onChange={onChange} /><FieldError message={errors.email} /></label>
        <label>Phone<input name="phone" value={form.phone} onChange={onChange} /><FieldError message={errors.phone} /></label>
        <label>Position<input name="position" value={form.position} onChange={onChange} /><FieldError message={errors.position} /></label>
        <label>Experience (years)<input name="experience" type="number" min="0" max="50" value={form.experience} onChange={onChange} /><FieldError message={errors.experience} /></label>
        <label>Location<input name="location" value={form.location} onChange={onChange} /></label>
        <label className="span2">Skills (comma separated)<input name="skills" value={form.skills} onChange={onChange} /></label>
        <div className="span2 row"><button className="btn" disabled={busy}>{busy ? "Saving…" : "Add candidate"}</button><Link to="/candidates" className="btn btn-outline">Back to list</Link></div>
      </form>
    </section>
  );
}
