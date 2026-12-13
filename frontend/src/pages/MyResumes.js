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
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../services/api";

const MyResumes = () => {
  const navigate = useNavigate();
  const { user, isGuest, isAuthenticated } = useAuth();
  const { showToast } = useTheme();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(false);

  const userId = user?.id || user?._id || "member";
  const draftStorageKey = isGuest ? "rg_draft_guest" : `rg_draft_${userId}`;

  useEffect(() => {
    let active = true;

    const loadResumes = async () => {
      if (isAuthenticated) {
        setLoading(true);
        try {
          const list = await api.getMyResumes();
          if (active && Array.isArray(list)) {
            setResumes(
              list.map((r) => ({
                id: r._id,
                title: r.title || r.fullName || "Untitled Resume",
                updatedAt: r.updatedAt
                  ? new Date(r.updatedAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "Recently",
                data: r,
              }))
            );
          }
        } catch {
          if (active) setResumes([]);
        } finally {
          if (active) setLoading(false);
        }
      } else {
        try {
          const savedList = JSON.parse(localStorage.getItem("rg_guest_resumes") || "[]");
          setResumes(Array.isArray(savedList) ? savedList : []);
        } catch {
          setResumes([]);
        }
      }
    };

    loadResumes();
    return () => {
      active = false;
    };
  }, [isAuthenticated, isGuest, userId]);

  const handleEdit = (item) => {
    localStorage.setItem(draftStorageKey, JSON.stringify(item.data));
    navigate("/resume-builder");
  };

  const handleDuplicate = async (item) => {
    try {
      if (isAuthenticated) {
        const { _id, id, createdAt, updatedAt, ...rest } = item.data;
        const created = await api.saveResume({
          ...rest,
          title: `${item.title} (Copy)`,
        });
        const newDoc = created?.resume || created;
        setResumes((prev) => [
          {
            id: newDoc._id,
            title: newDoc.title,
            updatedAt: "Just now",
            data: newDoc,
          },
          ...prev,
        ]);
      } else {
        const copy = {
          id: `guest_res_${Date.now()}`,
          title: `${item.title} (Copy)`,
          updatedAt: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          data: { ...item.data, id: `guest_res_${Date.now()}`, title: `${item.title} (Copy)` },
        };
        const updated = [copy, ...resumes];
        setResumes(updated);
        localStorage.setItem("rg_guest_resumes", JSON.stringify(updated));
      }
      showToast("Resume duplicated");
    } catch (err) {
      showToast(err?.message || "Failed to duplicate resume");
    }
  };

  const handleDelete = async (id) => {
    try {
      if (isAuthenticated) {
        await api.deleteResume(id);
        setResumes((prev) => prev.filter((r) => r.id !== id));
      } else {
        const updated = resumes.filter((r) => r.id !== id);
        setResumes(updated);
        localStorage.setItem("rg_guest_resumes", JSON.stringify(updated));
      }
      showToast("Resume deleted");
    } catch (err) {
      showToast(err?.message || "Failed to delete resume");
    }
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
          <span
            style={{
              fontSize: "0.72rem",
              fontWeight: 700,
              color: "var(--primary)",
              textTransform: "uppercase",
            }}
          >
            {isAuthenticated ? "CLOUD RESUMES" : "LOCAL GUEST RESUMES"} ({resumes.length})
          </span>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 800, marginTop: "3px" }}>My Resumes</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.86rem", marginTop: "3px" }}>
            Edit, duplicate, or run ATS analysis on your saved resume versions.
          </p>
        </div>

        <button
          onClick={() => {
            localStorage.removeItem(draftStorageKey);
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

      {loading ? (
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            borderRadius: "14px",
            padding: "40px",
            textAlign: "center",
            color: "var(--text-muted)",
          }}
        >
          Loading your cloud resumes...
        </div>
      ) : resumes.length === 0 ? (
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

                <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginTop: "10px" }}>
                  {item.title}
                </h3>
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
                    localStorage.setItem(draftStorageKey, JSON.stringify(item.data));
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