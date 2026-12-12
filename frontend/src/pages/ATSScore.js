import React, { useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";
import { extractResumeFromFile } from "../utils/resumeParser";
import { calculateATSScore } from "../utils/atsScore";

const emptyResume = {
  name: "",
  email: "",
  phone: "",
  summary: "",
  skills: "",
  education: "",
  experience: ""
};

function ATSScore() {
  const [resume, setResume] = useState(emptyResume);
  const [score, setScore] = useState(null);
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");

  const handleChange = (e) => {
    setResume({ ...resume, [e.target.name]: e.target.value });
  };

  const applyParsedResume = (parsed = {}) => {
    const nextResume = {
      name: parsed.name || "",
      email: parsed.email || "",
      phone: parsed.phone || "",
      summary: parsed.summary || "",
      skills: Array.isArray(parsed.skills) ? parsed.skills.join(", ") : parsed.skills || "",
      education: parsed.education || "",
      experience: parsed.experience || ""
    };

    setResume(nextResume);
    const result = calculateATSScore(nextResume);
    setScore(result.atsScore);
    setTips(result.suggestions);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      setUploadStatus("Reading resume...");
      let data;

      try {
        data = await extractResumeFromFile(file, {
          onStatus: setUploadStatus
        });
      } catch (localErr) {
        setUploadStatus("Trying server parser...");
        data = await api.uploadResume(file);
      }

      const parsed = data.parsedData || data.extractedData || data.parsed || {};
      applyParsedResume(parsed);
      alert("Resume uploaded and parsed successfully.");
    } catch (err) {
      alert((err.message || "Resume parsing failed") + ". Please fill manually.");
    } finally {
      setLoading(false);
      setUploadStatus("");
      e.target.value = "";
    }
  };

  const checkATS = () => {
    const result = calculateATSScore(resume);
    setScore(result.atsScore);
    setTips(result.suggestions);
  };

  const improveATSWithAI = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.REACT_APP_API_URL || "http://localhost:5000/api"}/ai/improve-ats`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resume)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "AI improvement failed");
      if (data.improved) {
        const nextResume = { ...resume, ...data.improved };
        setResume(nextResume);
        const result = calculateATSScore(nextResume);
        setScore(result.atsScore);
        setTips(result.suggestions);
        alert("Resume improved with AI.");
      }
    } catch (err) {
      alert("AI improvement failed: " + (err.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = score === null ? "#6B7280" : score >= 80 ? "#10B981" : score >= 60 ? "#F59E0B" : "#EF4444";

  return (
    <Layout>
      <div style={styles.wrapper}>
        <h2 style={styles.pageTitle}>ATS Score Checker</h2>
        <p style={styles.pageSubtitle}>Upload your resume or fill manually to check ATS compatibility</p>

        <div style={styles.grid}>
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Resume Details</h3>

            <label style={styles.fileLabel}>
              Upload Resume (PDF/DOCX/PNG/JPG)
              <input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp" onChange={handleUpload} style={{ display: "none" }} />
            </label>
            {loading && <p style={styles.status}>{uploadStatus || "Processing..."}</p>}

            <p style={styles.orText}>or fill manually below</p>

            {["name", "email", "phone"].map((field) => (
              <input
                key={field}
                type={field === "email" ? "email" : "text"}
                name={field}
                placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                value={resume[field]}
                onChange={handleChange}
                style={styles.input}
              />
            ))}
            {["summary", "skills", "education", "experience"].map((field) => (
              <textarea
                key={field}
                name={field}
                placeholder={field.charAt(0).toUpperCase() + field.slice(1) + (field === "skills" ? " (comma separated)" : "")}
                value={resume[field]}
                onChange={handleChange}
                style={styles.textarea}
              />
            ))}

            <div style={styles.btnRow}>
              <button style={styles.primaryBtn} onClick={checkATS} disabled={loading}>
                Check ATS Score
              </button>
              <button style={styles.secondaryBtn} onClick={improveATSWithAI} disabled={loading}>
                Improve with AI
              </button>
            </div>
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>ATS Result</h3>
            {score !== null ? (
              <>
                <div style={{ ...styles.scoreCircle, borderColor: scoreColor }}>
                  <span style={{ color: scoreColor, fontSize: "42px", fontWeight: "800" }}>{score}%</span>
                </div>
                <p style={{ textAlign: "center", fontWeight: "600", color: scoreColor, fontSize: "16px", marginBottom: "16px" }}>
                  {score >= 80 ? "Excellent ATS Resume!" : score >= 60 ? "Good - Needs Minor Improvements" : "Low ATS Score - Needs Work"}
                </p>

                {tips.length > 0 && (
                  <>
                    <h4 style={{ color: "#374151", marginBottom: "10px" }}>Improvement Tips</h4>
                    <ul style={{ paddingLeft: "18px", display: "flex", flexDirection: "column", gap: "6px" }}>
                      {tips.map((tip, i) => (
                        <li key={i} style={{ fontSize: "14px", color: "#6B7280" }}>{tip}</li>
                      ))}
                    </ul>
                  </>
                )}
                {tips.length === 0 && (
                  <p style={{ color: "#10B981", fontWeight: "600", textAlign: "center" }}>All sections complete!</p>
                )}

                <div style={{ marginTop: "20px" }}>
                  <h4 style={{ color: "#374151", marginBottom: "10px" }}>Score Breakdown</h4>
                  {[
                    { label: "Keywords", points: 35, value: calculateATSScore(resume).breakdown.keywords },
                    { label: "Skills", points: 20, value: calculateATSScore(resume).breakdown.skills },
                    { label: "Education", points: 15, value: calculateATSScore(resume).breakdown.education },
                    { label: "Experience", points: 10, value: calculateATSScore(resume).breakdown.experience },
                    { label: "Contact", points: 10, value: calculateATSScore(resume).breakdown.contact },
                    { label: "Summary", points: 10, value: calculateATSScore(resume).breakdown.summary }
                  ].map((item, i) => (
                    <div key={i} style={styles.breakdownRow}>
                      <span style={{ fontSize: "13px", color: "#374151" }}>{item.label}</span>
                      <span style={{ fontSize: "13px", fontWeight: "600", color: item.value ? "#10B981" : "#EF4444" }}>
                        {item.value}/{item.points}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "40px 20px", color: "#9CA3AF" }}>
                <div style={{ fontSize: "44px", marginBottom: "16px", fontWeight: 800 }}>ATS</div>
                <p style={{ fontSize: "15px" }}>Fill in the form and click <strong>Check ATS Score</strong></p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

const styles = {
  wrapper: { fontFamily: "Arial, sans-serif", padding: "4px" },
  pageTitle: { fontSize: "26px", fontWeight: "800", color: "#1F2937", margin: "0 0 6px" },
  pageSubtitle: { fontSize: "14px", color: "#6B7280", margin: "0 0 24px" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" },
  card: { background: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid #E5E7EB", display: "flex", flexDirection: "column", gap: "10px" },
  cardTitle: { fontSize: "18px", fontWeight: "700", color: "#1F2937", margin: "0 0 4px" },
  fileLabel: { display: "block", padding: "11px 14px", background: "#EEF2FF", color: "#4F46E5", border: "2px dashed #C7D2FE", borderRadius: "10px", cursor: "pointer", textAlign: "center", fontWeight: "600", fontSize: "13px" },
  status: { color: "#4F46E5", fontSize: "13px", fontWeight: 700 },
  orText: { textAlign: "center", color: "#9CA3AF", fontSize: "12px", margin: "4px 0" },
  input: { padding: "10px 14px", borderRadius: "8px", border: "1.5px solid #E5E7EB", fontSize: "14px", outline: "none", width: "100%", boxSizing: "border-box" },
  textarea: { padding: "10px 14px", borderRadius: "8px", border: "1.5px solid #E5E7EB", fontSize: "14px", minHeight: "72px", outline: "none", resize: "vertical", width: "100%", boxSizing: "border-box" },
  btnRow: { display: "flex", gap: "10px", marginTop: "4px" },
  primaryBtn: { flex: 1, padding: "11px", background: "#4F46E5", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
  secondaryBtn: { flex: 1, padding: "11px", background: "#F3F4F6", color: "#374151", border: "1px solid #E5E7EB", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
  scoreCircle: { width: "140px", height: "140px", borderRadius: "50%", border: "6px solid", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", background: "#F9FAFB" },
  breakdownRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "1px solid #F3F4F6" }
};

export default ATSScore;
