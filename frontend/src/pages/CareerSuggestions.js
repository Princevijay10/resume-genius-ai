import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

const emptyProfile = {
  name: "",
  skills: "",
  education: "",
  experience: ""
};

function CareerSuggestions() {
  const [profile, setProfile] = useState(emptyProfile);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadProfile = async () => {
    try {
      const resumes = await api.getMyResumes();
      if (resumes[0]) {
        setProfile({
          name: resumes[0].name || "",
          skills: resumes[0].skills || "",
          education: resumes[0].education || "",
          experience: resumes[0].experience || ""
        });
      }
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await api.getCareerSuggestions(profile);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout
      title="AI Career Suggestions"
      subtitle="Career paths and skills to learn based on your profile"
    >
      <form className="card form-card" onSubmit={submit}>
        <input
          placeholder="Name"
          value={profile.name}
          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
        />
        <textarea
          placeholder="Skills"
          value={profile.skills}
          onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
          rows={3}
        />
        <textarea
          placeholder="Education"
          value={profile.education}
          onChange={(e) => setProfile({ ...profile, education: e.target.value })}
          rows={2}
        />
        <textarea
          placeholder="Experience"
          value={profile.experience}
          onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
          rows={3}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Analyzing with AI..." : "Get Suggestions"}
        </button>
      </form>

      {error && <p className="error-msg">{error}</p>}

      {result && (
        <div className="career-results">
          <section className="card">
            <h2>Recommended Career Paths</h2>
            <div className="career-grid">
              {(result.careerPaths || []).map((c, i) => (
                <article key={i} className="career-card">
                  <h3>{c.title}</h3>
                  <span className="match-badge">{c.matchPercent}% fit</span>
                  <p>{c.reason}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="card">
            <h2>Skills to Learn Next</h2>
            <ul className="skills-learn-list">
              {(result.skillsToLearn || []).map((s, i) => (
                <li key={i}>
                  <strong>{s.skill}</strong> — {s.reason}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </Layout>
  );
}

export default CareerSuggestions;
