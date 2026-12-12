import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./MyResumes.css";

function MyResumes() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchResumes = async () => {
    try {
      const data = await api.getMyResumes();
      setResumes(Array.isArray(data) ? data : []);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const deleteResume = async (id) => {
    if (!window.confirm("Delete this resume?")) return;
    await api.deleteResume(id);
    setResumes((r) => r.filter((x) => x._id !== id));
  };

  return (
    <section className="my-resumes-page">
      <div className="my-resumes-header">
        <div>
          <p className="eyebrow">Saved resumes</p>
          <h1>My Resumes</h1>
          <p>View, edit, or delete saved resumes from one clean workspace.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => navigate("/resume-builder")}>
          Create Resume
        </button>
      </div>

      {loading && <p className="loading-msg">Loading...</p>}

      {!loading && resumes.length === 0 && (
        <div className="card empty-state">
          <h2>No resumes yet</h2>
          <p>Create your first resume and it will appear here.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate("/resume-builder")}>
            Create Resume
          </button>
        </div>
      )}

      <div className="resumes-grid">
        {resumes.map((resume) => (
          <article key={resume._id} className="card resume-list-card">
            <div className="resume-card-top">
              <div>
                <h2>{resume.name || "Untitled Resume"}</h2>
                <p className="muted">{resume.email || "No email saved"}</p>
              </div>
              {resume.atsScore > 0 && (
                <span className="match-badge">ATS {resume.atsScore}%</span>
              )}
            </div>
            {resume.atsScore > 0 && (
              <div className="score-bar" aria-hidden="true">
                <span style={{ width: `${Math.min(resume.atsScore, 100)}%` }} />
              </div>
            )}
            <p className="clip">{resume.skills || "No skills added yet."}</p>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate("/resume-builder", { state: resume })}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => deleteResume(resume._id)}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default MyResumes;
