import { useMemo, useState } from "react";
import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import StatsSection from "./components/StatsSection";
import JobList from "./components/JobList";
import Footer from "./components/Footer";
import { jobs } from "./data/jobs";
import { stats } from "./data/stats";

function App() {
  const [search, setSearch] = useState("");

  const filteredJobs = useMemo(() => {
    const searchText = search.trim().toLowerCase();
    if (!searchText) return jobs;
    return jobs.filter((job) =>
      [job.title, job.company, job.location, job.salary, job.experience, job.employmentType, ...job.skills]
        .some((value) => value.toLowerCase().includes(searchText))
    );
  }, [search]);

  const handleApply = (title, company) => {
    alert(`You selected ${title} at ${company}. Application functionality can be added next!`);
  };

  return (
    <>
      <Header />
      <main>
        <div id="home">
          <HeroSection
            title="Find Your Next Career Opportunity"
            description="Discover exciting job opportunities from top companies across India."
            search={search}
            setSearch={setSearch}
          />
        </div>
        <StatsSection stats={stats} />
        <div id="jobs">
          <JobList jobs={filteredJobs} onApply={handleApply} />
        </div>
        <section className="companies-strip" id="companies">
          <p>Build your future with opportunities from growing teams across India.</p>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default App;
