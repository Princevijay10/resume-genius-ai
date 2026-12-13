import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiBriefcase,
  FiSearch,
  FiMapPin,
  FiZap,
  FiExternalLink,
  FiCheckCircle,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../services/api";

const JobResults = () => {
  const { user, isGuest, isAuthenticated } = useAuth();
  const { showToast } = useTheme();
  const navigate = useNavigate();

  const userId = user?.id || user?._id || "member";
  const draftStorageKey = isGuest ? "rg_draft_guest" : `rg_draft_${userId}`;

  const [search, setSearch] = useState("");
  const [modeFilter, setModeFilter] = useState("All");
  const [jobs, setJobs] = useState([]);
  const [detectedCategory, setDetectedCategory] = useState("");
  const [loading, setLoading] = useState(false);

  const activeDraft = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(draftStorageKey) || "null");
    } catch {
      return null;
    }
  }, [draftStorageKey]);

  const userSkills = useMemo(() => {
    if (!activeDraft?.skills) return [];
    return Array.isArray(activeDraft.skills)
      ? activeDraft.skills
      : String(activeDraft.skills).split(",").map((s) => s.trim()).filter(Boolean);
  }, [activeDraft]);

  const fetchMatchedJobs = useCallback(
    async (notify = false) => {
      if (!isAuthenticated) {
        setJobs([
          {
            id: "g1",
            title: "Full Stack Web Developer (MERN)",
            company: "TechNova Solutions",
            location: "Bengaluru, Karnataka",
            salary: "₹6.5L – ₹11.0L / year",
            matchScore: 84,
            selectionChance: 76,
            requiredSkills: ["React", "Node.js", "MongoDB", "JavaScript", "REST API"],
            matchedSkills: userSkills.slice(0, 3),
          },
          {
            id: "g2",
            title: "Frontend React.js Engineer",
            company: "CloudScale India",
            location: "Remote (India)",
            salary: "₹5.5L – ₹9.5L / year",
            matchScore: 80,
            selectionChance: 72,
            requiredSkills: ["React", "JavaScript", "HTML", "CSS", "Git"],
            matchedSkills: userSkills.slice(0, 2),
          },
        ]);
        if (notify) showToast("Sign in to unlock full live database job matching!");
        return;
      }

      setLoading(true);
      try {
        const res = await api.matchJobs({
          skills: userSkills,
          jobTitle: activeDraft?.jobTitle || "",
          location: activeDraft?.city || "",
        });
        if (Array.isArray(res?.jobs)) {
          setJobs(res.jobs);
          setDetectedCategory(res.category || "");
          if (notify) showToast(`Matched ${res.jobs.length} roles to your resume!`);
        }
      } catch (err) {
        showToast(err?.message || "Job matching failed");
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, userSkills, activeDraft?.jobTitle, activeDraft?.city, showToast]
  );

  useEffect(() => {
    fetchMatchedJobs(false);
  }, [fetchMatchedJobs]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const score = job.matchScore ?? job.matchPercent ?? 70;
      const loc = (job.location || "").toLowerCase();
      const matchesMode =
        modeFilter === "All" ||
        (modeFilter === "Remote" && loc.includes("remote")) ||
        (modeFilter === "High" && score >= 75);

      const q = search.toLowerCase().trim();
      const skillsArr = job.requiredSkills || job.skills || [];
      const matchesSearch =
        !q ||
        (job.title || "").toLowerCase().includes(q) ||
        (job.company || "").toLowerCase().includes(q) ||
        loc.includes(q) ||
        skillsArr.some((s) => s.toLowerCase().includes(q));

      return matchesMode && matchesSearch;
    });
  }, [jobs, modeFilter, search]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "14px",
          padding: "22px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.28rem", fontWeight: 800 }}>
            <FiBriefcase style={{ verticalAlign: "middle", marginRight: "8px", color: "var(--primary)" }} />
            Skill-Matched Job Opportunities
          </h2>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "3px" }}>
            {userSkills.length > 0
              ? `Matched against ${userSkills.length} skills from your resume${
                  detectedCategory ? ` • Domain: ${detectedCategory.toUpperCase()}` : ""
                }`
              : "Add skills in Resume Builder to personalize match percentages"}
          </p>
        </div>

        <button
          onClick={() => fetchMatchedJobs(true)}
          disabled={loading}
          style={{
            padding: "10px 16px",
            borderRadius: "10px",
            border: "none",
            background: "var(--primary)",
            color: "#ffffff",
            fontWeight: 700,
            fontSize: "0.84rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "7px",
            cursor: "pointer",
          }}
        >
          <FiZap /> {loading ? "Matching Roles..." : "Refresh AI Matches"}
        </button>
      </div>

      {/* Filter Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {[
            { id: "All", label: `All Roles (${jobs.length})` },
            { id: "High", label: "High Match (≥75%)" },
            { id: "Remote", label: "Remote" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setModeFilter(tab.id)}
              style={{
                padding: "8px 14px",
                borderRadius: "9px",
                border: "1px solid var(--border-color)",
                background: modeFilter === tab.id ? "var(--primary)" : "var(--bg-card)",
                color: modeFilter === tab.id ? "#ffffff" : "var(--text-main)",
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            borderRadius: "9px",
            padding: "8px 12px",
            minWidth: "250px",
          }}
        >
          <FiSearch style={{ color: "var(--text-muted)" }} />
          <input
            type="text"
            placeholder="Search role, company, skill, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              border: "none",
              background: "transparent",
              color: "var(--text-main)",
              fontSize: "0.84rem",
              outline: "none",
              width: "100%",
            }}
          />
        </div>
      </div>

      {/* Job Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
          gap: "16px",
        }}
      >
        {filteredJobs.map((job, idx) => {
          const score = job.matchScore ?? job.matchPercent ?? 70;
          const skillsArr = job.requiredSkills || job.skills || [];
          const matchedLower = (job.matchedSkills || []).map((m) => m.toLowerCase());

          return (
            <div
              key={job.id || job._id || idx}
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-color)",
                borderRadius: "14px",
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "14px",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                    {job.type || job.category || "Full-Time"}
                  </span>
                  <span
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 800,
                      padding: "3px 9px",
                      borderRadius: "999px",
                      background: "var(--primary-soft)",
                      color: "var(--primary)",
                    }}
                  >
                    {score}% Match
                  </span>
                </div>

                <h3 style={{ fontSize: "1.04rem", fontWeight: 800, marginTop: "8px" }}>{job.title}</h3>
                <p style={{ fontSize: "0.83rem", color: "var(--text-muted)", marginTop: "3px" }}>
                  {job.company} • <FiMapPin style={{ verticalAlign: "middle" }} /> {job.location}
                </p>
                {job.salary && (
                  <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--primary)", marginTop: "6px" }}>
                    {job.salary}
                  </div>
                )}

                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "12px" }}>
                  {skillsArr.map((sk) => {
                    const isMatched = matchedLower.some(
                      (m) => m.includes(sk.toLowerCase()) || sk.toLowerCase().includes(m)
                    );
                    return (
                      <span
                        key={sk}
                        style={{
                          fontSize: "0.72rem",
                          padding: "3px 8px",
                          borderRadius: "6px",
                          background: isMatched ? "var(--primary-soft)" : "var(--bg-main)",
                          color: isMatched ? "var(--primary)" : "var(--text-main)",
                          border: "1px solid var(--border-color)",
                          fontWeight: isMatched ? 700 : 500,
                        }}
                      >
                        {isMatched && <FiCheckCircle style={{ verticalAlign: "middle", marginRight: "3px" }} />}
                        {sk}
                      </span>
                    );
                  })}
                </div>

                {Array.isArray(job.skillGaps) && job.skillGaps.length > 0 && (
                  <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "10px" }}>
                    <strong>Skill boost:</strong> {job.skillGaps.slice(0, 3).join(", ")}
                  </p>
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: "12px",
                  borderTop: "1px solid var(--border-color)",
                }}
              >
                <small style={{ color: "var(--text-muted)", fontSize: "0.76rem" }}>
                  {job.selectionChance ? `Shortlist odds: ~${job.selectionChance}%` : "Active Role"}
                </small>
                <button
                  onClick={() =>
                    navigate("/interview-prep", {
                      state: {
                        jobTitle: job.title,
                        company: job.company,
                        skills: skillsArr.join(", "),
                      },
                    })
                  }
                  style={{
                    padding: "7px 12px",
                    borderRadius: "8px",
                    border: "none",
                    background: "var(--primary)",
                    color: "#ffffff",
                    fontSize: "0.79rem",
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    cursor: "pointer",
                  }}
                >
                  Prep Interview <FiExternalLink />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default JobResults;