import { useState } from "react";
import CandidateCounter from "./components/CandidateCounter.jsx";
import Clock from "./components/Clock.jsx";
import LoadJobs from "./components/LoadJobs.jsx";

const TABS = [
  { id: "counter", label: "Candidate Counter", view: <CandidateCounter /> },
  { id: "clock", label: "Current Time", view: <Clock /> },
  { id: "jobs", label: "Load Jobs", view: <LoadJobs /> },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("counter");
  const current = TABS.find((tab) => tab.id === activeTab);

  return (
    <div className="app">
      <header>
        <h1>Day 9 · useEffect Practical Exercises</h1>
        <nav className="tabs" aria-label="Exercises">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={tab.id === activeTab ? "tab active" : "tab"}
              aria-current={tab.id === activeTab ? "page" : undefined}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>
      {/* Switching tabs unmounts the old component, which runs its effect cleanup. */}
      <main className="panel">{current.view}</main>
    </div>
  );
}
