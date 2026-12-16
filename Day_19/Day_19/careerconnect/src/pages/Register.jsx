import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import FieldError from "../components/FieldError";
import { EMAIL_RE } from "../utils/format";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => { setForm((p) => ({ ...p, [e.target.name]: e.target.value })); setErrors((p) => ({ ...p, [e.target.name]: "" })); setError(""); };

  const submit = async (ev) => {
    ev.preventDefault();
    const er = {};
    if (form.name.trim().length < 2) er.name = "Name is required (min 2 characters)";
    if (!form.email.trim()) er.email = "Email is required"; else if (!EMAIL_RE.test(form.email.trim())) er.email = "Enter a valid email";
    if (form.password.length < 8) er.password = "Password must be at least 8 characters";
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) er.password = "Password must contain a letter and a number";
    if (form.confirm !== form.password) er.confirm = "Passwords do not match";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await authApi.register({ name: form.name, email: form.email, password: form.password }); // role is not sent: the server decides
      await login(form.email, form.password);
      navigate("/candidate/dashboard", { replace: true });
    } catch (e) {
      if (e.errors && Object.keys(e.errors).length) setErrors(e.errors); else setError(e.message);
    } finally { setBusy(false); }
  };

  return (
    <form className="card form narrow" onSubmit={submit} noValidate>
      <h2>Create candidate account</h2>
      {error && <p className="state error">{error}</p>}
      <label>Full name<input name="name" value={form.name} onChange={onChange} /><FieldError message={errors.name} /></label>
      <label>Email<input name="email" type="email" value={form.email} onChange={onChange} /><FieldError message={errors.email} /></label>
      <label>Password<input name="password" type="password" autoComplete="new-password" value={form.password} onChange={onChange} /><FieldError message={errors.password} /></label>
      <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={onChange} /><FieldError message={errors.confirm} /></label>
      <button className="btn" disabled={busy}>{busy ? "Creating…" : "Register"}</button>
      <p className="muted">Recruiter and admin accounts are created by an administrator. Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
