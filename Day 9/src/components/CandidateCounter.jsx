import { useEffect, useState } from "react";

export default function CandidateCounter() {
  const [candidates, setCandidates] = useState([]);
  const [name, setName] = useState("");

  // Runs after the first render and again whenever the count changes.
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${candidates.length} Candidates`;

    // Cleanup: restore the old title before the next run or when unmounting.
    return () => {
      document.title = previousTitle;
    };
  }, [candidates.length]);

  const handleAdd = (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setCandidates((prev) => [...prev, { id: Date.now(), name: trimmed }]);
    setName("");
  };

  const handleRemove = (id) => {
    setCandidates((prev) => prev.filter((candidate) => candidate.id !== id));
  };

  return (
    <section>
      <h2>Candidate Counter</h2>
      <p className="muted">Add or remove candidates and watch the browser tab title change.</p>

      <p className="big-number" aria-live="polite">
        {candidates.length} <span>{candidates.length === 1 ? "candidate" : "candidates"}</span>
      </p>

      <form onSubmit={handleAdd} className="inline-form">
        <label htmlFor="candidate-name" className="sr-only">Candidate name</label>
        <input
          id="candidate-name"
          className="input"
          type="text"
          placeholder="Candidate name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" className="btn primary">Add candidate</button>
      </form>

      {candidates.length === 0 ? (
        <p className="notice">No candidates yet.</p>
      ) : (
        <ul className="plain-list">
          {candidates.map((candidate) => (
            <li key={candidate.id}>
              <span>{candidate.name}</span>
              <button type="button" className="link danger" onClick={() => handleRemove(candidate.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
