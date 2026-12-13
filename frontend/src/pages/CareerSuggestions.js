import React, { useState, useMemo } from "react";
import { FiCompass, FiCheckCircle, FiCircle, FiTrendingUp, FiTarget } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";

const ROADMAP_TRACKS = {
  "Full Stack Developer": [
    {
      phase: "Phase 1 (Days 1–30): Core Architecture & TypeScript",
      tasks: [
        "Master TypeScript interfaces, generics, and strict API response typing",
        "Build reusable React custom hooks and state management patterns",
        "Optimize REST API error handling, rate limiting, and JWT refresh tokens",
      ],
    },
    {
      phase: "Phase 2 (Days 31–60): Databases, Caching & Cloud Deployment",
      tasks: [
        "Implement database indexing & query optimization in MySQL / MongoDB / PostgreSQL",
        "Add Redis caching layer for high-frequency endpoints",
        "Containerize frontend + backend with Docker and deploy CI/CD via GitHub Actions",
      ],
    },
    {
      phase: "Phase 3 (Days 61–90): System Design & Portfolio Proof",
      tasks: [
        "Quantify impact metrics (latency %, user volume, uptime) on every resume bullet",
        "Publish 2 live full-stack case studies with architecture diagrams on GitHub",
        "Complete 15 mock system-design & behavioral interview rounds",
      ],
    },
  ],
  "AI & Automation Engineer": [
    {
      phase: "Phase 1 (Days 1–30): LLM APIs & Prompt Pipelines",
      tasks: [
        "Build structured JSON output pipelines using Gemini / OpenAI APIs",
        "Implement streaming responses and token cost tracking in Node.js",
        "Add multi-provider fallback & retry logic for production reliability",
      ],
    },
    {
      phase: "Phase 2 (Days 31–60): RAG, Embeddings & Media Processing",
      tasks: [
        "Build document chunking and semantic search over PDFs/resumes",
        "Integrate FFmpeg / audio / document processing queues",
        "Add strict input sanitization and file magic-byte security guards",
      ],
    },
    {
      phase: "Phase 3 (Days 61–90): SaaS Launch & Recruiter Positioning",
      tasks: [
        "Deploy full SaaS demo with analytics dashboard and user auth",
        "Write technical breakdown posts showcasing real benchmark numbers",
        "Target AI Product Engineer & Full Stack AI Developer roles",
      ],
    },
  ],
};

const CareerSuggestions = () => {
  const { showToast } = useTheme();
  const [selectedTrack, setSelectedTrack] = useState("Full Stack Developer");
  const [completed, setCompleted] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("rg_roadmap_done") || "{}");
    } catch {
      return {};
    }
  });

  const resumeInfo = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("rg_draft_resume") || "null");
    } catch {
      return null;
    }
  }, []);

  const phases = ROADMAP_TRACKS[selectedTrack] || ROADMAP_TRACKS["Full Stack Developer"];

  const toggleTask = (key) => {
    const next = { ...completed, [key]: !completed[key] };
    setCompleted(next);
    localStorage.setItem("rg_roadmap_done", JSON.stringify(next));
    if (next[key]) showToast("Milestone completed!");
  };

  const totalTasks = phases.reduce((acc, p) => acc + p.tasks.length, 0);
  const doneTasks = phases.reduce(
    (acc, p, pi) => acc + p.tasks.filter((_, ti) => completed[`${selectedTrack}_${pi}_${ti}`]).length,
    0
  );
  const progressPercent = Math.round((doneTasks / totalTasks) * 100);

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
            90-Day AI Career Roadmap
          </h2>
          <p style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
            Tailored for {resumeInfo?.fullName || "your profile"} ({resumeInfo?.jobTitle || "Software & Web Developer"})
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {Object.keys(ROADMAP_TRACKS).map((track) => (
            <button
              key={track}
              onClick={() => setSelectedTrack(track)}
              style={{
                padding: "9px 14px",
                borderRadius: "9px",
                border: "1px solid var(--border-color)",
                background: selectedTrack === track ? "var(--primary)" : "var(--bg-main)",
                color: selectedTrack === track ? "#ffffff" : "var(--text-main)",
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {track}
            </button>
          ))}
        </div>
      </div>

      {/* Progress Bar */}
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "14px",
          padding: "18px 22px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "0.86rem" }}>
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

      {/* Phases */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "16px" }}>
        {phases.map((phaseObj, pi) => (
          <div
            key={phaseObj.phase}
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

            {phaseObj.tasks.map((task, ti) => {
              const key = `${selectedTrack}_${pi}_${ti}`;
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
    </div>
  );
};

export default CareerSuggestions;