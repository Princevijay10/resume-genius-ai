import React, { useState, useEffect, useMemo } from "react";
import { exportResumeAsPDF, exportResumeAsWord } from "../utils/resumeExporter";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  FiUser,
  FiFileText,
  FiBriefcase,
  FiBookOpen,
  FiFolder,
  FiAward,
  FiLayers,
  FiUpload,
  FiCamera,
  FiRotateCcw,
  FiRotateCw,
  FiSave,
  FiEye,
  FiEyeOff,
  FiPrinter,
  FiPlus,
  FiTrash2,
  FiCheckCircle,
  FiZap,
  FiArrowLeft,
  FiArrowRight,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../services/api";
import {
  extractTextFromFile,
  parseResumeStructured,
  groupSkillsByCategory,
  validateProfileImageFile,
} from "../utils/clientFileParser";
import "./ResumeBuilder.css";

const INITIAL_RESUME = {
  title: "My Professional Resume",
  accentColor: "#0b3b36",
  layoutStyle: "split",
  photo: "",
  fullName: "",
  jobTitle: "",
  email: "",
  countryCode: "+91",
  phone: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  linkedin: "",
  github: "",
  portfolio: "",
  summary: "",
  skills: [],
  experience: [],
  education: [],
  projects: [],
  certifications: [],
  customSections: [],
};

const STEPS = [
  { id: "personal", label: "Personal Info", icon: <FiUser /> },
  { id: "summary", label: "Summary & Skills", icon: <FiFileText /> },
  { id: "experience", label: "Work Experience", icon: <FiBriefcase /> },
  { id: "education", label: "Education", icon: <FiBookOpen /> },
  { id: "projects", label: "Projects", icon: <FiFolder /> },
  { id: "certifications", label: "Certifications", icon: <FiAward /> },
  { id: "custom", label: "Custom Sections", icon: <FiLayers /> },
];

const ACCENT_SWATCHES = ["#0b3b36", "#1e3a8a", "#334155", "#7c2d12", "#4c1d95"];

const TEMPLATE_PRESETS = {
  "tabular-academic": { accentColor: "#0f766e", layoutStyle: "table-academic" },
  "corporate-table-navy": { accentColor: "#1e3a8a", layoutStyle: "table-academic" },
  "modern-emerald": { accentColor: "#0b3b36", layoutStyle: "split" },
  "executive-navy": { accentColor: "#1e3a8a", layoutStyle: "split" },
  "minimal-slate": { accentColor: "#334155", layoutStyle: "single" },
  "tech-dark": { accentColor: "#065f46", layoutStyle: "split" },
  "royal-indigo": { accentColor: "#4c1d95", layoutStyle: "split" },
  "classic-terracotta": { accentColor: "#7c2d12", layoutStyle: "single" },
};

const ResumeBuilder = () => {
  const { user, isGuest, isAuthenticated } = useAuth();
  const { showToast } = useTheme();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const userId = user?.id || user?._id || "member";
  const draftStorageKey = isGuest ? "rg_draft_guest" : `rg_draft_${userId}`;
  const notifStorageKey = isGuest ? "rg_notifications_guest" : `rg_notifications_${userId}`;

  const pushNotification = (title, message) => {
    try {
      const existing = JSON.parse(localStorage.getItem(notifStorageKey) || "[]");
      const next = [
        {
          id: Date.now().toString(),
          title,
          message,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          read: false,
        },
        ...(Array.isArray(existing) ? existing : []),
      ].slice(0, 20);
      localStorage.setItem(notifStorageKey, JSON.stringify(next));
      window.dispatchEvent(new Event("rg_notif_updated"));
    } catch {
      // ignore
    }
  };

  const [activeStep, setActiveStep] = useState("personal");
  const [showPreview, setShowPreview] = useState(true);
  const [skillInput, setSkillInput] = useState("");
  const [lastSavedTime, setLastSavedTime] = useState("");
  const [saving, setSaving] = useState(false);

  const [resume, setResume] = useState(() => {
    try {
      const savedDraft = JSON.parse(localStorage.getItem(draftStorageKey) || "null");
      if (savedDraft) return { ...INITIAL_RESUME, ...savedDraft };
    } catch {
      // ignore
    }
    return {
      ...INITIAL_RESUME,
      fullName: !isGuest && user?.name ? user.name : "",
      email: !isGuest && user?.email ? user.email : "",
    };
  });

  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  useEffect(() => {
    try {
      const savedDraft = JSON.parse(localStorage.getItem(draftStorageKey) || "null");
      if (savedDraft) {
        setResume({ ...INITIAL_RESUME, ...savedDraft });
      } else {
        setResume({
          ...INITIAL_RESUME,
          fullName: !isGuest && user?.name ? user.name : "",
          email: !isGuest && user?.email ? user.email : "",
        });
      }
    } catch {
      // ignore
    }
  }, [draftStorageKey, isGuest, user?.name, user?.email]);

  useEffect(() => {
    const tpl = searchParams.get("template");
    if (tpl && TEMPLATE_PRESETS[tpl]) {
      setResume((prev) => ({ ...prev, ...TEMPLATE_PRESETS[tpl] }));
    }
  }, [searchParams]);

  useEffect(() => {
    try {
      localStorage.setItem(draftStorageKey, JSON.stringify(resume));
      setLastSavedTime(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );
    } catch {
      // ignore quota error
    }
  }, [resume, draftStorageKey]);

  const updateResume = (updater) => {
    setHistory((prev) => [...prev.slice(-19), resume]);
    setRedoStack([]);
    setResume((prev) => (typeof updater === "function" ? updater(prev) : { ...prev, ...updater }));
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setRedoStack((prev) => [resume, ...prev]);
    setHistory((prev) => prev.slice(0, -1));
    setResume(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setHistory((prev) => [...prev, resume]);
    setRedoStack((prev) => prev.slice(1));
    setResume(next);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const check = await validateProfileImageFile(file);
    if (!check.valid) {
      showToast(check.error);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      updateResume({ photo: reader.result });
      showToast("Profile photo added!");
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      let rawText = "";
      try {
        const serverRes = await api.uploadResume(file);
        rawText = serverRes?.text || serverRes?.rawText || "";
      } catch {
        rawText = await extractTextFromFile(file);
      }

      if (!rawText) {
        rawText = await extractTextFromFile(file);
      }

      const extracted = parseResumeStructured(rawText);
      updateResume((prev) => ({
        ...prev,
        fullName: extracted.fullName || prev.fullName,
        jobTitle: extracted.jobTitle || prev.jobTitle,
        email: extracted.email || prev.email,
        phone: extracted.phone || prev.phone,
        city: extracted.city || prev.city,
        state: extracted.state || prev.state,
        linkedin: extracted.linkedin || prev.linkedin,
        github: extracted.github || prev.github,
        summary: extracted.summary || prev.summary,
        skills: Array.from(new Set([...prev.skills, ...extracted.skills])),
        education: extracted.education.length > 0 ? extracted.education : prev.education,
        projects: extracted.projects.length > 0 ? extracted.projects : prev.projects,
        experience: extracted.experience.length > 0 ? extracted.experience : prev.experience,
        certifications:
          extracted.certifications.length > 0 ? extracted.certifications : prev.certifications,
        customSections:
          extracted.customSections.length > 0 ? extracted.customSections : prev.customSections,
      }));
      showToast(
        `Extracted profile, ${extracted.experience.length} roles, ${extracted.projects.length} projects & ${extracted.skills.length} skills!`
      );
      pushNotification("Resume Imported", `Full resume parsed from ${file.name}.`);
    } catch (err) {
      showToast(
        err?.message || "Invalid file! Only PDF, Word (.doc/.docx), or Image (.jpg/.png) allowed."
      );
    }
  };

  const handleSaveToCollection = async () => {
    setSaving(true);
    try {
      if (isAuthenticated) {
        const payload = {
          ...resume,
          title: resume.title || "Untitled Resume",
        };
        const cloudId = resume._id;
        const savedDoc = cloudId
          ? await api.updateResume(cloudId, payload)
          : await api.saveResume(payload);

        const merged = {
          ...payload,
          ...(savedDoc?.resume || savedDoc || {}),
        };
        setResume(merged);
        localStorage.setItem(draftStorageKey, JSON.stringify(merged));
        showToast("Resume saved to MongoDB Cloud!");
        pushNotification("Resume Saved", `"${merged.title}" was synced to your cloud account.`);
      } else {
        const list = JSON.parse(localStorage.getItem("rg_guest_resumes") || "[]");
        const resumeId = resume.id || `guest_res_${Date.now()}`;
        const entry = {
          id: resumeId,
          title: resume.title || "Untitled Resume",
          updatedAt: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          data: { ...resume, id: resumeId },
        };
        const filtered = Array.isArray(list) ? list.filter((r) => r.id !== resumeId) : [];
        localStorage.setItem("rg_guest_resumes", JSON.stringify([entry, ...filtered]));
        setResume(entry.data);
        showToast("Resume saved locally (Sign in to sync to cloud)!");
        pushNotification("Resume Saved", `"${entry.title}" was saved locally in Guest Mode.`);
      }
    } catch (err) {
      showToast(err?.message || "Unable to save resume.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    const val = skillInput.trim();
    if (!val) return;
    if (!resume.skills.includes(val)) {
      updateResume((prev) => ({ ...prev, skills: [...prev.skills, val] }));
    }
    setSkillInput("");
  };

  const handleGenerateAISummary = () => {
    const role = resume.jobTitle || "Software & Web Developer";
    const skillText =
      resume.skills.length > 0 ? resume.skills.slice(0, 6).join(", ") : "modern web technologies";
    const generated = `Results-driven ${role} skilled in ${skillText}. Experienced in building scalable, responsive applications with clean architecture, database management, and strong problem-solving focus.`;
    updateResume({ summary: generated });
    showToast("Generated ATS-optimized professional summary");
  };

  const completionStats = useMemo(() => {
    const status = {
      personal: Boolean(resume.fullName && resume.email && resume.phone),
      summary: Boolean(resume.summary && resume.skills.length >= 3),
      experience: resume.experience.length > 0,
      education: resume.education.length > 0,
      projects: resume.projects.length > 0,
      certifications: resume.certifications.length > 0,
      custom: resume.customSections.length > 0,
    };
    const done = Object.values(status).filter(Boolean).length;
    const percent = Math.round((done / STEPS.length) * 100);
    return { status, percent };
  }, [resume]);

  const currentStepIndex = STEPS.findIndex((s) => s.id === activeStep);
  const isSingleColumn = resume.layoutStyle === "single" || resume.layoutStyle === "table-academic";
  const isTabular = resume.layoutStyle === "table-academic";

  return (
    <div className="rg-builder-shell">
      {/* Top Toolbar */}
      <div className="rg-builder-toolbar">
        <div className="rg-toolbar-left">
          <input
            type="text"
            className="rg-resume-title-input"
            value={resume.title}
            onChange={(e) => updateResume({ title: e.target.value })}
            aria-label="Resume Title"
          />
          {lastSavedTime && <span className="rg-saved-pill">Saved {lastSavedTime}</span>}
        </div>

        <div className="rg-toolbar-center">
          <button className="rg-tool-btn" onClick={handleUndo} disabled={history.length === 0}>
            <FiRotateCcw /> Undo
          </button>
          <button className="rg-tool-btn" onClick={handleRedo} disabled={redoStack.length === 0}>
            <FiRotateCw /> Redo
          </button>
        </div>

        <div className="rg-toolbar-right">
          <button
            className="rg-tool-btn primary"
            onClick={handleSaveToCollection}
            disabled={saving}
          >
            <FiSave /> {saving ? "Saving..." : "Save Resume"}
          </button>
          <button className="rg-tool-btn" onClick={() => setShowPreview((p) => !p)}>
            {showPreview ? <FiEyeOff /> : <FiEye />}
            {showPreview ? "Hide Preview" : "Show Preview"}
          </button>
          <button className="rg-tool-btn" onClick={() => exportResumeAsPDF()}>
            <FiPrinter /> PDF
          </button>
          <button
            className="rg-tool-btn"
            onClick={() => {
              exportResumeAsWord(resume);
              showToast("Downloaded Word (.doc) resume!");
            }}
          >
            <FiFileText /> Word
          </button>
          <button className="rg-tool-btn" onClick={() => navigate("/ats-score")}>
            Check ATS →
          </button>
        </div>
      </div>

      {/* 3-Pane Workspace */}
      <div className={`rg-builder-grid ${!showPreview ? "no-preview" : ""}`}>
        {/* 1. Left Step Tracker */}
        <aside className="rg-steps-card">
          <div className="rg-completion-header">
            <span>COMPLETION</span>
            <span style={{ color: "var(--primary)" }}>{completionStats.percent}%</span>
          </div>
          <div className="rg-progress-track">
            <div className="rg-progress-fill" style={{ width: `${completionStats.percent}%` }} />
          </div>

          <div className="rg-step-list">
            {STEPS.map((step) => {
              const isDone = completionStats.status[step.id];
              return (
                <button
                  key={step.id}
                  className={`rg-step-btn ${activeStep === step.id ? "active" : ""}`}
                  onClick={() => setActiveStep(step.id)}
                >
                  <span className="rg-step-left">
                    {step.icon}
                    <span>{step.label}</span>
                  </span>
                  {isDone && <FiCheckCircle style={{ color: "var(--primary)" }} />}
                </button>
              );
            })}
          </div>
        </aside>

        {/* 2. Center Form Editor */}
        <section className="rg-form-card">
          {activeStep === "personal" && (
            <>
              <div className="rg-form-header">
                <div>
                  <h2>Personal Information</h2>
                  <p>Add your photo, contact details, and professional links</p>
                </div>
                <label className="rg-upload-label">
                  <FiUpload /> Auto-Fill from Resume (PDF / Word / Image)
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
                    hidden
                    onChange={handleFileUpload}
                  />
                </label>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  padding: "14px 16px",
                  borderRadius: "12px",
                  border: "1px solid var(--border-color)",
                  background: "var(--bg-main)",
                  marginBottom: "18px",
                  flexWrap: "wrap",
                }}
              >
                <div
                  style={{
                    width: "66px",
                    height: "66px",
                    borderRadius: "50%",
                    overflow: "hidden",
                    background: "var(--primary-soft)",
                    color: "var(--primary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.4rem",
                    border: "2px solid var(--primary)",
                    flexShrink: 0,
                  }}
                >
                  {resume.photo ? (
                    <img
                      src={resume.photo}
                      alt="Profile"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <FiCamera />
                  )}
                </div>

                <div style={{ flex: 1, minWidth: "180px" }}>
                  <strong style={{ fontSize: "0.88rem", display: "block" }}>
                    Profile Photo (Optional)
                  </strong>
                  <small style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
                    Only JPG, JPEG, or PNG allowed (Max 3 MB)
                  </small>
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  <label className="rg-tool-btn primary" style={{ cursor: "pointer" }}>
                    <FiCamera /> {resume.photo ? "Change Photo" : "Upload Photo"}
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      hidden
                      onChange={handlePhotoUpload}
                    />
                  </label>
                  {resume.photo && (
                    <button
                      type="button"
                      className="rg-tool-btn"
                      onClick={() => updateResume({ photo: "" })}
                    >
                      <FiTrash2 /> Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="rg-field-grid">
                <div className="rg-field">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Aarav Sharma"
                    value={resume.fullName}
                    onChange={(e) => updateResume({ fullName: e.target.value })}
                  />
                </div>
                <div className="rg-field">
                  <label>Target Job Title *</label>
                  <input
                    type="text"
                    placeholder="e.g. Full Stack Web Developer"
                    value={resume.jobTitle}
                    onChange={(e) => updateResume({ jobTitle: e.target.value })}
                  />
                </div>
                <div className="rg-field">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={resume.email}
                    onChange={(e) => updateResume({ email: e.target.value })}
                  />
                </div>
                <div className="rg-field">
                  <label>Phone Number *</label>
                  <div className="rg-phone-row">
                    <select
                      value={resume.countryCode}
                      onChange={(e) => updateResume({ countryCode: e.target.value })}
                    >
                      <option value="+91">+91 (IN)</option>
                      <option value="+1">+1 (US)</option>
                      <option value="+44">+44 (UK)</option>
                      <option value="+971">+971 (AE)</option>
                    </select>
                    <input
                      type="tel"
                      placeholder="98765 43210"
                      value={resume.phone}
                      onChange={(e) => updateResume({ phone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="rg-field">
                  <label>City *</label>
                  <input
                    type="text"
                    placeholder="e.g. Jaipur"
                    value={resume.city}
                    onChange={(e) => updateResume({ city: e.target.value })}
                  />
                </div>
                <div className="rg-field">
                  <label>State / Province</label>
                  <input
                    type="text"
                    placeholder="e.g. Rajasthan"
                    value={resume.state}
                    onChange={(e) => updateResume({ state: e.target.value })}
                  />
                </div>
                <div className="rg-field">
                  <label>PIN / Postal Code</label>
                  <input
                    type="text"
                    placeholder="e.g. 302001"
                    value={resume.pincode}
                    onChange={(e) => updateResume({ pincode: e.target.value })}
                  />
                </div>
                <div className="rg-field">
                  <label>Country *</label>
                  <input
                    type="text"
                    value={resume.country}
                    onChange={(e) => updateResume({ country: e.target.value })}
                  />
                </div>
                <div className="rg-field">
                  <label>LinkedIn Profile URL</label>
                  <input
                    type="text"
                    placeholder="linkedin.com/in/yourname"
                    value={resume.linkedin}
                    onChange={(e) => updateResume({ linkedin: e.target.value })}
                  />
                </div>
                <div className="rg-field">
                  <label>GitHub / Portfolio URL</label>
                  <input
                    type="text"
                    placeholder="github.com/yourusername"
                    value={resume.github}
                    onChange={(e) => updateResume({ github: e.target.value })}
                  />
                </div>
              </div>
            </>
          )}

          {activeStep === "summary" && (
            <>
              <div className="rg-form-header">
                <div>
                  <h2>Professional Summary & Skills</h2>
                  <p>Highlight your core strengths and ATS keywords</p>
                </div>
              </div>

              <div className="rg-field-grid">
                <div className="rg-field full">
                  <label>
                    <span>Professional Summary / Objective</span>
                    <button
                      type="button"
                      className="rg-ai-inline-btn"
                      onClick={handleGenerateAISummary}
                    >
                      <FiZap /> Auto-Draft with AI
                    </button>
                  </label>
                  <textarea
                    rows="5"
                    placeholder="Write a concise 2–3 sentence summary highlighting your experience, technical stack, and key achievements..."
                    value={resume.summary}
                    onChange={(e) => updateResume({ summary: e.target.value })}
                  />
                </div>

                <div className="rg-field full">
                  <label>Add Key Skills (Press Enter)</label>
                  <form onSubmit={handleAddSkill} style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="text"
                      placeholder="e.g. React.js, Node.js, MySQL, Python..."
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                    />
                    <button type="submit" className="rg-tool-btn primary">
                      Add
                    </button>
                  </form>

                  <div className="rg-skill-chips">
                    {resume.skills.map((skill) => (
                      <span key={skill} className="rg-skill-chip">
                        {skill}
                        <button
                          type="button"
                          onClick={() =>
                            updateResume((prev) => ({
                              ...prev,
                              skills: prev.skills.filter((s) => s !== skill),
                            }))
                          }
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeStep === "experience" && (
            <>
              <div className="rg-form-header">
                <div>
                  <h2>Work Experience</h2>
                  <p>Add internships, full-time roles, or freelance work</p>
                </div>
              </div>

              {resume.experience.map((exp, idx) => (
                <div key={idx} className="rg-item-box">
                  <div className="rg-item-box-head">
                    <span>Role #{idx + 1}</span>
                    <button
                      type="button"
                      className="rg-remove-btn"
                      onClick={() =>
                        updateResume((prev) => ({
                          ...prev,
                          experience: prev.experience.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      <FiTrash2 /> Remove
                    </button>
                  </div>

                  <div className="rg-field-grid">
                    <div className="rg-field">
                      <label>Job Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Frontend Developer"
                        value={exp.role}
                        onChange={(e) => {
                          const updated = [...resume.experience];
                          updated[idx] = { ...exp, role: e.target.value };
                          updateResume({ experience: updated });
                        }}
                      />
                    </div>
                    <div className="rg-field">
                      <label>Company / Organization</label>
                      <input
                        type="text"
                        placeholder="e.g. TechNova Pvt Ltd"
                        value={exp.company}
                        onChange={(e) => {
                          const updated = [...resume.experience];
                          updated[idx] = { ...exp, company: e.target.value };
                          updateResume({ experience: updated });
                        }}
                      />
                    </div>
                    <div className="rg-field full">
                      <label>Duration</label>
                      <input
                        type="text"
                        placeholder="e.g. Jan 2025 – Present"
                        value={exp.duration}
                        onChange={(e) => {
                          const updated = [...resume.experience];
                          updated[idx] = { ...exp, duration: e.target.value };
                          updateResume({ experience: updated });
                        }}
                      />
                    </div>
                    <div className="rg-field full">
                      <label>Key Responsibilities & Impact</label>
                      <textarea
                        rows="3"
                        placeholder="• Built responsive dashboards improving load speed by 35%..."
                        value={exp.description}
                        onChange={(e) => {
                          const updated = [...resume.experience];
                          updated[idx] = { ...exp, description: e.target.value };
                          updateResume({ experience: updated });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="rg-add-block-btn"
                onClick={() =>
                  updateResume((prev) => ({
                    ...prev,
                    experience: [
                      ...prev.experience,
                      { role: "", company: "", duration: "", description: "" },
                    ],
                  }))
                }
              >
                <FiPlus /> Add Work Experience
              </button>
            </>
          )}

          {activeStep === "education" && (
            <>
              <div className="rg-form-header">
                <div>
                  <h2>Education</h2>
                  <p>Include your degrees, diplomas, and academic scores</p>
                </div>
              </div>

              {resume.education.map((edu, idx) => (
                <div key={idx} className="rg-item-box">
                  <div className="rg-item-box-head">
                    <span>Qualification #{idx + 1}</span>
                    <button
                      type="button"
                      className="rg-remove-btn"
                      onClick={() =>
                        updateResume((prev) => ({
                          ...prev,
                          education: prev.education.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      <FiTrash2 /> Remove
                    </button>
                  </div>

                  <div className="rg-field-grid">
                    <div className="rg-field">
                      <label>Degree / Course</label>
                      <input
                        type="text"
                        placeholder="e.g. Master of Computer Applications (MCA)"
                        value={edu.degree}
                        onChange={(e) => {
                          const updated = [...resume.education];
                          updated[idx] = { ...edu, degree: e.target.value };
                          updateResume({ education: updated });
                        }}
                      />
                    </div>
                    <div className="rg-field">
                      <label>University / Institute</label>
                      <input
                        type="text"
                        placeholder="e.g. Vivekananda Global University"
                        value={edu.institution}
                        onChange={(e) => {
                          const updated = [...resume.education];
                          updated[idx] = { ...edu, institution: e.target.value };
                          updateResume({ education: updated });
                        }}
                      />
                    </div>
                    <div className="rg-field">
                      <label>Graduation Year</label>
                      <input
                        type="text"
                        placeholder="e.g. 2026"
                        value={edu.year}
                        onChange={(e) => {
                          const updated = [...resume.education];
                          updated[idx] = { ...edu, year: e.target.value };
                          updateResume({ education: updated });
                        }}
                      />
                    </div>
                    <div className="rg-field">
                      <label>CGPA / Percentage</label>
                      <input
                        type="text"
                        placeholder="e.g. 8.5 CGPA"
                        value={edu.score}
                        onChange={(e) => {
                          const updated = [...resume.education];
                          updated[idx] = { ...edu, score: e.target.value };
                          updateResume({ education: updated });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="rg-add-block-btn"
                onClick={() =>
                  updateResume((prev) => ({
                    ...prev,
                    education: [
                      ...prev.education,
                      { degree: "", institution: "", year: "", score: "" },
                    ],
                  }))
                }
              >
                <FiPlus /> Add Education
              </button>
            </>
          )}

          {activeStep === "projects" && (
            <>
              <div className="rg-form-header">
                <div>
                  <h2>Projects</h2>
                  <p>Showcase practical applications you have built</p>
                </div>
              </div>

              {resume.projects.map((proj, idx) => (
                <div key={idx} className="rg-item-box">
                  <div className="rg-item-box-head">
                    <span>Project #{idx + 1}</span>
                    <button
                      type="button"
                      className="rg-remove-btn"
                      onClick={() =>
                        updateResume((prev) => ({
                          ...prev,
                          projects: prev.projects.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      <FiTrash2 /> Remove
                    </button>
                  </div>

                  <div className="rg-field-grid">
                    <div className="rg-field">
                      <label>Project Name</label>
                      <input
                        type="text"
                        placeholder="e.g. ResumeGeniusAI"
                        value={proj.name}
                        onChange={(e) => {
                          const updated = [...resume.projects];
                          updated[idx] = { ...proj, name: e.target.value };
                          updateResume({ projects: updated });
                        }}
                      />
                    </div>
                    <div className="rg-field">
                      <label>Tech Stack / Subtitle</label>
                      <input
                        type="text"
                        placeholder="e.g. React, Node.js, MongoDB"
                        value={proj.tech}
                        onChange={(e) => {
                          const updated = [...resume.projects];
                          updated[idx] = { ...proj, tech: e.target.value };
                          updateResume({ projects: updated });
                        }}
                      />
                    </div>
                    <div className="rg-field full">
                      <label>Project Highlights</label>
                      <textarea
                        rows="3"
                        placeholder="Describe what problem it solves and key features..."
                        value={proj.description}
                        onChange={(e) => {
                          const updated = [...resume.projects];
                          updated[idx] = { ...proj, description: e.target.value };
                          updateResume({ projects: updated });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="rg-add-block-btn"
                onClick={() =>
                  updateResume((prev) => ({
                    ...prev,
                    projects: [...prev.projects, { name: "", tech: "", description: "" }],
                  }))
                }
              >
                <FiPlus /> Add Project
              </button>
            </>
          )}

          {activeStep === "certifications" && (
            <>
              <div className="rg-form-header">
                <div>
                  <h2>Certifications & Achievements</h2>
                  <p>Add verified courses, hackathons, conferences, or honors</p>
                </div>
              </div>

              {resume.certifications.map((cert, idx) => (
                <div key={idx} className="rg-item-box">
                  <div className="rg-item-box-head">
                    <span>Item #{idx + 1}</span>
                    <button
                      type="button"
                      className="rg-remove-btn"
                      onClick={() =>
                        updateResume((prev) => ({
                          ...prev,
                          certifications: prev.certifications.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      <FiTrash2 /> Remove
                    </button>
                  </div>

                  <div className="rg-field-grid">
                    <div className="rg-field">
                      <label>Certificate / Achievement Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Participated in International Coding Competition"
                        value={cert.title}
                        onChange={(e) => {
                          const updated = [...resume.certifications];
                          updated[idx] = { ...cert, title: e.target.value };
                          updateResume({ certifications: updated });
                        }}
                      />
                    </div>
                    <div className="rg-field">
                      <label>Issuing Organization / Year (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. NPTEL / 2026"
                        value={cert.issuer}
                        onChange={(e) => {
                          const updated = [...resume.certifications];
                          updated[idx] = { ...cert, issuer: e.target.value };
                          updateResume({ certifications: updated });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="rg-add-block-btn"
                onClick={() =>
                  updateResume((prev) => ({
                    ...prev,
                    certifications: [...prev.certifications, { title: "", issuer: "" }],
                  }))
                }
              >
                <FiPlus /> Add Certification / Achievement
              </button>
            </>
          )}

          {activeStep === "custom" && (
            <>
              <div className="rg-form-header">
                <div>
                  <h2>Custom Sections (Add Anything)</h2>
                  <p>
                    Add Languages, Extra-Curricular Activities, Hobbies, Publications, or any custom block
                  </p>
                </div>
              </div>

              {resume.customSections.map((sec, idx) => (
                <div key={idx} className="rg-item-box">
                  <div className="rg-item-box-head">
                    <span>Custom Section #{idx + 1}</span>
                    <button
                      type="button"
                      className="rg-remove-btn"
                      onClick={() =>
                        updateResume((prev) => ({
                          ...prev,
                          customSections: prev.customSections.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      <FiTrash2 /> Remove
                    </button>
                  </div>

                  <div className="rg-field-grid">
                    <div className="rg-field full">
                      <label>Section Heading *</label>
                      <input
                        type="text"
                        placeholder="e.g. Languages Known / Extra-Curricular Activities / Volunteer Work"
                        value={sec.heading}
                        onChange={(e) => {
                          const updated = [...resume.customSections];
                          updated[idx] = { ...sec, heading: e.target.value };
                          updateResume({ customSections: updated });
                        }}
                      />
                    </div>
                    <div className="rg-field full">
                      <label>Details / Bullet Points (One per line)</label>
                      <textarea
                        rows="3"
                        placeholder={"Hindi (Fluent), English (Professional)\nParticipated in AI & ML Workshop"}
                        value={sec.items}
                        onChange={(e) => {
                          const updated = [...resume.customSections];
                          updated[idx] = { ...sec, items: e.target.value };
                          updateResume({ customSections: updated });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="rg-add-block-btn"
                onClick={() =>
                  updateResume((prev) => ({
                    ...prev,
                    customSections: [...prev.customSections, { heading: "", items: "" }],
                  }))
                }
              >
                <FiPlus /> Add Custom Section
              </button>
            </>
          )}

          {/* Step Navigation Footer */}
          <div className="rg-form-footer">
            <button
              type="button"
              className="rg-tool-btn"
              disabled={currentStepIndex === 0}
              onClick={() => setActiveStep(STEPS[currentStepIndex - 1].id)}
            >
              <FiArrowLeft /> Previous
            </button>

            {currentStepIndex < STEPS.length - 1 ? (
              <button
                type="button"
                className="rg-tool-btn primary"
                onClick={() => setActiveStep(STEPS[currentStepIndex + 1].id)}
              >
                Save & Continue <FiArrowRight />
              </button>
            ) : (
              <button
                type="button"
                className="rg-tool-btn primary"
                onClick={async () => {
                  await handleSaveToCollection();
                  navigate("/ats-score");
                }}
              >
                Finish & Run ATS Check <FiArrowRight />
              </button>
            )}
          </div>
        </section>

        {/* 3. Right Live A4 Preview */}
        {showPreview && (
          <aside className="rg-preview-card">
            <div className="rg-preview-top">
              <span>Live A4 Preview</span>
              <div className="rg-swatch-row">
                {ACCENT_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    className="rg-swatch"
                    style={{ background: hex }}
                    onClick={() => updateResume({ accentColor: hex })}
                    title="Switch Accent Color"
                  />
                ))}
              </div>
            </div>

            <div
              id="rg-printable-resume"
              className={`rg-a4-sheet ${isSingleColumn ? "single-col" : ""}`}
              style={{ "--tpl-accent": resume.accentColor }}
            >
              {!isSingleColumn && (
                <div className="rg-a4-left">
                  {resume.photo && (
                    <div style={{ display: "flex", justifyContent: "center", marginBottom: "4px" }}>
                      <img
                        src={resume.photo}
                        alt="Candidate"
                        style={{
                          width: "74px",
                          height: "74px",
                          borderRadius: "50%",
                          objectFit: "cover",
                          border: "2px solid rgba(255,255,255,0.7)",
                        }}
                      />
                    </div>
                  )}

                  <div>
                    <h4>Contact</h4>
                    <div className="rg-a4-contact-list">
                      {resume.email && <span>{resume.email}</span>}
                      {resume.phone && (
                        <span>
                          {resume.countryCode} {resume.phone}
                        </span>
                      )}
                      {(resume.city || resume.country) && (
                        <span>
                          {[resume.city, resume.state, resume.country].filter(Boolean).join(", ")}
                        </span>
                      )}
                      {resume.linkedin && <span>{resume.linkedin}</span>}
                      {resume.github && <span>{resume.github}</span>}
                    </div>
                  </div>

                  {resume.skills.length > 0 && (
                    <div>
                      <h4>Skills</h4>
                      <div>
                        {resume.skills.map((s) => (
                          <span key={s} className="rg-a4-skill-pill">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {resume.certifications.length > 0 && (
                    <div>
                      <h4>Achievements</h4>
                      {resume.certifications.map((c, i) => (
                        <div key={i} style={{ marginBottom: "5px", fontSize: "0.65rem" }}>
                          <strong>• {c.title}</strong>
                          {c.issuer && <div style={{ opacity: 0.8 }}>{c.issuer}</div>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="rg-a4-right">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  <div>
                    <div className="rg-a4-name">{resume.fullName || "YOUR FULL NAME"}</div>
                    {resume.jobTitle && <div className="rg-a4-role">{resume.jobTitle}</div>}
                    {isSingleColumn && (
                      <div style={{ fontSize: "0.66rem", color: "#475569", marginTop: "4px" }}>
                        {[
                          resume.email,
                          resume.phone ? `${resume.countryCode} ${resume.phone}` : "",
                          [resume.city, resume.state, resume.country].filter(Boolean).join(", "),
                          resume.linkedin,
                          resume.github,
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      </div>
                    )}
                  </div>

                  {isSingleColumn && resume.photo && (
                    <img
                      src={resume.photo}
                      alt="Candidate"
                      style={{
                        width: "62px",
                        height: "62px",
                        borderRadius: "8px",
                        objectFit: "cover",
                        border: "1px solid #cbd5e1",
                        flexShrink: 0,
                      }}
                    />
                  )}
                </div>

                {resume.summary && (
                  <div>
                    <div className="rg-a4-sec-title">Professional Summary</div>
                    <p style={{ fontSize: "0.68rem", color: "#334155" }}>{resume.summary}</p>
                  </div>
                )}

                {isSingleColumn && resume.skills.length > 0 && (
                  <div>
                    <div className="rg-a4-sec-title">Skills</div>
                    {isTabular ? (
                      <table className="rg-a4-table">
                        <thead>
                          <tr>
                            <th style={{ width: "30%" }}>Category</th>
                            <th>Skills</th>
                          </tr>
                        </thead>
                        <tbody>
                          {groupSkillsByCategory(resume.skills).map((row) => (
                            <tr key={row.category}>
                              <td>
                                <strong>{row.category}</strong>
                              </td>
                              <td>{row.skills.join(", ")}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p style={{ fontSize: "0.68rem" }}>{resume.skills.join(" • ")}</p>
                    )}
                  </div>
                )}

                {resume.experience.length > 0 && (
                  <div>
                    <div className="rg-a4-sec-title">Work Experience</div>
                    {resume.experience.map((exp, i) => (
                      <div key={i} className="rg-a4-entry">
                        <strong>{exp.role || "Role Title"}</strong>
                        <span>
                          {exp.company} {exp.duration ? `• ${exp.duration}` : ""}
                        </span>
                        {exp.description && (
                          <p style={{ marginTop: "2px", fontSize: "0.66rem" }}>{exp.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {resume.projects.length > 0 && (
                  <div>
                    <div className="rg-a4-sec-title">Projects</div>
                    {resume.projects.map((p, i) => (
                      <div key={i} className="rg-a4-entry">
                        <strong>
                          {p.name || "Project"} {p.tech ? `(${p.tech})` : ""}
                        </strong>
                        {p.description && <p style={{ fontSize: "0.66rem" }}>{p.description}</p>}
                      </div>
                    ))}
                  </div>
                )}

                {resume.education.length > 0 && (
                  <div>
                    <div className="rg-a4-sec-title">Education</div>
                    {isTabular ? (
                      <table className="rg-a4-table">
                        <thead>
                          <tr>
                            <th>Degree / Course</th>
                            <th>University / Board</th>
                            <th style={{ width: "14%" }}>Year</th>
                            <th style={{ width: "16%" }}>Score</th>
                          </tr>
                        </thead>
                        <tbody>
                          {resume.education.map((ed, i) => (
                            <tr key={i}>
                              <td>
                                <strong>{ed.degree}</strong>
                              </td>
                              <td>{ed.institution}</td>
                              <td>{ed.year}</td>
                              <td>{ed.score || "-"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      resume.education.map((ed, i) => (
                        <div key={i} className="rg-a4-entry">
                          <strong>{ed.degree || "Degree"}</strong>
                          <span>
                            {ed.institution} {ed.year ? `• ${ed.year}` : ""}{" "}
                            {ed.score ? `(${ed.score})` : ""}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {isSingleColumn && resume.certifications.length > 0 && (
                  <div>
                    <div className="rg-a4-sec-title">Certifications & Achievements</div>
                    {resume.certifications.map((c, i) => (
                      <div key={i} style={{ fontSize: "0.66rem", marginBottom: "3px" }}>
                        - {c.title} {c.issuer ? `(${c.issuer})` : ""}
                      </div>
                    ))}
                  </div>
                )}

                {resume.customSections.map(
                  (sec, idx) =>
                    (sec.heading || sec.items) && (
                      <div key={idx}>
                        <div className="rg-a4-sec-title">{sec.heading || "Additional Info"}</div>
                        {sec.items
                          .split("\n")
                          .filter(Boolean)
                          .map((line, li) => (
                            <div key={li} style={{ fontSize: "0.66rem", marginBottom: "2px" }}>
                              - {line}
                            </div>
                          ))}
                      </div>
                    )
                )}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

export default ResumeBuilder;