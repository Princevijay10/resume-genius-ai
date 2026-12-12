import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiBriefcase, FiFileText, FiTarget, FiTrendingUp, FiZap } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Layout from "../components/Layout";
import "./Dashboard.css";

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const [dashboardData, resumeData] = await Promise.all([
        api.getDashboard(),
        api.getMyResumes()
      ]);
      setDashboard(dashboardData);
      setResumes(Array.isArray(resumeData) ? resumeData : []);
    } catch (err) {
      console.log("Dashboard refresh failed:", err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(loadDashboard, 15000);
    return () => clearInterval(timer);
  }, [loadDashboard]);

  const latestResume = resumes[0];
  const latestScore = dashboard?.stats?.latestAtsScore || latestResume?.atsScore || 0;
  const totalResumes = dashboard?.stats?.totalResumes ?? resumes.length;

  const stats = useMemo(() => [
    { title: "Total Resumes", value: totalResumes, icon: <FiFileText />, growth: "Live" },
    { title: "Latest ATS Score", value: `${latestScore}%`, icon: <FiTarget />, growth: "Live" },
    { title: "Saved Skills", value: latestResume?.skills ? latestResume.skills.split(",").filter(Boolean).length : 0, icon: <FiTrendingUp />, growth: "Latest" },
    { title: "Job Matches", value: latestResume?.skills ? "Ready" : "Add Skills", icon: <FiBriefcase />, growth: "Live" }
  ], [latestResume, latestScore, totalResumes]);

  return (
    <Layout>
      <div className="dashboard">
        <div className="dashboard-hero glass-card">
          <div>
            <h1>Welcome back, {dashboard?.user?.name || user?.name || "User"}</h1>
            <p>
              Your dashboard updates automatically from your saved resumes and latest ATS score.
            </p>
            <button className="gradient-btn" onClick={() => navigate("/resume-builder")}>
              Build Resume
            </button>
          </div>
          <div className="hero-circle">
            <FiZap />
          </div>
        </div>

        {loading && <p style={{ color: "#4F46E5", fontWeight: 700 }}>Loading latest details...</p>}

        <div className="stats-grid">
          {stats.map((item) => (
            <div className="stat-card glass-card" key={item.title}>
              <div className="stat-top">
                <div className="stat-icon">{item.icon}</div>
                <span className="growth">{item.growth}</span>
              </div>
              <h2>{item.value}</h2>
              <p>{item.title}</p>
            </div>
          ))}
        </div>

        <div className="dashboard-grid">
          <div className="chart-card glass-card">
            <div className="card-header">
              <h3>Latest Resume</h3>
            </div>
            {latestResume ? (
              <div style={styles.latestBox}>
                <h2>{latestResume.name || "Untitled Resume"}</h2>
                <p>{latestResume.email || "No email added"}</p>
                <p>{latestResume.skills || "No skills added"}</p>
                <button className="gradient-btn" onClick={() => navigate("/my-resumes")}>
                  View My Resumes
                </button>
              </div>
            ) : (
              <div style={styles.latestBox}>
                <h2>No resume saved yet</h2>
                <p>Create and save your first resume to see real dashboard details here.</p>
                <button className="gradient-btn" onClick={() => navigate("/resume-builder")}>
                  Create Resume
                </button>
              </div>
            )}
          </div>

          <div className="ats-card glass-card">
            <h3>ATS Resume Score</h3>
            <div className="score-circle"><span>{latestScore}%</span></div>
            <p>{latestScore ? "Latest saved ATS score from your resume." : "Save a resume or check ATS score to update this."}</p>
            <button className="gradient-btn" onClick={() => navigate("/ats-score")}>
              Check ATS Score
            </button>
          </div>
        </div>

        <div className="quick-section">
          <h2 className="section-title">Quick Actions</h2>
          <div className="quick-grid">
            <div className="quick-card glass-card" style={{ cursor: "pointer" }} onClick={() => navigate("/resume-builder")}>
              <h3>Create Resume</h3>
              <p>Build and save your ATS-friendly resume.</p>
            </div>
            <div className="quick-card glass-card" style={{ cursor: "pointer" }} onClick={() => navigate("/jobs", { state: { skills: latestResume?.skills || "" } })}>
              <h3>Find Jobs</h3>
              <p>Search jobs based on your latest resume skills.</p>
            </div>
            <div className="quick-card glass-card" style={{ cursor: "pointer" }} onClick={() => navigate("/career-ai")}>
              <h3>Career AI</h3>
              <p>Get career suggestions from your real profile.</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

const styles = {
  latestBox: {
    minHeight: 260,
    borderRadius: 16,
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    padding: 24,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: 12
  }
};

export default Dashboard;
