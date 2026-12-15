import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import FieldError from "../components/FieldError";
import { date } from "../utils/format";

const ROLES = ["candidate", "recruiter", "admin"];

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [role, setRole] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "recruiter" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try { setUsers((await adminApi.users({ role })).users); setState("ok"); setError(""); } catch (e) { setError(e.message); setState("error"); }
  }, [role]);
  useEffect(() => { load(); }, [load]);

  const onChange = (e) => { setForm((p) => ({ ...p, [e.target.name]: e.target.value })); setErrors((p) => ({ ...p, [e.target.name]: "" })); };
  const create = async (ev) => {
    ev.preventDefault(); setMessage("");
    try { await adminApi.create(form); setForm({ name: "", email: "", password: "", role: "recruiter" }); setErrors({}); setMessage("Account created."); load(); }
    catch (e) { if (e.errors && Object.keys(e.errors).length) setErrors(e.errors); else setError(e.message); }
  };
  const patch = async (u, body) => { setError(""); try { await adminApi.update(u.id, body); load(); } catch (e) { setError(e.message); } };

  return (
    <section>
      <h2>User management</h2>
      <h3>Create a recruiter or admin account</h3>
      <form className="card form grid2" onSubmit={create} noValidate>
        <label>Name<input name="name" value={form.name} onChange={onChange} /><FieldError message={errors.name} /></label>
        <label>Email<input name="email" value={form.email} onChange={onChange} /><FieldError message={errors.email} /></label>
        <label>Temporary password<input name="password" type="password" autoComplete="new-password" value={form.password} onChange={onChange} /><FieldError message={errors.password} /></label>
        <label>Role<select name="role" value={form.role} onChange={onChange}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
        <div className="span2 row"><button className="btn">Create account</button>{message && <span className="success-text">{message}</span>}</div>
      </form>

      <div className="row between"><h3>All users ({users.length})</h3><select value={role} onChange={(e) => setRole(e.target.value)}><option value="">All roles</option>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></div>
      {state === "loading" && <p className="state">Loading users…</p>}
      {error && <p className="state error">{error}</p>}
      {state === "ok" && users.map((u) => (
        <article className="card row between" key={u.id}>
          <div><strong>{u.name}</strong> <span className={`role role-${u.role}`}>{u.role}</span> {!u.isActive && <span className="status status-Rejected">deactivated</span>}<br /><span className="muted">{u.email} · joined {date(u.createdAt)}</span></div>
          <div className="row">
            <select value={u.role} disabled={u.id === me.id} onChange={(e) => patch(u, { role: e.target.value })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
            <button className="btn btn-outline btn-sm" disabled={u.id === me.id} onClick={() => patch(u, { isActive: !u.isActive })}>{u.isActive ? "Deactivate" : "Activate"}</button>
          </div>
        </article>
      ))}
    </section>
  );
}
