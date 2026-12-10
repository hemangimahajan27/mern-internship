import { useState } from "react";

const initialFormData = {
  fullName: "",
  email: "",
  phone: "",
  position: "",
  experience: "",
  location: "",
  skills: "",
  coverLetter: "",
};

const positions = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "UI/UX Designer",
  "Data Analyst",
  "DevOps Engineer",
  "QA Engineer",
];

const requiredFields = {
  fullName: "Full name",
  email: "Email",
  phone: "Phone",
  position: "Position",
  experience: "Experience",
  location: "Location",
  skills: "Skills",
  coverLetter: "Cover letter",
};

function validate(data) {
  const errors = {};

  Object.entries(requiredFields).forEach(([field, label]) => {
    if (!String(data[field]).trim()) {
      errors[field] = `${label} is required.`;
    }
  });

  if (!errors.email && !/^\S+@\S+\.\S+$/.test(data.email.trim())) {
    errors.email = "Enter a valid email address, like name@example.com.";
  }

  if (!errors.phone && !/^\+?[0-9\s-]{10,15}$/.test(data.phone.trim())) {
    errors.phone = "Enter a valid phone number with 10 to 15 digits.";
  }

  if (!errors.experience && (Number(data.experience) < 0 || Number(data.experience) > 50)) {
    errors.experience = "Experience must be between 0 and 50 years.";
  }

  return errors;
}

export default function RegistrationForm() {
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  // One handler for every field: the input's name matches the key in formData.
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear a field's error as soon as the user edits it.
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (isSubmitted) setIsSubmitted(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validate(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      console.log("Candidate registered:", formData);
      setIsSubmitted(true);
      setFormData(initialFormData);
    } else {
      setIsSubmitted(false);
    }
  };

  const handleReset = () => {
    setFormData(initialFormData);
    setErrors({});
    setIsSubmitted(false);
  };

  const renderError = (field) =>
    errors[field] ? (
      <span className="error" id={`${field}-error`} role="alert">
        {errors[field]}
      </span>
    ) : null;

  const fieldProps = (field) => ({
    id: field,
    name: field,
    value: formData[field],
    onChange: handleChange,
    "aria-invalid": errors[field] ? "true" : "false",
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
    className: errors[field] ? "input invalid" : "input",
  });

  return (
    <section>
      <h2>Candidate Registration</h2>
      <p className="muted">All fields are required.</p>

      {isSubmitted && (
        <p className="success" role="status">
          Thanks! Your registration was submitted successfully.
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="form">
        <div className="field">
          <label htmlFor="fullName">Full name</label>
          <input type="text" autoComplete="name" {...fieldProps("fullName")} />
          {renderError("fullName")}
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="email">Email</label>
            <input type="email" autoComplete="email" {...fieldProps("email")} />
            {renderError("email")}
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input type="tel" autoComplete="tel" {...fieldProps("phone")} />
            {renderError("phone")}
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="position">Position</label>
            <select {...fieldProps("position")}>
              <option value="">Select a position</option>
              {positions.map((position) => (
                <option key={position} value={position}>
                  {position}
                </option>
              ))}
            </select>
            {renderError("position")}
          </div>
          <div className="field">
            <label htmlFor="experience">Experience (years)</label>
            <input type="number" min="0" max="50" {...fieldProps("experience")} />
            {renderError("experience")}
          </div>
        </div>

        <div className="field">
          <label htmlFor="location">Location</label>
          <input type="text" autoComplete="address-level2" {...fieldProps("location")} />
          {renderError("location")}
        </div>

        <div className="field">
          <label htmlFor="skills">Skills (comma separated)</label>
          <input type="text" placeholder="React, JavaScript, CSS" {...fieldProps("skills")} />
          {renderError("skills")}
        </div>

        <div className="field">
          <label htmlFor="coverLetter">Cover letter</label>
          <textarea rows="5" {...fieldProps("coverLetter")} />
          {renderError("coverLetter")}
        </div>

        <div className="button-row">
          <button type="submit" className="btn primary">
            Submit registration
          </button>
          <button type="button" className="btn ghost" onClick={handleReset}>
            Reset form
          </button>
        </div>
      </form>
    </section>
  );
}
