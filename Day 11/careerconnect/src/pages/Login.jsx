import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const next = {};
    if (!formData.email.trim()) next.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) next.email = "Enter a valid email.";
    if (!formData.password) next.password = "Password is required.";
    setErrors(next);

    // Basic interface only: real authentication arrives with the backend.
    if (Object.keys(next).length === 0) navigate("/dashboard");
  };

  return (
    <section className="auth">
      <h1>Login</h1>
      {location.state?.message && <p className="banner success" role="status">{location.state.message}</p>}

      <form onSubmit={handleSubmit} noValidate className="form">
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" className={errors.email ? "input invalid" : "input"} value={formData.email} onChange={handleChange} />
          {errors.email && <span className="error" role="alert">{errors.email}</span>}
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" className={errors.password ? "input invalid" : "input"} value={formData.password} onChange={handleChange} />
          {errors.password && <span className="error" role="alert">{errors.password}</span>}
        </div>
        <button type="submit" className="btn primary">Log in</button>
      </form>

      <p className="muted">No account? <Link to="/register">Register</Link></p>
    </section>
  );
}
