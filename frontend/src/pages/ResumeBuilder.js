import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { saveAs } from "file-saver";

import Layout from "../components/Layout";
import ATSScoreCard from "../components/ATSScoreCard";
import api from "../services/api";

function ResumeBuilder() {
  const location = useLocation();
  const navigate = useNavigate();
  const prefill = location.state || {};

  const [editId] = useState(prefill._id || null);
  const [resume, setResume] = useState({
    name: prefill.name || "",
    email: prefill.email || "",
    phone: prefill.phone || "",
    skills: prefill.skills || "",
    education: prefill.education || "",
    experience: prefill.experience || "",
    summary: prefill.summary || ""
  });

  const [atsResult, setAtsResult] = useState(null);
  const [aiResume, setAiResume] = useState("");
  const [loading, setLoading] = useState("");
  const [uploadNote, setUploadNote] = useState("");

  const setField = (key, value) =>
    setResume((r) => ({ ...r, [key]: value }));

  const saveResume = async () => {
    if (!resume.name?.trim()) {
      alert("Please enter your name");
      return;
    }
    setLoading("save");
    try {
      const data = editId
        ? await api.updateResume(editId, resume)
        : await api.saveResume(resume);
      alert(data.message);
      const score = data.atsScore ?? data.updatedResume?.atsScore;
      if (score != null) {
        const full = await api.analyzeATS(resume);
        setAtsResult(full);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading("");
    }
  };

  const downloadPDF = async () => {
    try {
      const input = document.getElementById("resume-preview");
      const canvas = await html2canvas(input, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF();
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 10, 0, imgWidth, imgHeight);
      pdf.save(`${resume.name || "Resume"}.pdf`);
    } catch {
      alert("PDF download failed");
    }
  };

  const downloadWord = async () => {
    try {
      const doc = new Document({
        sections: [{
          children: [
            new Paragraph({ children: [new TextRun({ text: resume.name, bold: true, size: 32 })] }),
            new Paragraph(resume.email),
            new Paragraph(resume.phone),
            new Paragraph(""),
            new Paragraph({ children: [new TextRun({ text: "Summary", bold: true })] }),
            new Paragraph(resume.summary),
            new Paragraph({ children: [new TextRun({ text: "Skills", bold: true })] }),
            new Paragraph(resume.skills),
            new Paragraph({ children: [new TextRun({ text: "Education", bold: true })] }),
            new Paragraph(resume.education),
            new Paragraph({ children: [new TextRun({ text: "Experience", bold: true })] }),
            new Paragraph(resume.experience)
          ]
        }]
      });
      saveAs(await Packer.toBlob(doc), "Resume.docx");
    } catch {
      alert("Word download failed");
    }
  };

  const analyzeATS = async () => {
    setLoading("ats");
    try {
      const data = await api.analyzeATS(resume);
      setAtsResult(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading("");
    }
  };

  const improveWithAI = async () => {
    setLoading("ai");
    try {
      const data = await api.improveResume(resume);
      setAiResume(data.improvedResume);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading("");
    }
  };

  const uploadResume = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLoading("upload");
    try {
      const data = await api.uploadResume(file);
      const p = data.parsedData || {};
      setResume({
        name: p.name || "",
        email: p.email || "",
        phone: p.phone || "",
        skills: p.skills || "",
        education: p.education || "",
        experience: p.experience || "",
        summary: p.summary || ""
      });
      setUploadNote("Review extracted fields before scoring — OCR may have errors.");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading("");
      e.target.value = "";
    }
  };

  return (
    <Layout
      title={editId ? "Edit Resume" : "Resume Builder"}
      subtitle="Manual entry or upload PDF, DOCX, JPG, PNG"
    >
      <div className="builder-grid">
        <div className="card form-card">
          <p className="privacy-inline">
            By uploading, you consent to parsing your resume text for ATS analysis.
          </p>

          <label className="file-label">
            Upload resume
            <input
              type="file"
              accept=".pdf,.docx,.doc,.png,.jpg,.jpeg"
              onChange={uploadResume}
              disabled={!!loading}
            />
          </label>
          {uploadNote && <p className="muted">{uploadNote}</p>}

          <input placeholder="Full Name *" value={resume.name} onChange={(e) => setField("name", e.target.value)} />
          <input placeholder="Email" value={resume.email} onChange={(e) => setField("email", e.target.value)} />
          <input placeholder="Phone" value={resume.phone} onChange={(e) => setField("phone", e.target.value)} />
          <textarea placeholder="Professional summary" value={resume.summary} onChange={(e) => setField("summary", e.target.value)} rows={2} />
          <textarea placeholder="Skills (comma separated)" value={resume.skills} onChange={(e) => setField("skills", e.target.value)} rows={3} />
          <textarea placeholder="Education" value={resume.education} onChange={(e) => setField("education", e.target.value)} rows={3} />
          <textarea placeholder="Experience" value={resume.experience} onChange={(e) => setField("experience", e.target.value)} rows={4} />

          <div className="btn-row">
            <button type="button" className="btn btn-primary" onClick={saveResume} disabled={!!loading}>
              {loading === "save" ? "Saving..." : editId ? "Update Resume" : "Save Resume"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={analyzeATS} disabled={!!loading}>
              {loading === "ats" ? "Analyzing..." : "ATS Score"}
            </button>
            <button type="button" className="btn btn-accent" onClick={improveWithAI} disabled={!!loading}>
              {loading === "ai" ? "AI working..." : "Improve with AI"}
            </button>
          </div>

          <div className="btn-row">
            <button type="button" className="btn btn-secondary" onClick={downloadPDF}>Download PDF</button>
            <button type="button" className="btn btn-secondary" onClick={downloadWord}>Download Word</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate("/jobs", { state: { skills: resume.skills } })}>
              Find Jobs
            </button>
          </div>
        </div>

        <div className="preview-column">
          <div id="resume-preview" className="card resume-preview">
            <h1>{resume.name || "Your Name"}</h1>
            <p className="muted">{resume.email} · {resume.phone}</p>
            {resume.summary && (
              <>
                <h3>Summary</h3>
                <p>{resume.summary}</p>
              </>
            )}
            <h3>Skills</h3>
            <p>{resume.skills}</p>
            <h3>Education</h3>
            <p>{resume.education}</p>
            <h3>Experience</h3>
            <p>{resume.experience}</p>
          </div>

          <ATSScoreCard result={atsResult} />

          {aiResume && (
            <div className="card ai-box">
              <h3>AI Improved Resume</h3>
              <pre>{aiResume}</pre>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default ResumeBuilder;
