import { useState } from "react";
import { getSimulateError, setSimulateError } from "../services/apiConfig.js";

// Development-only switch: makes every simulated API call fail so the error UI can be tested.
export default function DevControl() {
  const [enabled, setEnabled] = useState(getSimulateError());

  const handleChange = (event) => {
    setSimulateError(event.target.checked);
    setEnabled(event.target.checked);
  };

  return (
    <label className="dev-control">
      <input type="checkbox" checked={enabled} onChange={handleChange} />
      Simulate API error
    </label>
  );
}
