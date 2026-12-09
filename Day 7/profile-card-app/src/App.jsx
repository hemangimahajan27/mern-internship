import ProfileCard from "./components/ProfileCard";
import Button from "./components/Button";
import JobList from "./components/JobList";
import ApplicationSummary from "./components/ApplicationSummary";
import "./App.css";

function App() {
    return (
        <div className="app">
            <h1>Developer Profiles</h1>

            {/* Profile Card Practice */}
            <ProfileCard
                name="Amit Sharma"
                role="MERN Developer"
                location="Bangalore"
                experience={2}
                skills={["React", "Node.js", "MongoDB"]}
                isAvailable={true}
            />

            <ProfileCard
                name="Priya Patil"
                role="Python Developer"
                location="Pune"
                experience={1}
                skills={["Python", "Django", "MySQL"]}
                isAvailable={false}
            />

            {/* Reusable Button Practice */}
            <div className="button-section">
                <h2>Reusable Button Examples</h2>

                <Button label="Apply Now" variant="primary" />

                <Button label="Save Job" variant="secondary" />

                <Button
                    label="Unavailable"
                    variant="secondary"
                    disabled
                />
            </div>

            {/* Job List Practice */}
            <JobList />

            {/* Parent-Child Communication Practical */}
            <div className="communication-section">
                <h2>Component Communication Practice</h2>
                <ApplicationSummary />
            </div>
        </div>
    );
}

export default App;