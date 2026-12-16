import { useEffect, useState } from "react";
import { candidatesApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";
import FieldError from "../components/FieldError";
import Alert from "../components/Alert";
import { describeError, fieldErrors } from "../utils/errors";

// A candidate manages ONLY their own candidate profile: GET/PATCH /api/candidates/me.
// Name and email come from the account, and status can only be changed by recruiters.
export default function MyDetails() {
  const { user } = useAuth();
  const [form, setForm] = useState({ phone: "", position: "", experience: "", location: "", skills: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const me = useFetch(() => candidatesApi.me().catch((e) => { if (e.status === 404) return { candidate: null }; throw e; }), []);

  useEffect(() => {
    if (me.state === "loading") return;
    setLoading(false); setLoadError(me.state === "error" ? me.error : null);
    const c = me.data?.candidate;
    if (c) { setLoaded(true); setStatus(c.status); setForm({ phone: c.phone || "", position: c.position || "", experience: String(c.experience), location: c.location || "", skills: (c.skills || []).join(", ") }); }
  }, [me.state, me.data, me.error]);

  const onChange = (e) => { setForm((p) => ({ ...p, [e.target.name]: e.target.value })); setErrors((p) => ({ ...p, [e.target.name]: "" })); setMessage({ type: "", text: "" }); };

  const submit = async (ev) => {
    ev.preventDefault();
    const er = {};
    if (form.phone && !/^\+?\d{10,15}$/.test(form.phone.replace(/[\s-]/g, ""))) er.phone = "Enter a valid phone number (10–15 digits)";
    if (form.experience === "" || Number(form.experience) < 0 || Number(form.experience) > 50) er.experience = "Experience must be between 0 and 50";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const r = await candidatesApi.updateMe({ ...form, experience: Number(form.experience) });
      setLoaded(true); setStatus(r.candidate.status);
      setMessage({ type: "success", text: "Your details were saved." });
    } catch (e) { setErrors(fieldErrors(e)); setMessage({ type: "error", text: describeError(e) }); }
    finally { setBusy(false); }
  };

  if (loading) return <p className="state">Loading…</p>;
  if (loadError) return <p className="state error">{describeError(loadError)} <button className="btn btn-sm" onClick={() => me.reload()}>Try again</button></p>;
  return (
    <section className="card narrow">
      <h2>My candidate details</h2>
      {!loaded && <Alert type="info">You have not created your candidate profile yet. Save this form to create it. Recruiters can then find you.</Alert>}
      <Alert type={message.type || "info"}>{message.text}</Alert>
      <form className="form" onSubmit={submit} noValidate>
        <label>Name<input value={user.name} disabled /></label>
        <label>Email<input value={user.email} disabled /></label>
        {loaded && <label>Application status<input value={status} disabled /></label>}
        <label>Phone<input name="phone" value={form.phone} onChange={onChange} /><FieldError message={errors.phone} /></label>
        <label>Current position<input name="position" value={form.position} onChange={onChange} /></label>
        <label>Experience (years)<input name="experience" type="number" min="0" max="50" value={form.experience} onChange={onChange} /><FieldError message={errors.experience} /></label>
        <label>Location<input name="location" value={form.location} onChange={onChange} /></label>
        <label>Skills (comma separated)<input name="skills" value={form.skills} onChange={onChange} /></label>
        <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save details"}</button>
      </form>
    </section>
  );
}
