import { useState } from "react";

const initialFormData = {
  fullName: "",
  email: "",
  phone: "",
  experience: "",
  currentLocation: "",
  resumeFilename: "",
  coverLetter: "",
};

function validate(data) {
  const errors = {};

  if (!data.fullName.trim()) errors.fullName = "Enter your full name.";

  if (!data.email.trim()) {
    errors.email = "Enter your email address.";
  } else if (!/^\S+@\S+\.\S+$/.test(data.email.trim())) {
    errors.email = "Enter a valid email, like name@example.com.";
  }

  if (!data.phone.trim()) errors.phone = "Enter your phone number.";

  if (data.experience === "") {
    errors.experience = "Enter your years of experience (0 if you're a fresher).";
  } else if (Number(data.experience) < 0) {
    errors.experience = "Experience can't be negative.";
  }

  if (!data.coverLetter.trim()) errors.coverLetter = "Write a short cover letter.";

  return errors;
}

export default function ApplicationForm({ job, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validate(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      onSubmit(job, formData);
      setFormData(initialFormData); // clear the fields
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
    errors[name] ? (
      <span className="error" id={`${name}-error`} role="alert">{errors[name]}</span>
    ) : null;

  return (
    <section className="panel" id="application-panel" aria-labelledby="apply-title">
      <div className="apply-job">
        <p className="label">Applying for:</p>
        <h2 id="apply-title">{job.title}</h2>
        <p className="label">Company:</p>
        <p className="apply-company">{job.company}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="form">
        <div className="field">
          <label htmlFor="fullName">Full name</label>
          <input type="text" autoComplete="name" {...fieldProps("fullName")} />
          {error("fullName")}
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="email">Email</label>
            <input type="email" autoComplete="email" {...fieldProps("email")} />
            {error("email")}
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input type="tel" autoComplete="tel" {...fieldProps("phone")} />
            {error("phone")}
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="experience">Experience (years)</label>
            <input type="number" min="0" max="50" {...fieldProps("experience")} />
            {error("experience")}
          </div>
          <div className="field">
            <label htmlFor="currentLocation">Current location</label>
            <input type="text" autoComplete="address-level2" {...fieldProps("currentLocation")} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="resumeFilename">Resume filename</label>
          <input type="text" placeholder="e.g. dhiraj-resume.pdf" {...fieldProps("resumeFilename")} />
        </div>

        <div className="field">
          <label htmlFor="coverLetter">Cover letter</label>
          <textarea rows="5" {...fieldProps("coverLetter")} />
          {error("coverLetter")}
        </div>

        <div className="button-row">
          <button type="submit" className="btn primary">Submit application</button>
          <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </section>
  );
}
