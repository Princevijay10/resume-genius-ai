import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiPlusCircle,
  FiEdit2,
  FiTrash2,
  FiCopy,
  FiBarChart2,
  FiFileText,
} from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";

const MyResumes = () => {
  const navigate = useNavigate();
  const { showToast } = useTheme();
  const [resumes, setResumes] = useState([]);

  useEffect(() => {
    try {
      const savedList = JSON.parse(localStorage.getItem("rg_resumes") || "[]");
      const draft = JSON.parse(localStorage.getItem("rg_draft_resume") || "null");

      if (Array.isArray(savedList) && savedList.length > 0) {
        setResumes(savedList);
      } else if (draft && (draft.fullName || draft.skills?.length)) {
        setResumes([
          {
            id: "draft_active",
            title: draft.title || "Current Workspace Draft",
            updatedAt: "Auto-saved",
            data: draft,
          },
        ]);
      } else {
        setResumes([]);
      }
    } catch {
      setResumes([]);
    }
  }, []);

  const syncStorage = (nextList) => {
    setResumes(nextList);
    localStorage.setItem("rg_resumes", JSON.stringify(nextList));
  };

  const handleEdit = (item) => {
    localStorage.setItem("rg_draft_resume", JSON.stringify(item.data));
    navigate("/resume-builder");
  };

  const handleDuplicate = (item) => {
    const copy = {
      id: `res_${Date.now()}`,
      title: `${item.title} (Copy)`,
      updatedAt: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      data: { ...item.data, id: `res_${Date.now()}`, title: `${item.title} (Copy)` },
    };
    syncStorage([copy, ...resumes]);
    showToast("Resume duplicated");
  };

  const handleDelete = (id) => {
    const updated = resumes.filter((r) => r.id !== id);
    syncStorage(updated);
    showToast("Resume deleted");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "14px",
          padding: "22px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--primary)", textTransform: "uppercase" }}>
            SAVED RESUMES ({resumes.length})
          </span>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 800, marginTop: "3px" }}>My Resumes</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.86rem", marginTop: "3px" }}>
            Edit, duplicate, or run ATS analysis on your saved resume versions.
          </p>
        </div>

        <button
          onClick={() => {
            localStorage.removeItem("rg_draft_resume");
            navigate("/resume-builder");
          }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 18px",
            borderRadius: "10px",
            border: "none",
            background: "var(--primary)",
            color: "#ffffff",
            fontSize: "0.86rem",
            fontWeight: 600,
          }}
        >
          <FiPlusCircle /> Create New Resume
        </button>
      </div>

      {resumes.length === 0 ? (
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            borderRadius: "14px",
            padding: "54px 24px",
            textAlign: "center",
          }}
        >
          <FiFileText style={{ fontSize: "2.2rem", color: "var(--text-muted)", marginBottom: "10px" }} />
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700 }}>No saved resumes yet</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", margin: "6px 0 18px" }}>
            Create your first ATS-friendly resume or upload an existing PDF/DOCX to auto-fill.
          </p>
          <button
            onClick={() => navigate("/resume-builder")}
            style={{
              padding: "10px 20px",
              borderRadius: "10px",
              border: "none",
              background: "var(--primary)",
              color: "#ffffff",
              fontWeight: 600,
            }}
          >
            Start Building Now
          </button>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
            gap: "16px",
          }}
        >
          {resumes.map((item) => (
            <div
              key={item.id}
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-color)",
                borderRadius: "14px",
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "16px",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      padding: "3px 9px",
                      borderRadius: "999px",
                      background: "var(--primary-soft)",
                      color: "var(--primary)",
                    }}
                  >
                    {item.data?.layoutStyle === "single" ? "Single Column" : "Two-Column Split"}
                  </span>
                  <small style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>
                    {item.updatedAt}
                  </small>
                </div>

                <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginTop: "10px" }}>{item.title}</h3>
                <p style={{ fontSize: "0.83rem", color: "var(--text-muted)", marginTop: "4px" }}>
                  {item.data?.fullName || "Unnamed Candidate"} • {item.data?.jobTitle || "General Role"}
                </p>

                {item.data?.skills?.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "5px", marginTop: "12px" }}>
                    {item.data.skills.slice(0, 5).map((sk) => (
                      <span
                        key={sk}
                        style={{
                          fontSize: "0.7rem",
                          padding: "2px 8px",
                          borderRadius: "6px",
                          background: "var(--bg-main)",
                          border: "1px solid var(--border-color)",
                        }}
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  paddingTop: "12px",
                  borderTop: "1px solid var(--border-color)",
                }}
              >
                <button
                  onClick={() => handleEdit(item)}
                  style={{
                    flex: 1,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "none",
                    background: "var(--primary)",
                    color: "#ffffff",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                  }}
                >
                  <FiEdit2 /> Edit
                </button>
                <button
                  onClick={() => {
                    localStorage.setItem("rg_draft_resume", JSON.stringify(item.data));
                    navigate("/ats-score");
                  }}
                  title="Check ATS Score"
                  style={{
                    padding: "8px 11px",
                    borderRadius: "8px",
                    border: "1px solid var(--border-color)",
                    background: "var(--bg-main)",
                    color: "var(--text-main)",
                  }}
                >
                  <FiBarChart2 />
                </button>
                <button
                  onClick={() => handleDuplicate(item)}
                  title="Duplicate"
                  style={{
                    padding: "8px 11px",
                    borderRadius: "8px",
                    border: "1px solid var(--border-color)",
                    background: "var(--bg-main)",
                    color: "var(--text-main)",
                  }}
                >
                  <FiCopy />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  title="Delete"
                  style={{
                    padding: "8px 11px",
                    borderRadius: "8px",
                    border: "1px solid rgba(239, 68, 68, 0.3)",
                    background: "rgba(239, 68, 68, 0.08)",
                    color: "#ef4444",
                  }}
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyResumes;