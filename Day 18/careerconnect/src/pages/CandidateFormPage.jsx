import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { candidatesApi } from "../services/api";
import useFetch from "../hooks/useFetch";
import DataState from "../components/DataState";
import FieldError from "../components/FieldError";
import Alert from "../components/Alert";
import { describeError, fieldErrors } from "../utils/errors";
import { EMAIL_RE } from "../utils/format";
import { STATUSES } from "./Candidates";

const EMPTY = { name: "", email: "", phone: "", position: "", experience: "", location: "", skills: "", status: "Applied" };

// Create: /candidates/new    Edit: /candidates/:id/edit
export default function CandidateFormPage() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [created, setCreated] = useState(null);
  const [busy, setBusy] = useState(false);

  const cand = useFetch(() => (editing ? candidatesApi.get(id) : Promise.resolve(null)), [id, editing]);
  useEffect(() => {
    const c = cand.data?.candidate;
    if (c) setForm({ name: c.name, email: c.email, phone: c.phone || "", position: c.position || "", experience: String(c.experience), location: c.location || "", skills: (c.skills || []).join(", "), status: c.status });
  }, [cand.data]);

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
    ev.preventDefault(); setMessage(""); setCreated(null);
    const e = validate(); setErrors(e);
    if (Object.keys(e).length) return;
    const body = { ...form, experience: Number(form.experience) };
    setBusy(true);
    try {
      if (editing) {
        await candidatesApi.update(id, body);               // PATCH /api/candidates/:id
        navigate(`/candidates/${id}`, { state: { notice: "Candidate updated." } });
      } else {
        const r = await candidatesApi.create(body);          // POST /api/candidates
        setCreated(r.candidate); setForm(EMPTY);             // success message + cleared form
      }
    } catch (err) {
      const fe = fieldErrors(err);
      if (Object.keys(fe).length) setErrors(fe); // e.g. duplicate email appears under Email
      if (err.code !== "DUPLICATE" && err.code !== "VALIDATION_ERROR") setMessage(describeError(err));
    } finally { setBusy(false); }
  };

  const forbidden = editing && cand.data && cand.data.candidate.canManage === false;
  return (
    <section>
      <Link to="/candidates">← All candidates</Link>
      <h2>{editing ? "Edit candidate" : "Add candidate"}</h2>
      {created && <Alert type="success">Candidate created: {created.name} ({created.email}), status {created.status}. <Link to="/candidates">View candidates</Link> · <Link to={`/candidates/${created._id}`}>Open this candidate</Link></Alert>}
      <Alert type="error" onClose={() => setMessage("")}>{message}</Alert>
      <DataState state={editing ? cand.state : "ok"} error={cand.error} onRetry={cand.reload}>
        {forbidden ? <Alert type="error">You can only edit candidates you added or who applied to your jobs.</Alert> : (
          <form className="card form grid2" onSubmit={submit} noValidate>
            <label>Full name<input name="name" value={form.name} onChange={onChange} /><FieldError message={errors.name} /></label>
            <label>Email<input name="email" type="email" value={form.email} onChange={onChange} /><FieldError message={errors.email} /></label>
            <label>Phone<input name="phone" value={form.phone} onChange={onChange} /><FieldError message={errors.phone} /></label>
            <label>Current position<input name="position" value={form.position} onChange={onChange} /></label>
            <label>Experience (years)<input name="experience" type="number" min="0" max="50" value={form.experience} onChange={onChange} /><FieldError message={errors.experience} /></label>
            <label>Location<input name="location" value={form.location} onChange={onChange} /></label>
            <label>Status<select name="status" value={form.status} onChange={onChange}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label>Skills (comma separated)<input name="skills" value={form.skills} onChange={onChange} /></label>
            <div className="span2 row"><button className="btn" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Add candidate"}</button></div>
          </form>
        )}
      </DataState>
    </section>
  );
}
