import { Link, useParams } from "react-router-dom";
import { applicationsApi } from "../services/api";
import useFetch from "../hooks/useFetch";
import DataState from "../components/DataState";
import { date } from "../utils/format";

// GET /api/applications/:id. The backend returns 403 if this application belongs to someone else.
export default function ApplicationDetail() {
  const { id } = useParams();
  const { data, state, error, reload } = useFetch(() => applicationsApi.get(id), [id]);
  const a = data?.application;
  return (
    <section>
      <Link to="/my-applications">← My applications</Link>
      <DataState state={state} error={error} onRetry={error && error.status >= 500 ? reload : undefined}>
        {a && (
          <div className="card">
            <div className="row between"><h2>{a.jobId?.title || "Job no longer available"}</h2><span className={`status status-${a.status}`}>{a.status}</span></div>
            <p className="muted">{a.jobId?.company?.name} · {a.jobId?.location}</p>
            <dl className="details">
              <dt>Applied</dt><dd>{date(a.createdAt)}</dd>
              <dt>Phone</dt><dd>{a.phone}</dd>
              <dt>Experience</dt><dd>{a.experience} yrs</dd>
              <dt>Location</dt><dd>{a.location || "—"}</dd>
              <dt>Resume</dt><dd>{a.resumeFilename || "—"}</dd>
              <dt>Cover letter</dt><dd>{a.coverLetter}</dd>
            </dl>
          </div>
        )}
      </DataState>
    </section>
  );
}
