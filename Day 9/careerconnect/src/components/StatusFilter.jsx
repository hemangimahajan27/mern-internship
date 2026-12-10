import { STATUSES } from "../data/candidates.js";

export default function StatusFilter({ status, onStatusChange }) {
  return (
    <div className="field">
      <label htmlFor="status-filter">Status</label>
      <select
        id="status-filter"
        className="input"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
      >
        <option value="All">All statuses</option>
        {STATUSES.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </div>
  );
}
