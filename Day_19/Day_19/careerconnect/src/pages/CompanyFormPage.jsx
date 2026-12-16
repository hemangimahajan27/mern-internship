import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { companiesApi } from "../services/api";
import useFetch from "../hooks/useFetch";
import DataState from "../components/DataState";
import FieldError from "../components/FieldError";
import Alert from "../components/Alert";
import { describeError, fieldErrors } from "../utils/errors";

const EMPTY = { name: "", industry: "", location: "", website: "" };

export default function CompanyFormPage() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const comp = useFetch(() => (editing ? companiesApi.get(id) : Promise.resolve(null)), [id, editing]);
  useEffect(() => { const c = comp.data?.company; if (c) setForm({ name: c.name, industry: c.industry || "", location: c.location || "", website: c.website || "" }); }, [comp.data]);

  const onChange = (e) => { setForm((p) => ({ ...p, [e.target.name]: e.target.value })); setErrors((p) => ({ ...p, [e.target.name]: "" })); };

  const submit = async (ev) => {
    ev.preventDefault(); setMessage("");
    if (!form.name.trim()) { setErrors({ name: "Company name is required" }); return; }
    setBusy(true);
    try {
      if (editing) { await companiesApi.update(id, form); navigate(`/companies/${id}`, { state: { notice: "Company updated." } }); }
      else { await companiesApi.create(form); navigate("/companies", { state: { notice: `Company "${form.name.trim()}" was created.` } }); }
    } catch (err) {
      const fe = fieldErrors(err);
      if (Object.keys(fe).length) setErrors(fe); else setMessage(describeError(err));
      if (err.status === 403) setMessage(describeError(err));
    } finally { setBusy(false); }
  };

  return (
    <section className="narrow">
      <Link to="/companies">← All companies</Link>
      <h2>{editing ? "Edit company" : "New company"}</h2>
      <Alert type="error" onClose={() => setMessage("")}>{message}</Alert>
      <DataState state={editing ? comp.state : "ok"} error={comp.error} onRetry={comp.reload}>
        <form className="card form" onSubmit={submit} noValidate>
          <label>Name<input name="name" value={form.name} onChange={onChange} /><FieldError message={errors.name} /></label>
          <label>Industry<input name="industry" value={form.industry} onChange={onChange} /></label>
          <label>Location<input name="location" value={form.location} onChange={onChange} /></label>
          <label>Website<input name="website" value={form.website} onChange={onChange} /></label>
          <button className="btn" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Create company"}</button>
        </form>
      </DataState>
    </section>
  );
}
