import { useId } from "react";

// A generic dropdown filter, used for candidate status and job location.
export default function StatusFilter({ label = "Status", allLabel = "All statuses", options, value, onChange }) {
  const id = useId();

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="input" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </div>
  );
}
