import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import api from "../services/api";

function MyResumes() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchResumes = async () => {
    try {
      const data = await api.getMyResumes();
      setResumes(data);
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
    <Layout title="My Resumes" subtitle="View, edit, or delete saved resumes">
      {loading && <p className="loading-msg">Loading...</p>}

      {!loading && resumes.length === 0 && (
        <div className="card empty-state">
          <p>No resumes yet.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate("/resume-builder")}>
            Create Resume
          </button>
        </div>
      )}

      <div className="resumes-grid">
        {resumes.map((resume) => (
          <article key={resume._id} className="card resume-list-card">
            <h2>{resume.name}</h2>
            <p className="muted">{resume.email}</p>
            {resume.atsScore > 0 && (
              <span className="match-badge">ATS {resume.atsScore}%</span>
            )}
            <p className="clip">{resume.skills}</p>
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
    </Layout>
  );
}

export default MyResumes;
