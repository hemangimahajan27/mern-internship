import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ApiRequestError } from "../services/apiClient.js";
import { createCandidate } from "../services/candidateService.js";
import { STATUSES } from "../data/constants.js";

function validate(data) {
  const errors = {};

  if (!data.name.trim()) errors.name = "Name is required.";
  else if (data.name.trim().length < 3) errors.name = "Name must be at least 3 characters.";

  if (!data.email.trim()) errors.email = "Email is required.";
  else if (!/^\S+@\S+\.\S+$/.test(data.email.trim())) errors.email = "Enter a valid email, like name@example.com.";

  if (!data.phone.trim()) errors.phone = "Phone is required.";
  else if (!/^\+?[0-9\s-]{10,15}$/.test(data.phone.trim())) errors.phone = "Enter a valid phone number (10 to 15 digits).";

  if (!data.position.trim()) errors.position = "Position is required.";

  if (data.experience === "") errors.experience = "Experience is required (use 0 for a fresher).";
  else if (Number(data.experience) < 0 || Number(data.experience) > 50) errors.experience = "Experience must be between 0 and 50 years.";

  if (!data.location.trim()) errors.location = "Location is required.";

  if (!data.status) errors.status = "Choose a status.";

  if (!data.skills.split(",").some((skill) => skill.trim())) errors.skills = "Enter at least one skill.";

  return errors;
}

export default function AddCandidate() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Arriving from a job's Apply button: /candidates/new?position=MERN%20Stack%20Developer
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    position: searchParams.get("position") || "",
    experience: "",
    location: "",
    status: "Applied",
    skills: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate(formData);
    setErrors(validationErrors);
    setSubmitError("");
    if (Object.keys(validationErrors).length > 0) return;

    try {
      setSubmitting(true);
      const created = await createCandidate({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        currentPosition: formData.position.trim(),
        experience: Number(formData.experience),
        location: formData.location.trim(),
        status: formData.status,
        skills: formData.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
      });
      navigate("/candidates", { state: { message: `${created.name} was added successfully.` } });
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 409) {
        // Duplicate email: show it next to the email field.
        setErrors({ email: err.message });
      } else {
        setSubmitError(`Could not save the candidate: ${err.message}`);
      }
      setSubmitting(false);
    }
  };

  const fieldProps = (name) => ({
    id: name,
    name,
    value: formData[name],
    onChange: handleChange,
    className: errors[name] ? "input invalid" : "input",
    "aria-invalid": errors[name] ? "true" : "false",
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  const error = (name) =>
    errors[name] ? (<span className="error" id={`${name}-error`} role="alert">{errors[name]}</span>) : null;

  return (
    <section>
      <p><Link to="/candidates">← Back to candidates</Link></p>
      <h1>Add Candidate</h1>

      <form onSubmit={handleSubmit} noValidate className="form">
        <div className="grid-2">
          <div className="field">
            <label htmlFor="name">Name</label>
            <input type="text" autoComplete="name" {...fieldProps("name")} />
            {error("name")}
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input type="email" autoComplete="email" {...fieldProps("email")} />
            {error("email")}
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input type="tel" autoComplete="tel" {...fieldProps("phone")} />
            {error("phone")}
          </div>
          <div className="field">
            <label htmlFor="position">Current position</label>
            <input type="text" {...fieldProps("position")} />
            {error("position")}
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="experience">Experience (years)</label>
            <input type="number" min="0" max="50" {...fieldProps("experience")} />
            {error("experience")}
          </div>
          <div className="field">
            <label htmlFor="location">Location</label>
            <input type="text" {...fieldProps("location")} />
            {error("location")}
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="status">Status</label>
            <select {...fieldProps("status")}>
              {STATUSES.map((status) => (<option key={status} value={status}>{status}</option>))}
            </select>
            {error("status")}
          </div>
          <div className="field">
            <label htmlFor="skills">Skills (comma separated)</label>
            <input type="text" placeholder="React, Node.js, MongoDB" {...fieldProps("skills")} />
            {error("skills")}
          </div>
        </div>

        {submitError && <p className="banner danger" role="alert">{submitError}</p>}

        <div className="button-row">
          <button type="submit" className="btn primary" disabled={submitting}>
            {submitting ? "Saving…" : "Add candidate"}
          </button>
          <Link to="/candidates" className="btn">Cancel</Link>
        </div>
      </form>
    </section>
  );
}
