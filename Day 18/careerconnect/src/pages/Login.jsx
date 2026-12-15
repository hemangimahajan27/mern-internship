import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FieldError from "../components/FieldError";
import { EMAIL_RE } from "../utils/format";
import { homeFor } from "../utils/roles";

export default function Login() {
  const { login, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => { setForm((p) => ({ ...p, [e.target.name]: e.target.value })); setErrors((p) => ({ ...p, [e.target.name]: "" })); setError(""); clearSessionMessage(); };

  const submit = async (ev) => {
    ev.preventDefault();
    const er = {};
    if (!form.email.trim()) er.email = "Email is required"; else if (!EMAIL_RE.test(form.email.trim())) er.email = "Enter a valid email";
    if (!form.password) er.password = "Password is required";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      const dest = location.state?.from || homeFor(user.role);
      navigate(dest, { replace: true });
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  return (
    <form className="card form narrow" onSubmit={submit} noValidate>
      <h2>Login</h2>
      {sessionMessage && <p className="notice">{sessionMessage}</p>}
      {error && <p className="state error">{error}</p>}
      <label>Email<input name="email" type="email" autoComplete="username" value={form.email} onChange={onChange} /><FieldError message={errors.email} /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" value={form.password} onChange={onChange} /><FieldError message={errors.password} /></label>
      <button className="btn" disabled={busy}>{busy ? "Signing in…" : "Login"}</button>
      <p className="muted">New here? <Link to="/register">Create an account</Link></p>
    </form>
  );
}
