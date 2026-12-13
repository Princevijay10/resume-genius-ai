import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  FiCompass,
  FiCheckCircle,
  FiCircle,
  FiTrendingUp,
  FiTarget,
  FiRefreshCw,
  FiAward,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../services/api";

const CareerSuggestions = () => {
  const { user, isGuest, isAuthenticated } = useAuth();
  const { showToast } = useTheme();

  const userId = user?.id || user?._id || "member";
  const draftStorageKey = isGuest ? "rg_draft_guest" : `rg_draft_${userId}`;
  const roadmapStorageKey = isGuest ? "rg_roadmap_guest" : `rg_roadmap_${userId}`;
  const cacheStorageKey = isGuest ? "rg_career_paths_guest" : `rg_career_paths_${userId}`;

  const [careerPaths, setCareerPaths] = useState([]);
  const [skillsToLearn, setSkillsToLearn] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState({});

  const resumeInfo = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(draftStorageKey) || "null");
    } catch {
      return null;
    }
  }, [draftStorageKey]);

  useEffect(() => {
    try {
      setCompleted(JSON.parse(localStorage.getItem(roadmapStorageKey) || "{}"));
    } catch {
      setCompleted({});
    }
  }, [roadmapStorageKey]);

  const buildFallbackPaths = useCallback(() => {
    const skillsArr = Array.isArray(resumeInfo?.skills) ? resumeInfo.skills : [];
    const primaryRole =
      resumeInfo?.jobTitle ||
      (skillsArr.some((s) => /php|mysql/i.test(s))
        ? "Full Stack Web Developer (PHP & MERN)"
        : "Full Stack Software Developer");

    return [
      {
        title: primaryRole,
        reason: `Personalized for your skills: ${skillsArr.slice(0, 6).join(", ") || "Web & Software Development"}.`,
        matchPercent: 92,
        salaryRange: "₹5.0L – ₹10.0L / year",
        roadmap: [
          {
            phase: "Phase 1 (Days 1–30): Core Stack & Clean Architecture",
            tasks: [
              `Master advanced patterns in ${skillsArr.slice(0, 3).join(", ") || "JavaScript, React, and Backend APIs"}`,
              "Implement JWT authentication, input validation, and role-based access control",
              "Structure modular REST APIs with consistent error handling",
            ],
          },
          {
            phase: "Phase 2 (Days 31–60): Databases, Performance & Cloud",
            tasks: [
              "Optimize database queries, indexes, and schema relationships",
              "Deploy production apps with SSL, custom domains, and automated backups",
              "Add caching and API response optimization",
            ],
          },
          {
            phase: "Phase 3 (Days 61–90): Quantified Portfolio & Hiring",
            tasks: [
              "Update resume bullets with measurable performance and user metrics",
              "Publish live GitHub repositories with architecture documentation",
              "Complete 15 targeted technical and behavioral mock interviews",
            ],
          },
        ],
      },
    ];
  }, [resumeInfo]);

  const fetchRoadmap = useCallback(
    async (forceRefresh = false) => {
      if (!forceRefresh) {
        try {
          const cached = JSON.parse(localStorage.getItem(cacheStorageKey) || "null");
          if (cached?.careerPaths?.length > 0) {
            setCareerPaths(cached.careerPaths);
            setSkillsToLearn(cached.skillsToLearn || []);
            return;
          }
        } catch {
          // ignore
        }
      }

      if (!isAuthenticated) {
        const fb = buildFallbackPaths();
        setCareerPaths(fb);
        setSkillsToLearn([
          { skill: "Docker & CI/CD", reason: "Essential for production cloud deployments" },
          { skill: "System Design", reason: "Boosts selection in mid-to-senior tech rounds" },
        ]);
        return;
      }

      setLoading(true);
      try {
        const data = await api.getCareerSuggestions({
          name: resumeInfo?.fullName || user?.name || "",
          jobTitle: resumeInfo?.jobTitle || "",
          skills: resumeInfo?.skills || [],
          education: resumeInfo?.education || [],
          experience: resumeInfo?.experience || [],
          projects: resumeInfo?.projects || [],
        });

        if (Array.isArray(data?.careerPaths) && data.careerPaths.length > 0) {
          setCareerPaths(data.careerPaths);
          setSkillsToLearn(data.skillsToLearn || []);
          setSelectedIndex(0);
          localStorage.setItem(cacheStorageKey, JSON.stringify(data));
          if (forceRefresh) showToast("Career roadmap regenerated from your latest resume!");
        } else {
          setCareerPaths(buildFallbackPaths());
        }
      } catch {
        setCareerPaths(buildFallbackPaths());
      } finally {
        setLoading(false);
      }
    },
    [
      cacheStorageKey,
      isAuthenticated,
      buildFallbackPaths,
      resumeInfo,
      user?.name,
      showToast,
    ]
  );

  useEffect(() => {
    fetchRoadmap(false);
  }, [fetchRoadmap]);

  const activePath = careerPaths[selectedIndex] || careerPaths[0];
  const phases = activePath?.roadmap || [];

  const toggleTask = (key) => {
    const next = { ...completed, [key]: !completed[key] };
    setCompleted(next);
    localStorage.setItem(roadmapStorageKey, JSON.stringify(next));
    if (next[key]) showToast("Milestone completed!");
  };

  const totalTasks = phases.reduce((acc, p) => acc + (p.tasks?.length || 0), 0);
  const doneTasks = phases.reduce(
    (acc, p, pi) =>
      acc +
      (p.tasks || []).filter((_, ti) => completed[`${activePath?.title}_${pi}_${ti}`]).length,
    0
  );
  const progressPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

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
          gap: "14px",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 800 }}>
            <FiCompass style={{ verticalAlign: "middle", marginRight: "8px", color: "var(--primary)" }} />
            Personalized 90-Day AI Career Roadmap
          </h2>
          <p style={{ fontSize: "0.84rem", color: "var(--text-muted)", marginTop: "3px" }}>
            Generated from {resumeInfo?.fullName || (!isGuest && user?.name) || "your"} resume
            {resumeInfo?.skills?.length ? ` (${resumeInfo.skills.length} skills analyzed)` : ""}
          </p>
        </div>

        <button
          onClick={() => fetchRoadmap(true)}
          disabled={loading}
          style={{
            padding: "9px 15px",
            borderRadius: "9px",
            border: "1px solid var(--border-color)",
            background: "var(--primary)",
            color: "#ffffff",
            fontSize: "0.82rem",
            fontWeight: 700,
            display: "inline-flex",
            alignItems: "center",
            gap: "7px",
            cursor: "pointer",
          }}
        >
          <FiRefreshCw /> {loading ? "Analyzing Resume..." : "Regenerate from Resume"}
        </button>
      </div>

      {/* Career Path Selector Tabs */}
      {careerPaths.length > 0 && (
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {careerPaths.map((cp, idx) => (
            <button
              key={cp.title + idx}
              onClick={() => setSelectedIndex(idx)}
              style={{
                padding: "10px 15px",
                borderRadius: "10px",
                border:
                  selectedIndex === idx
                    ? "2px solid var(--primary)"
                    : "1px solid var(--border-color)",
                background: selectedIndex === idx ? "var(--primary)" : "var(--bg-card)",
                color: selectedIndex === idx ? "#ffffff" : "var(--text-main)",
                fontSize: "0.83rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span>{cp.title}</span>
              {cp.matchPercent && (
                <span
                  style={{
                    fontSize: "0.72rem",
                    padding: "2px 7px",
                    borderRadius: "999px",
                    background:
                      selectedIndex === idx ? "rgba(255,255,255,0.2)" : "var(--primary-soft)",
                    color: selectedIndex === idx ? "#ffffff" : "var(--primary)",
                  }}
                >
                  {cp.matchPercent}% Fit
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Selected Path Reason + Progress Bar */}
      {activePath && (
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            borderRadius: "14px",
            padding: "18px 22px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
            <span style={{ fontSize: "0.86rem", color: "var(--text-main)" }}>
              <strong>Why this track fits you: </strong>
              {activePath.reason}
            </span>
            {activePath.salaryRange && (
              <span
                style={{
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  color: "var(--primary)",
                  background: "var(--primary-soft)",
                  padding: "3px 10px",
                  borderRadius: "999px",
                }}
              >
                Est. {activePath.salaryRange}
              </span>
            )}
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", fontSize: "0.85rem" }}>
              <strong>
                <FiTrendingUp style={{ verticalAlign: "middle", marginRight: "6px", color: "var(--primary)" }} />
                Track Completion ({doneTasks}/{totalTasks} Milestones)
              </strong>
              <strong style={{ color: "var(--primary)" }}>{progressPercent}%</strong>
            </div>
            <div style={{ height: "9px", borderRadius: "99px", background: "var(--bg-subtle)", overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: `${progressPercent}%`,
                  background: "var(--primary)",
                  transition: "width 0.25s ease",
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 3-Phase Roadmap Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "16px" }}>
        {phases.map((phaseObj, pi) => (
          <div
            key={phaseObj.phase + pi}
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-color)",
              borderRadius: "14px",
              padding: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--primary)", fontWeight: 700, fontSize: "0.94rem" }}>
              <FiTarget /> {phaseObj.phase}
            </div>

            {(phaseObj.tasks || []).map((task, ti) => {
              const key = `${activePath?.title}_${pi}_${ti}`;
              const isDone = Boolean(completed[key]);
              return (
                <div
                  key={key}
                  onClick={() => toggleTask(key)}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "10px",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    background: "var(--bg-main)",
                    border: "1px solid var(--border-color)",
                    cursor: "pointer",
                    fontSize: "0.83rem",
                    textDecoration: isDone ? "line-through" : "none",
                    opacity: isDone ? 0.72 : 1,
                  }}
                >
                  {isDone ? (
                    <FiCheckCircle style={{ color: "var(--primary)", marginTop: "2px", flexShrink: 0 }} />
                  ) : (
                    <FiCircle style={{ color: "var(--text-muted)", marginTop: "2px", flexShrink: 0 }} />
                  )}
                  <span>{task}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Recommended Next Skills */}
      {skillsToLearn.length > 0 && (
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            borderRadius: "14px",
            padding: "20px",
          }}
        >
          <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "12px" }}>
            <FiAward style={{ verticalAlign: "middle", marginRight: "7px", color: "var(--primary)" }} />
            High-Impact Skills to Add Next
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px" }}>
            {skillsToLearn.map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: "12px 14px",
                  borderRadius: "10px",
                  background: "var(--bg-main)",
                  border: "1px solid var(--border-color)",
                }}
              >
                <strong style={{ fontSize: "0.88rem", display: "block", color: "var(--primary)" }}>
                  + {item.skill}
                </strong>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{item.reason}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CareerSuggestions;