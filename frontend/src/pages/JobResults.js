import { useEffect, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import Layout from "../components/Layout";
import JobCard from "../components/JobCard";
import api from "../services/api";

function JobResults() {
  const location = useLocation();
  const initialSkills = location.state?.skills || "";
  const [jobs, setJobs] = useState([]);
  const [skills, setSkills] = useState(initialSkills);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const matchWithSkills = useCallback(async (skillText) => {
    setLoading(true);
    setError("");
    try {
      const data = await api.matchJobs({ skills: skillText });
      setJobs(data.jobs || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      if (initialSkills) {
        await matchWithSkills(initialSkills);
        return;
      }
      try {
        const resumes = await api.getMyResumes();
        const skillText = resumes[0]?.skills || "";
        if (skillText) setSkills(skillText);
        await matchWithSkills(skillText);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    init();
  }, [initialSkills, matchWithSkills]);

  const searchJobs = async (e) => {
    e.preventDefault();
    await matchWithSkills(skills);
  };

  return (
    <Layout
      title="Job Recommendations"
      subtitle="Matched to your skills using similarity scoring"
    >
      <form className="card search-form" onSubmit={searchJobs}>
        <label htmlFor="skills">Your skills (comma separated)</label>
        <textarea
          id="skills"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          placeholder="React, Node.js, MongoDB, JavaScript..."
          rows={3}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Matching..." : "Find Jobs"}
        </button>
      </form>

      {error && <p className="error-msg">{error}</p>}

      {loading && <p className="loading-msg">Finding best matches for you...</p>}

      {!loading && jobs.length === 0 && (
        <div className="card empty-state">
          <p>No matches yet. Add skills and try again, or build a resume first.</p>
        </div>
      )}

      <div className="jobs-grid">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
    </Layout>
  );
}

export default JobResults;
