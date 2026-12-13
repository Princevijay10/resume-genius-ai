import React, { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { FiMic, FiZap } from "react-icons/fi";
import InterviewQCard from "../components/InterviewQCard";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function isValidJobTitle(title = "") {
  const clean = String(title).trim();
  if (clean.length < 2 || clean.length > 80) return false;
  if (!/[a-zA-Z]{2,}/.test(clean)) return false;
  const words = clean.split(/\s+/);
  return words.some((w) => {
    const letters = w.replace(/[^a-zA-Z]/g, "");
    if (letters.length <= 2) return true;
    const hasVowel = /[aeiouAEIOU]/.test(letters);
    const mash = /[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]{5,}/.test(letters);
    return hasVowel && !mash;
  });
}

function InterviewPrep() {
  const location = useLocation();
  const { user, isGuest } = useAuth();
  const prefill = location.state || {};

  const userId = user?.id || user?._id || "member";
  const draftStorageKey = isGuest ? "rg_draft_guest" : `rg_draft_${userId}`;

  const activeDraft = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(draftStorageKey) || "null");
    } catch {
      return null;
    }
  }, [draftStorageKey]);

  const [form, setForm] = useState({
    jobTitle: prefill.jobTitle || "",
    company: prefill.company || "",
    skills: prefill.skills || "",
  });
  const [questions, setQuestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (prefill.jobTitle || prefill.skills) return;
    if (activeDraft) {
      setForm((prev) => ({
        ...prev,
        jobTitle: activeDraft.jobTitle || prev.jobTitle,
        skills: Array.isArray(activeDraft.skills)
          ? activeDraft.skills.join(", ")
          : prev.skills,
      }));
    }
  }, [activeDraft, prefill.jobTitle, prefill.skills]);

  const generate = async (e) => {
    e.preventDefault();
    if (!isValidJobTitle(form.jobTitle)) {
      setError(
        "Please enter a valid job role (e.g., Full Stack Web Developer, PHP Developer, Data Analyst)."
      );
      setQuestions(null);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await api.getInterviewQuestions({
        ...form,
        experience: activeDraft?.experience || [],
        projects: activeDraft?.projects || [],
      });
      setQuestions(data.questions || data);
    } catch (err) {
      setError(err.message || "Failed to generate interview questions.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "880px" }}>
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "14px",
          padding: "22px",
        }}
      >
        <h2 style={{ fontSize: "1.28rem", fontWeight: 800, marginBottom: "4px" }}>
          <FiMic style={{ verticalAlign: "middle", marginRight: "8px", color: "var(--primary)" }} />
          Interview Preparation
        </h2>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "16px" }}>
          AI-generated technical, HR & situational questions tailored to your resume and target role
        </p>

        <form onSubmit={generate} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <input
            placeholder="Job title (e.g. Full Stack Developer, PHP & MySQL Developer)"
            value={form.jobTitle}
            onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
            required
            style={inputStyle}
          />
          <input
            placeholder="Company (optional)"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            style={inputStyle}
          />
          <textarea
            placeholder="Your relevant skills (auto-filled from your active resume)"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
            rows={3}
            style={inputStyle}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "11px 18px",
              borderRadius: "10px",
              border: "none",
              background: "var(--primary)",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.88rem",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              cursor: "pointer",
            }}
          >
            <FiZap /> {loading ? "Generating tailored questions..." : "Generate Questions"}
          </button>
        </form>
      </div>

      {error && (
        <div
          style={{
            padding: "12px 16px",
            borderRadius: "10px",
            background: "#fef2f2",
            color: "#dc2626",
            border: "1px solid #fecaca",
            fontSize: "0.85rem",
            fontWeight: 600,
          }}
        >
          {error}
        </div>
      )}

      {questions && <InterviewQCard questions={questions} />}
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px 13px",
  borderRadius: "9px",
  border: "1px solid var(--border-color)",
  background: "var(--bg-main)",
  color: "var(--text-main)",
  fontSize: "0.86rem",
  fontFamily: "inherit",
};

export default InterviewPrep;