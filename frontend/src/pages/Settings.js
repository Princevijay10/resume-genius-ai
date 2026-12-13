import React from "react";
import { FiSettings, FiMoon, FiSun, FiDownload, FiTrash2 } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";

const Settings = () => {
  const { darkMode, toggleDarkMode, showToast } = useTheme();

  const handleExportBackup = () => {
    const payload = {
      draftResume: JSON.parse(localStorage.getItem("rg_draft_resume") || "null"),
      savedResumes: JSON.parse(localStorage.getItem("rg_resumes") || "[]"),
      latestAtsScore: localStorage.getItem("rg_latest_ats_score") || "",
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ResumeGeniusAI_Workspace_Backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Workspace backup downloaded!");
  };

  const handleClearDraft = () => {
    localStorage.removeItem("rg_draft_resume");
    localStorage.removeItem("rg_latest_ats_score");
    showToast("Active draft cleared. Reloading...");
    setTimeout(() => window.location.reload(), 600);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "780px" }}>
      <div style={cardStyle}>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: "4px" }}>
          <FiSettings style={{ verticalAlign: "middle", marginRight: "8px", color: "var(--primary)" }} />
          Workspace Settings
        </h2>
        <p style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
          Manage appearance, local resume backups, and draft storage
        </p>
      </div>

      <div style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <strong style={{ display: "block", fontSize: "0.95rem" }}>Interface Theme</strong>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
            Switch between Light and Dark studio mode
          </span>
        </div>
        <button onClick={toggleDarkMode} style={btnStyle}>
          {darkMode ? <FiSun /> : <FiMoon />} {darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        </button>
      </div>

      <div style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <strong style={{ display: "block", fontSize: "0.95rem" }}>Export Workspace Backup</strong>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
            Download all saved resumes and ATS scores as a JSON backup file
          </span>
        </div>
        <button onClick={handleExportBackup} style={btnStyle}>
          <FiDownload /> Download Backup
        </button>
      </div>

      <div style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <strong style={{ display: "block", fontSize: "0.95rem", color: "#dc2626" }}>Reset Active Resume Draft</strong>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
            Clear current builder draft and reset ATS score cache
          </span>
        </div>
        <button
          onClick={handleClearDraft}
          style={{ ...btnStyle, background: "#fef2f2", color: "#dc2626", borderColor: "#fecaca" }}
        >
          <FiTrash2 /> Reset Draft
        </button>
      </div>
    </div>
  );
};

const cardStyle = {
  background: "var(--bg-card)",
  border: "1px solid var(--border-color)",
  borderRadius: "14px",
  padding: "20px 22px",
};

const btnStyle = {
  padding: "9px 15px",
  borderRadius: "9px",
  border: "1px solid var(--border-color)",
  background: "var(--bg-main)",
  color: "var(--text-main)",
  fontSize: "0.82rem",
  fontWeight: 700,
  display: "inline-flex",
  alignItems: "center",
  gap: "7px",
  cursor: "pointer",
};

export default Settings;