import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import api from "../services/api";

function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.getDashboard().then(setData).catch(console.log);
  }, []);

  return (
    <Layout
      title="Dashboard"
      subtitle={data?.message || "Your career assistant overview"}
    >
      <div className="stats-row">
        <div className="card stat-card">
          <h2>{data?.stats?.totalResumes ?? 0}</h2>
          <p>Total Resumes</p>
        </div>
        <div className="card stat-card">
          <h2>{data?.stats?.latestAtsScore ?? 0}%</h2>
          <p>Latest ATS Score</p>
        </div>
        <div className="card stat-card">
          <h2>AI</h2>
          <p>Career + Interview Tools</p>
        </div>
      </div>

      <div className="action-grid">
        <div className="card action-card">
          <h3>Build or Upload Resume</h3>
          <p>Create manually or upload PDF, DOCX, or image for parsing.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate("/resume-builder")}
          >
            Open Resume Builder
          </button>
        </div>

        <div className="card action-card">
          <h3>Job Matches</h3>
          <p>See roles matched to your skills with gap analysis.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate("/jobs")}
          >
            View Jobs
          </button>
        </div>

        <div className="card action-card">
          <h3>Career Suggestions</h3>
          <p>AI recommends paths and skills to learn next.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/career")}
          >
            Get Suggestions
          </button>
        </div>

        <div className="card action-card">
          <h3>Interview Prep</h3>
          <p>Generate technical, HR, and situational questions.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/interview-prep")}
          >
            Start Prep
          </button>
        </div>
      </div>
    </Layout>
  );
}

export default Dashboard;
