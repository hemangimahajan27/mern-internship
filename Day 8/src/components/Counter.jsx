import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);

  // Functional updates: always based on the latest state value.
  const handleIncrease = () => {
    setCount((prevCount) => prevCount + 1);
  };

  // Math.max keeps the count from ever dropping below zero.
  const handleDecrease = () => {
    setCount((prevCount) => Math.max(0, prevCount - 1));
  };

  const handleReset = () => {
    setCount(0);
  };

  return (
    <section>
      <h2>Counter</h2>
      <p className="muted">The count can't go below zero.</p>

      <p className="count" aria-live="polite">
        {count}
      </p>

      <div className="button-row">
        <button type="button" className="btn" onClick={handleDecrease} disabled={count === 0}>
          Decrease
        </button>
        <button type="button" className="btn primary" onClick={handleIncrease}>
          Increase
        </button>
        <button type="button" className="btn ghost" onClick={handleReset}>
          Reset
        </button>
      </div>
    </section>
  );
}
