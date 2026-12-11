import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const next = {};
    if (formData.name.trim().length < 3) next.name = "Name must be at least 3 characters.";
    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) next.email = "Enter a valid email.";
    if (formData.password.length < 6) next.password = "Password must be at least 6 characters.";
    if (formData.confirmPassword !== formData.password) next.confirmPassword = "Passwords do not match.";
    setErrors(next);

    if (Object.keys(next).length === 0) {
      navigate("/login", { state: { message: "Account created. Please log in." } });
    }
  };

  const field = (name, label, type, autoComplete) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} autoComplete={autoComplete} className={errors[name] ? "input invalid" : "input"} value={formData[name]} onChange={handleChange} />
      {errors[name] && <span className="error" role="alert">{errors[name]}</span>}
    </div>
  );

  return (
    <section className="auth">
      <h1>Register</h1>
      <form onSubmit={handleSubmit} noValidate className="form">
        {field("name", "Full name", "text", "name")}
        {field("email", "Email", "email", "email")}
        {field("password", "Password", "password", "new-password")}
        {field("confirmPassword", "Confirm password", "password", "new-password")}
        <button type="submit" className="btn primary">Create account</button>
      </form>
      <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
    </section>
  );
}
