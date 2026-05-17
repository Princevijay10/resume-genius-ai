import { useNavigate } from "react-router-dom";

function JobCard({ job }) {
  const navigate = useNavigate();

  const prepInterview = () => {
    navigate("/interview-prep", {
      state: {
        jobTitle: job.title,
        company: job.company,
        skills: (job.matchedSkills || []).join(", ")
      }
    });
  };

  return (
    <article className="card job-card">
      <div className="job-card-top">
        <div>
          <h3>{job.title}</h3>
          <p className="muted">{job.company} · {job.location}</p>
        </div>
        <span className="match-badge">{job.matchScore}% match</span>
      </div>

      <p className="job-meta">{job.type} · {job.salary}</p>

      {job.matchedSkills?.length > 0 && (
        <div className="tag-row">
          {job.matchedSkills.slice(0, 5).map((s) => (
            <span key={s} className="tag tag-green">{s}</span>
          ))}
        </div>
      )}

      {job.skillGaps?.length > 0 && (
        <p className="skill-gaps">
          Learn next: {job.skillGaps.slice(0, 3).join(", ")}
        </p>
      )}

      <div className="job-actions">
        <button type="button" className="btn btn-secondary" onClick={prepInterview}>
          Interview Prep
        </button>
        <a
          href={job.applyUrl}
          target="_blank"
          rel="noreferrer"
          className="btn btn-primary"
        >
          Apply
        </a>
      </div>
    </article>
  );
}

export default JobCard;
