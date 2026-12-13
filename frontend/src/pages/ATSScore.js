import React, { useState, useEffect } from "react";
import { FiUpload, FiCheckCircle, FiAlertCircle, FiZap, FiFileText } from "react-icons/fi";
import { extractTextFromFile, parseResumeStructured } from "../utils/clientFileParser";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../services/api";

const ATSScore = () => {
  const { user, isGuest, isAuthenticated } = useAuth();
  const { showToast } = useTheme();

  const userId = user?.id || user?._id || "member";
  const draftStorageKey = isGuest ? "rg_draft_guest" : `rg_draft_${userId}`;

  const [activeResumeId, setActiveResumeId] = useState(null);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    linkedinOrGithub: "",
    summary: "",
    skills: "",
    education: "",
    experience: "",
    projects: "",
    jobDescription: "",
  });
  const [result, setResult] = useState(null);

  useEffect(() => {
    try {
      const draft = JSON.parse(localStorage.getItem(draftStorageKey) || "null");
      if (draft) {
        setActiveResumeId(draft._id || null);
        setForm((prev) => ({
          ...prev,
          fullName: draft.fullName || "",
          email: draft.email || "",
          phone: draft.phone || "",
          linkedinOrGithub: [draft.linkedin, draft.github].filter(Boolean).join(" | "),
          summary: draft.summary || "",
          skills: Array.isArray(draft.skills) ? draft.skills.join(", ") : "",
          education: Array.isArray(draft.education)
            ? draft.education
                .map((e) => [e.degree, e.institution, e.year].filter(Boolean).join(" - "))
                .join("\n")
            : "",
          experience: Array.isArray(draft.experience)
            ? draft.experience
                .map((ex) => `${ex.role} (${ex.company} ${ex.duration}): ${ex.description}`)
                .join("\n")
            : "",
          projects: Array.isArray(draft.projects)
            ? draft.projects.map((p) => `${p.name} [${p.tech}]: ${p.description}`).join("\n")
            : "",
        }));
      }
    } catch {
      // ignore
    }
  }, [draftStorageKey]);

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
      if (!rawText) rawText = await extractTextFromFile(file);

      const parsed = parseResumeStructured(rawText);

      setForm((prev) => ({
        ...prev,
        fullName: parsed.fullName || prev.fullName,
        email: parsed.email || prev.email,
        phone: parsed.phone || prev.phone,
        linkedinOrGithub:
          [parsed.linkedin, parsed.github].filter(Boolean).join(" | ") || prev.linkedinOrGithub,
        summary: parsed.summary || prev.summary,
        skills: parsed.skills.length ? parsed.skills.join(", ") : prev.skills,
        education: parsed.education.length
          ? parsed.education
              .map((ed) => [ed.degree, ed.institution, ed.year].filter(Boolean).join(" - "))
              .join("\n")
          : prev.education,
        experience: parsed.experience.length
          ? parsed.experience.map((ex) => `${ex.role} (${ex.company}): ${ex.description}`).join("\n")
          : prev.experience,
        projects: parsed.projects.length
          ? parsed.projects.map((p) => `${p.name}: ${p.description}`).join("\n")
          : prev.projects,
      }));

      showToast(`Parsed "${file.name}" completely!`);
    } catch (err) {
      showToast(
        err?.message || "Invalid file! Upload only PDF, Word (.doc/.docx), or Image (.jpg/.png)."
      );
    }
  };

  const calculateATS = async (e) => {
    e.preventDefault();
    let score = 0;
    const feedback = [];

    if (form.fullName.trim() && form.email.includes("@") && form.phone.trim().length >= 10) {
      score += 12;
      feedback.push({ ok: true, text: "Core contact details (Name, Email, 10-digit Phone) verified." });
    } else {
      feedback.push({
        ok: false,
        text: "Complete Name, valid Email, and 10-digit Phone number (+12 pts).",
      });
    }

    if (form.linkedinOrGithub.trim().length > 5) {
      score += 8;
      feedback.push({
        ok: true,
        text: "LinkedIn / GitHub profile link included for recruiter verification.",
      });
    } else {
      feedback.push({
        ok: false,
        text: "Add LinkedIn or GitHub URL — recruiters look for live code/profiles (+8 pts).",
      });
    }

    const summaryWords = form.summary.trim().split(/\s+/).filter(Boolean).length;
    if (summaryWords >= 25 && summaryWords <= 85) {
      score += 15;
      feedback.push({ ok: true, text: `Ideal professional summary length (${summaryWords} words).` });
    } else if (summaryWords >= 12) {
      score += 8;
      feedback.push({
        ok: false,
        text: "Expand summary to 30–60 words with target role + core tech stack (+7 pts).",
      });
    } else {
      feedback.push({ ok: false, text: "Write a complete 3–4 line Objective/Summary (+15 pts)." });
    }

    const skillList = form.skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (skillList.length >= 8) {
      score += 20;
      feedback.push({
        ok: true,
        text: `${skillList.length} relevant skills indexed for ATS keyword filters.`,
      });
    } else if (skillList.length >= 4) {
      score += 12;
      feedback.push({
        ok: false,
        text: "Add 8+ specific tools/frameworks (e.g., REST API, Git, Tailwind) (+8 pts).",
      });
    } else {
      feedback.push({
        ok: false,
        text: "Add at least 6–8 comma-separated technical skills (+20 pts).",
      });
    }

    if (form.experience.trim().length >= 40) {
      score += 15;
      feedback.push({
        ok: true,
        text: "Work experience / internship section contains descriptive duties.",
      });
    } else {
      feedback.push({
        ok: false,
        text: "Add detailed work experience or internship responsibilities (+15 pts).",
      });
    }

    if (form.projects.trim().length >= 35) {
      score += 12;
      feedback.push({ ok: true, text: "Practical projects with implementation details detected." });
    } else {
      feedback.push({
        ok: false,
        text: "Include 2+ projects with tech stack and problem solved (+12 pts).",
      });
    }

    if (form.education.trim().length >= 10) {
      score += 10;
      feedback.push({ ok: true, text: "Academic qualification details present." });
    } else {
      feedback.push({
        ok: false,
        text: "Add degree, college/university name, and passing year (+10 pts).",
      });
    }

    const combinedBody = `${form.experience} ${form.projects}`.toLowerCase();
    const hasActionVerbs =
      /(developed|implemented|built|designed|managed|created|optimized|integrated|automated|architected|engineered)/.test(
        combinedBody
      );
    const hasNumbers = /\d+%|\d+\+/.test(combinedBody);
    if (hasActionVerbs && hasNumbers) {
      score += 8;
      feedback.push({
        ok: true,
        text: "Strong action verbs AND measurable numbers/metrics found.",
      });
    } else if (hasActionVerbs) {
      score += 4;
      feedback.push({
        ok: false,
        text: "Good action verbs, but add measurable metrics (e.g., 'improved speed by 30%', 'handled 500+ records') (+4 pts).",
      });
    } else {
      feedback.push({
        ok: false,
        text: "Start bullets with strong action verbs (Developed, Built, Managed, Optimized) and add numbers (+8 pts).",
      });
    }

    let jdStats = null;
    if (form.jobDescription.trim().length > 15 && skillList.length > 0) {
      const jdLower = form.jobDescription.toLowerCase();
      const matched = skillList.filter((sk) => jdLower.includes(sk.toLowerCase()));
      const jdMatchPercent = Math.round((matched.length / skillList.length) * 100);
      jdStats = {
        jdMatchPercent,
        matchedCount: matched.length,
        totalSkills: skillList.length,
      };
    }

    setResult({ score, feedback, jdStats });
    localStorage.setItem("rg_latest_ats_score", String(score));

    // Sync ATS score back to active draft and MongoDB resume if logged in
    try {
      const draft = JSON.parse(localStorage.getItem(draftStorageKey) || "null");
      if (draft) {
        const updatedDraft = { ...draft, atsScore: score };
        localStorage.setItem(draftStorageKey, JSON.stringify(updatedDraft));
      }
      if (isAuthenticated && activeResumeId) {
        await api.updateResume(activeResumeId, { atsScore: score }).catch(() => {});
      }
    } catch {
      // ignore
    }

    showToast(`ATS Evaluation Complete: ${score}/100`);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.35fr 1fr", gap: "20px", alignItems: "start" }}>
      <form
        onSubmit={calculateATS}
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "14px",
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <div>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 800 }}>ATS Score & Keyword Optimizer</h2>
            <p style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
              Full 8-point recruiter & ATS compatibility audit
            </p>
          </div>
          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              padding: "9px 14px",
              borderRadius: "9px",
              border: "1px dashed var(--primary)",
              background: "var(--primary-soft)",
              color: "var(--primary)",
              fontSize: "0.82rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <FiUpload /> Upload Resume (PDF / Word / Image)
            <input
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
              hidden
              onChange={handleFileUpload}
            />
          </label>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          <input
            type="text"
            placeholder="Full Name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            style={inputStyle}
          />
          <input
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            style={inputStyle}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          <input
            type="text"
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            style={inputStyle}
          />
          <input
            type="text"
            placeholder="LinkedIn / GitHub URL"
            value={form.linkedinOrGithub}
            onChange={(e) => setForm({ ...form, linkedinOrGithub: e.target.value })}
            style={inputStyle}
          />
        </div>

        <textarea
          rows="3"
          placeholder="Complete Objective / Professional Summary"
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          style={inputStyle}
        />

        <textarea
          rows="2"
          placeholder="Skills (comma separated, e.g. HTML5, CSS3, JavaScript, PHP, MySQL, MongoDB, GitHub)"
          value={form.skills}
          onChange={(e) => setForm({ ...form, skills: e.target.value })}
          style={inputStyle}
        />

        <textarea
          rows="2"
          placeholder="Education (Degree, University, Passing Year)"
          value={form.education}
          onChange={(e) => setForm({ ...form, education: e.target.value })}
          style={inputStyle}
        />

        <textarea
          rows="3"
          placeholder="Work Experience & Responsibilities"
          value={form.experience}
          onChange={(e) => setForm({ ...form, experience: e.target.value })}
          style={inputStyle}
        />

        <textarea
          rows="3"
          placeholder="Projects & Tech Stack"
          value={form.projects}
          onChange={(e) => setForm({ ...form, projects: e.target.value })}
          style={inputStyle}
        />

        <textarea
          rows="2"
          placeholder="Optional: Paste Target Job Description to compare keyword match..."
          value={form.jobDescription}
          onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
          style={inputStyle}
        />

        <button
          type="submit"
          style={{
            padding: "12px",
            borderRadius: "10px",
            border: "none",
            background: "var(--primary)",
            color: "#ffffff",
            fontSize: "0.9rem",
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
          }}
        >
          <FiZap /> Run Full ATS Audit
        </button>
      </form>

      {/* Right Result Card */}
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "14px",
          padding: "24px",
          position: "sticky",
          top: "84px",
        }}
      >
        <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "16px" }}>
          ATS Evaluation Report
        </h3>

        {!result ? (
          <div style={{ textAlign: "center", padding: "40px 16px", color: "var(--text-muted)" }}>
            <FiFileText style={{ fontSize: "2.4rem", marginBottom: "10px" }} />
            <p style={{ fontSize: "0.88rem" }}>
              Upload your resume or click <strong>Run Full ATS Audit</strong> to inspect every section and actionable improvement.
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div
                style={{
                  width: "90px",
                  height: "90px",
                  minWidth: "90px",
                  borderRadius: "50%",
                  background: `conic-gradient(var(--primary) ${result.score * 3.6}deg, var(--bg-subtle) 0deg)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    width: "68px",
                    height: "68px",
                    borderRadius: "50%",
                    background: "var(--bg-card)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.15rem",
                    fontWeight: 800,
                  }}
                >
                  {result.score}%
                </div>
              </div>

              <div>
                <strong style={{ fontSize: "1.02rem", display: "block" }}>
                  {result.score >= 85
                    ? "Recruiter-Ready Resume"
                    : result.score >= 65
                    ? "Good Base — Optimize Metrics"
                    : "Needs Critical Sections"}
                </strong>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  {result.jdStats
                    ? `JD Keyword Overlap: ${result.jdStats.jdMatchPercent}% (${result.jdStats.matchedCount}/${result.jdStats.totalSkills} skills)`
                    : "Evaluated across 8 ATS parsing & impact rules"}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {result.feedback.map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "9px",
                    padding: "9px 11px",
                    borderRadius: "9px",
                    background: "var(--bg-main)",
                    fontSize: "0.81rem",
                    lineHeight: 1.4,
                  }}
                >
                  {item.ok ? (
                    <FiCheckCircle style={{ color: "var(--primary)", marginTop: "2px", minWidth: "15px" }} />
                  ) : (
                    <FiAlertCircle style={{ color: "#d97706", marginTop: "2px", minWidth: "15px" }} />
                  )}
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: "9px",
  border: "1px solid var(--border-color)",
  background: "var(--bg-main)",
  color: "var(--text-main)",
  fontSize: "0.84rem",
  fontFamily: "inherit",
};

export default ATSScore;