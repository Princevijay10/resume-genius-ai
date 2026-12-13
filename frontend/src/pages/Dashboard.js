import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiPlusCircle,
  FiLayout,
  FiFileText,
  FiShield,
  FiBriefcase,
  FiAward,
  FiSearch,
  FiRefreshCw,
  FiEdit2,
  FiCheckCircle,
  FiCircle,
  FiArrowRight,
  FiZap,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../services/api";
import "./Dashboard.css";

const CURATED_ROLES = [
  {
    id: "j1",
    type: "FULL-TIME",
    title: "Full Stack Web Developer (MERN)",
    company: "TechNova Solutions",
    location: "Bengaluru, Karnataka",
    category: "Tech & Engineering",
    remote: false,
    salary: "₹6.5L – ₹11.0L / year",
    skills: ["React", "Node.js", "MongoDB", "JavaScript", "REST API"],
    posted: "2 days ago",
  },
  {
    id: "j2",
    type: "REMOTE • INDIA",
    title: "Frontend React.js Engineer",
    company: "CloudScale India",
    location: "Remote (India)",
    category: "Tech & Engineering",
    remote: true,
    salary: "₹5.5L – ₹9.5L / year",
    skills: ["React", "JavaScript", "Tailwind CSS", "HTML", "CSS"],
    posted: "1 day ago",
  },
  {
    id: "j3",
    type: "FULL-TIME",
    title: "PHP & MySQL Web Developer",
    company: "Jaipur Digital Labs",
    location: "Jaipur, Rajasthan",
    category: "Tech & Engineering",
    remote: false,
    salary: "₹3.6L – ₹6.0L / year",
    skills: ["PHP", "MySQL", "JavaScript", "HTML", "CSS"],
    posted: "3 days ago",
  },
  {
    id: "j4",
    type: "HYBRID",
    title: "Software Engineer — Backend APIs",
    company: "FinEdge Systems",
    location: "Gurugram, Haryana",
    category: "Tech & Engineering",
    remote: false,
    salary: "₹7.0L – ₹12.5L / year",
    skills: ["Node.js", "Express", "MongoDB", "SQL", "Git"],
    posted: "Today",
  },
  {
    id: "j5",
    type: "REMOTE • INDIA",
    title: "Junior Data & Operations Analyst",
    company: "MetricPulse Analytics",
    location: "Remote (India)",
    category: "Analytics & Ops",
    remote: true,
    salary: "₹4.2L – ₹7.0L / year",
    skills: ["Excel", "SQL", "Python", "Data Analysis", "MS Office"],
    posted: "4 days ago",
  },
  {
    id: "j6",
    type: "FULL-TIME",
    title: "UI/UX & Web Designer",
    company: "PixelCraft Studio",
    location: "Pune, Maharashtra",
    category: "Design & Product",
    remote: false,
    salary: "₹4.5L – ₹8.0L / year",
    skills: ["Figma", "HTML", "CSS", "Responsive Web Design", "UI Design"],
    posted: "2 days ago",
  },
];

const FEATURED_TEMPLATES = [
  { id: "modern-emerald", name: "Modern Emerald Split", tag: "Modern", accent: "#0b3b36", layout: "split" },
  { id: "executive-navy", name: "Executive Navy Pro", tag: "Executive", accent: "#1e3a8a", layout: "split" },
  { id: "minimal-slate", name: "Minimalist ATS Clean", tag: "ATS Classic", accent: "#334155", layout: "single" },
  { id: "tech-dark", name: "Full-Stack Developer", tag: "Tech", accent: "#065f46", layout: "split" },
];

const Dashboard = () => {
  const { user, isGuest, isAuthenticated } = useAuth();
  const { showToast } = useTheme();
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] = useState("All");
  const [jobSearch, setJobSearch] = useState("");
  const [cloudResumes, setCloudResumes] = useState([]);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      setCloudResumes([]);
      return;
    }

    api
      .getMyResumes()
      .then((resumes) => {
        if (active && Array.isArray(resumes)) {
          setCloudResumes(
            resumes.map((r) => ({
              id: r._id,
              title: r.title || r.fullName || "Untitled Resume",
              updatedAt: r.updatedAt ? new Date(r.updatedAt).toLocaleDateString() : "Recently",
              atsScore: r.atsScore || 0,
              data: r,
            }))
          );
        }
      })
      .catch(() => {
        if (active) setCloudResumes([]);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.id]);

  const savedResumes = useMemo(() => {
    if (isGuest) {
      try {
        const guestList = JSON.parse(localStorage.getItem("rg_guest_resumes") || "[]");
        return Array.isArray(guestList) ? guestList : [];
      } catch {
        return [];
      }
    }

    if (cloudResumes.length > 0) return cloudResumes;

    try {
      const userKey = user?.id ? `rg_resumes_${user.id}` : "rg_resumes";
      const list = JSON.parse(localStorage.getItem(userKey) || "[]");
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }, [isGuest, cloudResumes, user?.id]);

  const primaryResume = savedResumes[0]?.data || null;

  const readiness = useMemo(() => {
    if (!primaryResume) {
      return { percent: 0, personal: false, experience: false, skills: false, education: false, atsScore: 0 };
    }
    const personal = Boolean((primaryResume.fullName || primaryResume.name) && primaryResume.email);
    const experience = Array.isArray(primaryResume.experience) && primaryResume.experience.length > 0;
    const skillsArr = Array.isArray(primaryResume.skills)
      ? primaryResume.skills
      : String(primaryResume.skills || "").split(",").map((s) => s.trim()).filter(Boolean);
    const skills = skillsArr.length >= 3;
    const education = Array.isArray(primaryResume.education) && primaryResume.education.length > 0;

    const checks = [personal, experience, skills, education];
    const doneCount = checks.filter(Boolean).length;
    const percent = Math.round((doneCount / checks.length) * 100);

    let atsScore = Number(savedResumes[0]?.atsScore || primaryResume.atsScore || 0);
    if (!atsScore) {
      if (personal) atsScore += 18;
      if (primaryResume.linkedin || primaryResume.github) atsScore += 8;
      if ((primaryResume.summary || "").trim().length >= 50) atsScore += 15;
      if (skillsArr.length >= 8) atsScore += 20;
      else if (skillsArr.length >= 3) atsScore += 12;
      if (experience) atsScore += 17;
      if ((primaryResume.projects || []).length > 0) atsScore += 12;
      if (education) atsScore += 10;
    }

    return { percent, personal, experience, skills, education, atsScore };
  }, [primaryResume, savedResumes]);

  const primarySkills = useMemo(() => {
    if (!primaryResume?.skills) return [];
    return Array.isArray(primaryResume.skills)
      ? primaryResume.skills
      : String(primaryResume.skills).split(",").map((s) => s.trim()).filter(Boolean);
  }, [primaryResume]);

  const computedJobs = useMemo(() => {
    const userSkills = primarySkills.map((s) => s.toLowerCase().trim());

    return CURATED_ROLES.map((job) => {
      if (userSkills.length === 0) return { ...job, matchPercent: 70 };
      const matched = job.skills.filter((sk) =>
        userSkills.some((u) => u.includes(sk.toLowerCase()) || sk.toLowerCase().includes(u))
      );
      const ratio = matched.length / job.skills.length;
      const matchPercent = Math.min(98, Math.round(62 + ratio * 36));
      return { ...job, matchPercent };
    });
  }, [primarySkills]);

  const filteredJobs = useMemo(() => {
    return computedJobs.filter((job) => {
      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "High Match" && job.matchPercent >= 80) ||
        (activeFilter === "Tech" && job.category === "Tech & Engineering") ||
        (activeFilter === "Remote" && job.remote);

      const q = jobSearch.toLowerCase().trim();
      const matchesQuery =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.skills.some((s) => s.toLowerCase().includes(q));

      return matchesFilter && matchesQuery;
    });
  }, [computedJobs, activeFilter, jobSearch]);

  const displayName = isGuest
    ? "Guest"
    : typeof user?.name === "string" && user.name.trim()
    ? user.name.trim().split(" ")[0]
    : typeof user?.email === "string"
    ? user.email.split("@")[0]
    : "Member";

  return (
    <div className="rg-dash">
      {/* 1. Hero Welcome Banner */}
      <section className="rg-hero-card">
        <div className="rg-hero-content">
          <div className="rg-hero-pill">
            <FiZap /> AI Resume & Career Studio
          </div>
          <h2>Welcome back, {displayName}!</h2>
          <p>
            Build ATS-friendly resumes with live split preview, analyze keyword gaps, and match your skills against live roles across India.
          </p>
          <div className="rg-hero-actions">
            <button className="rg-btn-light" onClick={() => navigate("/resume-builder")}>
              <FiPlusCircle /> Create New Resume
            </button>
            <button className="rg-btn-ghost" onClick={() => navigate("/templates")}>
              <FiLayout /> Browse Templates
            </button>
          </div>
        </div>

        <div className="rg-hero-visual">
          <div className="rg-hero-badge-ring">
            <strong>{readiness.atsScore > 0 ? `${readiness.atsScore}%` : "ATS"}</strong>
            <span>{readiness.atsScore > 0 ? "Latest Score" : "Ready to Scan"}</span>
          </div>
        </div>
      </section>

      {/* 2. 4 KPI Stat Cards */}
      <section className="rg-kpi-grid">
        <div className="rg-kpi-card">
          <div className="rg-kpi-icon">
            <FiFileText />
          </div>
          <div className="rg-kpi-info">
            <h3>{savedResumes.length}</h3>
            <span className="rg-kpi-label">Saved Resumes</span>
            <span className="rg-kpi-sub">
              {savedResumes.length > 0 ? "Ready to edit & export" : "Start your first draft"}
            </span>
          </div>
        </div>

        <div className="rg-kpi-card">
          <div className="rg-kpi-icon">
            <FiShield />
          </div>
          <div className="rg-kpi-info">
            <h3>{readiness.atsScore > 0 ? `${readiness.atsScore}%` : "--"}</h3>
            <span className="rg-kpi-label">ATS Match Score</span>
            <span className="rg-kpi-sub">
              {readiness.atsScore >= 75 ? "Strong shortlist potential" : "Run ATS scan to optimize"}
            </span>
          </div>
        </div>

        <div className="rg-kpi-card">
          <div className="rg-kpi-icon">
            <FiBriefcase />
          </div>
          <div className="rg-kpi-info">
            <h3>{computedJobs.length}+</h3>
            <span className="rg-kpi-label">Matched Job Roles</span>
            <span className="rg-kpi-sub">Aligned to your skill tags</span>
          </div>
        </div>

        <div className="rg-kpi-card">
          <div className="rg-kpi-icon gold">
            <FiAward />
          </div>
          <div className="rg-kpi-info">
            <h3>{isGuest ? "Guest" : "Synced"}</h3>
            <span className="rg-kpi-label">Workspace Mode</span>
            <span className="rg-kpi-sub">
              {isGuest ? "All tools unlocked locally" : "Cloud backup active"}
            </span>
          </div>
        </div>
      </section>

      {/* 3. Recommended Jobs Section */}
      <section className="rg-section-card">
        <div className="rg-section-header">
          <div>
            <div className="rg-title-row">
              <h3>Recommended Jobs Based on Your Skills</h3>
              <span className="rg-tag-pill">Skill-Matched</span>
            </div>
            <p className="rg-section-desc">
              {primarySkills.length
                ? `Matching against ${primarySkills.length} skills from your resume.`
                : "Add skills in Resume Builder to personalize match percentages automatically."}
            </p>
          </div>

          <div className="rg-section-actions">
            <button className="rg-outline-btn" onClick={() => navigate("/resume-builder")}>
              Update Skills
            </button>
            <button
              className="rg-outline-btn"
              onClick={() => showToast("Job matches refreshed with latest resume skills")}
            >
              <FiRefreshCw /> Refresh
            </button>
          </div>
        </div>

        <div className="rg-filter-bar">
          <div className="rg-filter-pills">
            {[
              { id: "All", label: `All Matches (${computedJobs.length})` },
              { id: "High Match", label: "High Match (≥80%)" },
              { id: "Tech", label: "Tech & Engineering" },
              { id: "Remote", label: "Remote India" },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`rg-pill-btn ${activeFilter === tab.id ? "active" : ""}`}
                onClick={() => setActiveFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="rg-inline-search">
            <FiSearch />
            <input
              type="text"
              placeholder="Filter by role, skill, city..."
              value={jobSearch}
              onChange={(e) => setJobSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="rg-jobs-grid">
          {filteredJobs.map((job) => (
            <div key={job.id} className="rg-job-card">
              <div>
                <div className="rg-job-top">
                  <span className="rg-job-type">{job.type}</span>
                  <span className="rg-match-badge">{job.matchPercent}% Match</span>
                </div>
                <h4 className="rg-job-title">{job.title}</h4>
                <p className="rg-job-company">
                  {job.company} • {job.location}
                </p>
                <span className="rg-job-salary">{job.salary}</span>

                <div className="rg-skill-tags">
                  {job.skills.map((skill) => (
                    <span key={skill} className="rg-skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rg-job-footer">
                <span>Posted {job.posted}</span>
                <button className="rg-apply-btn" onClick={() => navigate("/jobs")}>
                  View Role →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. My Resumes + Resume Readiness */}
      <section className="rg-split-row">
        <div className="rg-section-card">
          <div className="rg-section-header">
            <div>
              <div className="rg-title-row">
                <h3>My Resumes</h3>
              </div>
              <p className="rg-section-desc">Quickly resume editing or export your saved versions</p>
            </div>
            <button className="rg-outline-btn" onClick={() => navigate("/my-resumes")}>
              View All <FiArrowRight />
            </button>
          </div>

          {savedResumes.length === 0 ? (
            <div style={{ padding: "24px", textAlign: "center", background: "var(--bg-main)", borderRadius: "10px" }}>
              <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", marginBottom: "12px" }}>
                You haven't created a resume yet. Start from scratch or upload an existing PDF/DOCX.
              </p>
              <button className="rg-apply-btn" onClick={() => navigate("/resume-builder")}>
                + Start Building Resume
              </button>
            </div>
          ) : (
            savedResumes.slice(0, 3).map((item) => (
              <div key={item.id} className="rg-resume-mini-item">
                <div>
                  <strong style={{ fontSize: "0.92rem", display: "block" }}>{item.title}</strong>
                  <small style={{ color: "var(--text-muted)", fontSize: "0.76rem" }}>
                    Updated {item.updatedAt || "Recently"}
                  </small>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span className={`rg-status-pill ${readiness.percent === 100 ? "ready" : ""}`}>
                    {readiness.percent === 100 ? "Complete" : "In Progress"}
                  </span>
                  <button
                    className="rg-outline-btn"
                    onClick={() => navigate("/resume-builder")}
                    title="Edit Resume"
                  >
                    <FiEdit2 />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="rg-section-card">
          <div className="rg-section-header" style={{ marginBottom: "10px" }}>
            <div>
              <div className="rg-title-row">
                <h3>Resume Readiness</h3>
              </div>
              <p className="rg-section-desc">Complete all sections for max ATS visibility</p>
            </div>
          </div>

          <div className="rg-readiness-box">
            <div
              className="rg-ring-wrap"
              style={{
                background: `conic-gradient(var(--primary) ${readiness.percent * 3.6}deg, var(--bg-subtle) 0deg)`,
              }}
            >
              <div className="rg-ring-inner">{readiness.percent}%</div>
            </div>

            <div className="rg-checklist">
              <div className={`rg-check-row ${readiness.personal ? "done" : ""}`}>
                {readiness.personal ? <FiCheckCircle /> : <FiCircle />} Personal Information
              </div>
              <div className={`rg-check-row ${readiness.experience ? "done" : ""}`}>
                {readiness.experience ? <FiCheckCircle /> : <FiCircle />} Work Experience
              </div>
              <div className={`rg-check-row ${readiness.skills ? "done" : ""}`}>
                {readiness.skills ? <FiCheckCircle /> : <FiCircle />} Key Skills (3+ skills)
              </div>
              <div className={`rg-check-row ${readiness.education ? "done" : ""}`}>
                {readiness.education ? <FiCheckCircle /> : <FiCircle />} Education Details
              </div>
            </div>

            <button
              className="rg-apply-btn"
              style={{ width: "100%", padding: "10px" }}
              onClick={() => navigate("/resume-builder")}
            >
              Complete Resume Details
            </button>
          </div>
        </div>
      </section>

      {/* 5. Popular ATS-Optimized Templates Strip */}
      <section className="rg-section-card">
        <div className="rg-section-header">
          <div>
            <div className="rg-title-row">
              <h3>Popular ATS-Optimized Templates</h3>
            </div>
            <p className="rg-section-desc">Select a clean layout tailored for recruiter readability</p>
          </div>
          <button className="rg-outline-btn" onClick={() => navigate("/templates")}>
            View All Templates <FiArrowRight />
          </button>
        </div>

        <div className="rg-templates-strip">
          {FEATURED_TEMPLATES.map((tpl) => (
            <div key={tpl.id} className="rg-tpl-mini">
              <div className="rg-tpl-preview-box">
                {tpl.layout === "split" ? (
                  <>
                    <div style={{ width: "36%", background: tpl.accent, height: "100%" }} />
                    <div style={{ flex: 1, padding: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
                      <div style={{ height: "7px", width: "70%", background: tpl.accent, borderRadius: "4px" }} />
                      <div style={{ height: "5px", width: "90%", background: "#e2e8f0", borderRadius: "4px" }} />
                      <div style={{ height: "5px", width: "80%", background: "#e2e8f0", borderRadius: "4px" }} />
                    </div>
                  </>
                ) : (
                  <div style={{ width: "100%", padding: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
                    <div style={{ height: "8px", width: "55%", background: tpl.accent, borderRadius: "4px" }} />
                    <div style={{ height: "2px", width: "100%", background: tpl.accent }} />
                    <div style={{ height: "5px", width: "90%", background: "#e2e8f0", borderRadius: "4px" }} />
                    <div style={{ height: "5px", width: "82%", background: "#e2e8f0", borderRadius: "4px" }} />
                  </div>
                )}
              </div>

              <div className="rg-tpl-footer">
                <div>
                  <strong>{tpl.name}</strong>
                  <small>{tpl.tag}</small>
                </div>
                <button
                  className="rg-outline-btn"
                  onClick={() => navigate(`/resume-builder?template=${tpl.id}`)}
                >
                  Use
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;