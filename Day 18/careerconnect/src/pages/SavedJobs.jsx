import { Link } from "react-router-dom";
import { useSavedJobs } from "../context/SavedJobsContext";
import { salary } from "../utils/format";

export default function SavedJobs() {
  const { saved, removeJob } = useSavedJobs();
  return (
    <section>
      <h2>Saved jobs ({saved.length})</h2>
      {saved.length === 0 && <p className="state">You have not saved any jobs yet. <Link to="/jobs">Browse jobs</Link></p>}
      <div className="grid">
        {saved.map((j) => (
          <article className="card" key={j._id}>
            <h3>{j.title}</h3><p className="muted">{j.company?.name} · {j.location}</p><p>{salary(j)}</p>
            <div className="row"><Link className="btn" to={`/jobs/${j._id}`}>View & Apply</Link><button className="btn btn-outline" onClick={() => removeJob(j._id)}>Remove</button></div>
          </article>
        ))}
      </div>
    </section>
  );
}
