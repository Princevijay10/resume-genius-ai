import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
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

const templateStyles = [
  { name: "Dark Modern", background: "#0f172a", color: "#ffffff", accent: "#38bdf8", border: "#334155" },
  { name: "Classic White", background: "#ffffff", color: "#111827", accent: "#2563eb", border: "#dbeafe" },
  { name: "Bold Dark", background: "#111827", color: "#f9fafb", accent: "#f97316", border: "#374151" },
  { name: "Fresh Green", background: "#f8fafc", color: "#0f172a", accent: "#0f766e", border: "#ccfbf1" },
  { name: "Warm Yellow", background: "#fffbeb", color: "#1f2937", accent: "#d97706", border: "#fde68a" },
  { name: "Executive Blue", background: "#eff6ff", color: "#0f172a", accent: "#1d4ed8", border: "#bfdbfe" },
  { name: "Creative Purple", background: "#faf5ff", color: "#1f2937", accent: "#7c3aed", border: "#ddd6fe" },
  { name: "Minimal Clean", background: "#ffffff", color: "#0f172a", accent: "#475569", border: "#e2e8f0" },
  { name: "Corporate Pro", background: "#f9fafb", color: "#111827", accent: "#0f4c81", border: "#d1d5db" },
  { name: "Tech Stack", background: "#ecfeff", color: "#0f172a", accent: "#0891b2", border: "#a5f3fc" }
];

const ResumeBuilder = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [formData, setFormData] = useState(emptyResume);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [atsScore, setAtsScore] = useState(null);

  const initialTemplateRaw = Number(
    location.state?.selectedTemplate ||
    location.state?.template ||
    localStorage.getItem("selectedTemplate") ||
    1
  );
  const initialTemplate = Number.isFinite(initialTemplateRaw)
    ? Math.min(10, Math.max(1, initialTemplateRaw))
    : 1;
  const [selectedTemplate, setSelectedTemplate] = useState(initialTemplate);

  const theme = useMemo(
    () => templateStyles[selectedTemplate - 1],
    [selectedTemplate]
  );

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleTemplateChange = (e) => {
    const nextTemplate = Number(e.target.value);
    setSelectedTemplate(nextTemplate);
    localStorage.setItem("selectedTemplate", String(nextTemplate));
  };

  useEffect(() => {
    if (location.state?._id) {
      setEditingId(location.state._id);
      setFormData({
        name: location.state.name || "",
        email: location.state.email || "",
        phone: location.state.phone || "",
        summary: location.state.summary || "",
        skills: location.state.skills || "",
        education: location.state.education || "",
        experience: location.state.experience || ""
      });
      setAtsScore(location.state.atsScore ?? null);
    }
  }, [location.state]);

  const applyParsedResume = (parsed = {}) => {
    setFormData({
      name: parsed.name || "",
      email: parsed.email || "",
      phone: parsed.phone || "",
      summary: parsed.summary || "",
      skills: Array.isArray(parsed.skills) ? parsed.skills.join(", ") : parsed.skills || "",
      education: parsed.education || "",
      experience: parsed.experience || ""
    });
  };

  const handleFileUpload = async (e) => {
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
      alert("Resume extracted successfully.");
    } catch (err) {
      alert(err.message || "Resume extraction failed. Please fill manually.");
    } finally {
      setLoading(false);
      setUploadStatus("");
      e.target.value = "";
    }
  };

  const handleSave = async () => {
    if (!user) {
      alert("Please login to save your resume.");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      const data = editingId
        ? await api.updateResume(editingId, formData)
        : await api.saveResume(formData);
      setAtsScore(data.atsScore ?? null);
      alert(editingId ? "Resume updated successfully." : "Resume saved successfully.");
    } catch (err) {
      alert(err.message || "Save failed");
    } finally {
      setLoading(false);
    }
  };

  const handleATS = () => {
    setAtsScore(calculateATSScore(formData).atsScore);
  };

  const handleImprove = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.REACT_APP_API_URL || "http://localhost:5000/api"}/ai/improve-ats`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Improve failed");
      if (data.improved) {
        setFormData((prev) => ({ ...prev, ...data.improved }));
        alert("Resume improved successfully.");
      }
    } catch (err) {
      alert(err.message || "AI improvement failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById("selected-template-view");
    if (!element) {
      alert("Template preview not found.");
      return;
    }

    try {
      setLoading(true);
      setUploadStatus("Preparing selected template PDF...");

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: theme.background,
        windowWidth: element.scrollWidth,
        scrollX: 0,
        scrollY: -window.scrollY
      });

      const pdf = new jsPDF("p", "mm", "a4");
      const margin = 8;
      const pageWidth = 210;
      const pageHeight = 297;
      const contentWidth = pageWidth - margin * 2;
      const contentHeight = pageHeight - margin * 2;
      const pageCanvasHeight = Math.floor((contentHeight * canvas.width) / contentWidth);

      let sourceY = 0;
      let pageIndex = 0;

      while (sourceY < canvas.height) {
        const sliceHeight = Math.min(pageCanvasHeight, canvas.height - sourceY);
        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = canvas.width;
        pageCanvas.height = sliceHeight;

        const pageContext = pageCanvas.getContext("2d");
        pageContext.fillStyle = theme.background;
        pageContext.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        pageContext.drawImage(
          canvas,
          0,
          sourceY,
          canvas.width,
          sliceHeight,
          0,
          0,
          canvas.width,
          sliceHeight
        );

        if (pageIndex > 0) pdf.addPage();
        const imageData = pageCanvas.toDataURL("image/png");
        const renderHeight = (sliceHeight * contentWidth) / canvas.width;
        pdf.addImage(imageData, "PNG", margin, margin, contentWidth, renderHeight);

        sourceY += sliceHeight;
        pageIndex += 1;
      }

      const safeName = (formData.name || "Resume")
        .replace(/[^a-z0-9-_ ]/gi, "")
        .trim()
        .replace(/\s+/g, "_") || "Resume";
      pdf.save(`${safeName}_Template_${selectedTemplate}.pdf`);
    } catch (err) {
      alert(err.message || "Resume download failed. Please try again.");
    } finally {
      setLoading(false);
      setUploadStatus("");
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.formContainer}>
        <div style={styles.headerRow}>
          <div>
            <h2 style={styles.heading}>Resume Builder</h2>
            <p style={styles.muted}>Selected Template #{selectedTemplate} - {theme.name}</p>
          </div>
          <label style={styles.templateSelectLabel}>
            Template
            <select value={selectedTemplate} onChange={handleTemplateChange} style={styles.templateSelect}>
              {templateStyles.map((template, index) => (
                <option key={template.name} value={index + 1}>
                  #{index + 1} {template.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label style={styles.fileLabel}>
          Upload Existing Resume (PDF, DOCX, PNG, JPG)
          <input
            type="file"
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
            onChange={handleFileUpload}
            style={{ display: "none" }}
          />
        </label>

        {loading && <p style={styles.status}>{uploadStatus || "Working on it..."}</p>}

        <input placeholder="Full Name" value={formData.name} onChange={(e) => updateField("name", e.target.value)} style={styles.inputField} />
        <input type="email" placeholder="Email Address" value={formData.email} onChange={(e) => updateField("email", e.target.value)} style={styles.inputField} />
        <input placeholder="Phone Number" value={formData.phone} onChange={(e) => updateField("phone", e.target.value)} style={styles.inputField} />
        <textarea placeholder="Professional Summary" value={formData.summary} onChange={(e) => updateField("summary", e.target.value)} style={styles.textareaField} />
        <textarea placeholder="Skills (comma separated)" value={formData.skills} onChange={(e) => updateField("skills", e.target.value)} style={styles.textareaField} />
        <textarea placeholder="Education Details" value={formData.education} onChange={(e) => updateField("education", e.target.value)} style={styles.textareaField} />
        <textarea placeholder="Work Experience" value={formData.experience} onChange={(e) => updateField("experience", e.target.value)} style={styles.textareaField} />

        {atsScore !== null && <div style={styles.scoreBox}>ATS Score: {atsScore}%</div>}

        <div style={styles.btnGrid}>
          <button onClick={handleSave} style={styles.primaryBtn} disabled={loading}>
            {editingId ? "Update Resume" : "Save Resume"}
          </button>
          <button onClick={handleATS} style={styles.primaryBtn} disabled={loading}>ATS Score</button>
          <button onClick={handleImprove} style={styles.primaryBtn} disabled={loading}>Improve with AI</button>
          <button onClick={handleDownloadPDF} style={styles.successBtn} disabled={loading}>Download Selected Template</button>
        </div>
      </div>

      <div
        id="selected-template-view"
        style={{
          ...styles.previewContainer,
          background: theme.background,
          color: theme.color,
          borderColor: theme.border
        }}
      >
        <div style={{ borderBottom: `3px solid ${theme.accent}`, paddingBottom: 14, marginBottom: 18 }}>
          <h1 style={{ margin: 0, fontSize: 30, textTransform: "uppercase" }}>{formData.name || "Your Full Name"}</h1>
          <p style={{ marginTop: 8, fontSize: 14 }}>{formData.email || "email@example.com"} | {formData.phone || "Phone"}</p>
        </div>

        <ResumeSection title="Professional Summary" value={formData.summary} accent={theme.accent} />
        <ResumeSection title="Skills" value={formData.skills} accent={theme.accent} />
        <ResumeSection title="Work Experience" value={formData.experience} accent={theme.accent} />
        <ResumeSection title="Education" value={formData.education} accent={theme.accent} />
      </div>
    </div>
  );
};

function ResumeSection({ title, value, accent }) {
  return (
    <section style={{ marginBottom: 18 }}>
      <h3 style={{ margin: "0 0 8px", color: accent, fontSize: 15, textTransform: "uppercase" }}>{title}</h3>
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
        {value || "Add details here."}
      </p>
    </section>
  );
}

const styles = {
  wrapper: { display: "grid", gridTemplateColumns: "minmax(320px, 45%) 1fr", gap: 25, minHeight: "calc(100vh - 130px)", fontFamily: "Arial" },
  formContainer: { overflowY: "auto", paddingRight: 10, display: "flex", flexDirection: "column", gap: 12 },
  headerRow: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 },
  heading: { margin: 0, color: "#111827" },
  muted: { margin: "6px 0 0", color: "#64748b" },
  templateSelectLabel: { display: "flex", flexDirection: "column", gap: 6, color: "#334155", fontWeight: 700, fontSize: 12, minWidth: 190 },
  templateSelect: { minHeight: 38, border: "1px solid #D1D5DB", borderRadius: 6, padding: "0 10px", color: "#111827", background: "#fff", fontWeight: 600, outline: "none" },
  previewContainer: { minHeight: 780, padding: 34, borderRadius: 8, border: "1px solid", boxShadow: "0 4px 20px rgba(0,0,0,0.15)", boxSizing: "border-box" },
  fileLabel: { padding: 12, background: "#EEF2FF", color: "#4F46E5", border: "2px dashed #4F46E5", borderRadius: 8, cursor: "pointer", textAlign: "center", fontWeight: "bold", fontSize: 14 },
  status: { color: "#4F46E5", fontWeight: 700 },
  inputField: { padding: "10px 14px", borderRadius: 6, border: "1px solid #D1D5DB", fontSize: 14, outline: "none" },
  textareaField: { padding: "10px 14px", borderRadius: 6, border: "1px solid #D1D5DB", fontSize: 14, minHeight: 72, outline: "none", resize: "vertical" },
  scoreBox: { padding: 12, borderRadius: 8, background: "#ecfdf5", color: "#047857", fontWeight: 800 },
  btnGrid: { display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 },
  primaryBtn: { flex: "1 1 45%", padding: 11, background: "#4F46E5", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600, fontSize: 13 },
  successBtn: { flex: "1 1 100%", padding: 12, background: "#10B981", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: "bold", fontSize: 14, marginTop: 5 }
};

export default ResumeBuilder;
