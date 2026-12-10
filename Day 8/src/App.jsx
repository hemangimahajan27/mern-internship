import { useState } from "react";
import Counter from "./components/Counter.jsx";
import JobSearch from "./components/JobSearch.jsx";
import RegistrationForm from "./components/RegistrationForm.jsx";

const TABS = [
  { id: "counter", label: "Counter", view: <Counter /> },
  { id: "jobs", label: "Job Search", view: <JobSearch /> },
  { id: "register", label: "Registration", view: <RegistrationForm /> },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("counter");
  const current = TABS.find((tab) => tab.id === activeTab);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Day 8 · React Practical Exercises</h1>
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
      <main className="panel">{current.view}</main>
    </div>
  );
}
