import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  Document,
  Packer,
  Paragraph,
  TextRun
} from "docx";
import { saveAs } from "file-saver";

import Layout from "../components/Layout";
import ATSScoreCard from "../components/ATSScoreCard";
import api from "../services/api";

const cleanSummary = (
  summary,
  extractedText = ""
) => {
  let finalSummary =
    summary?.trim() || "";

  const badWords = [
    "location",
    "objective",
    "date of birth",
    "email",
    "phone",
    "jaipur"
  ];

  const isBad =
    !finalSummary ||
    finalSummary.length < 20 ||
    badWords.some((word) =>
      finalSummary
        .toLowerCase()
        .includes(word)
    );

  if (isBad && extractedText) {
    const objectiveMatch =
      extractedText.match(
        /OBJECTIVE([\s\S]*?)(SKILLS|EDUCATION|EXPERIENCE)/i
      );

    if (objectiveMatch?.[1]) {
      finalSummary =
        objectiveMatch[1]
          .replace(/\n/g, " ")
          .trim();
    }
  }

  return finalSummary;
};

const ResumeBuilder = () => {
  const location =
    useLocation();

  const navigate =
    useNavigate();

  const prefill =
    location.state || {};

  const [editId] =
    useState(
      prefill._id || null
    );

  const [resume, setResume] =
    useState({
      name:
        prefill.name || "",
      email:
        prefill.email || "",
      phone:
        prefill.phone || "",
      summary:
        prefill.summary || "",
      skills:
        prefill.skills || "",
      education:
        prefill.education ||
        "",
      experience:
        prefill.experience ||
        "",
      rawText: ""
    });

  const [atsResult, setAtsResult] =
    useState(null);

  const [aiResume, setAiResume] =
    useState("");

  const [loading, setLoading] =
    useState("");

  const [uploadNote, setUploadNote] =
    useState("");

  const setField = (
    key,
    value
  ) => {
    setResume((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const uploadResume =
    async (e) => {
      const files =
        Array.from(
          e.target.files
        );

      if (!files.length)
        return;

      setLoading(
        "upload"
      );

      try {
        let combinedParsed =
          {
            name: "",
            email: "",
            phone: "",
            summary: "",
            skills: "",
            education:
              "",
            experience:
              "",
            rawText: ""
          };

        for (const file of files) {
          const data =
            await api.uploadResume(
              file
            );

          const p =
            data.parsedData ||
            {};

          combinedParsed.name =
            combinedParsed.name ||
            p.name ||
            "";

          combinedParsed.email =
            combinedParsed.email ||
            p.email ||
            "";

          combinedParsed.phone =
            combinedParsed.phone ||
            p.phone ||
            "";

          combinedParsed.summary +=
            (
              p.summary ||
              ""
            ) + "\n";

          combinedParsed.skills +=
            (
              Array.isArray(
                p.skills
              )
                ? p.skills.join(
                    ", "
                  )
                : p.skills ||
                  ""
            ) + ", ";

          combinedParsed.education +=
            (
              p.education ||
              ""
            ) + "\n";

          combinedParsed.experience +=
            (
              p.experience ||
              ""
            ) + "\n";

          combinedParsed.rawText +=
            (
              data.extractedText ||
              ""
            ) + "\n";
        }

        setResume({
          name:
            combinedParsed.name,
          email:
            combinedParsed.email,
          phone:
            combinedParsed.phone,
          summary:
            cleanSummary(
              combinedParsed.summary,
              combinedParsed.rawText
            ),
          skills:
            combinedParsed.skills
              .replace(
                /,+/g,
                ", "
              )
              .trim(),
          education:
            combinedParsed.education.trim(),
          experience:
            combinedParsed.experience.trim(),
          rawText:
            combinedParsed.rawText
        });

        setUploadNote(
          `Successfully processed ${files.length} page(s).`
        );
      } catch (err) {
        console.error(
          err
        );

        alert(
          err.message ||
            "Upload failed"
        );
      } finally {
        setLoading("");

        e.target.value =
          "";
      }
    };

  const saveResume =
    async () => {
      if (
        !resume.name?.trim()
      ) {
        alert(
          "Please enter your name"
        );
        return;
      }

      setLoading("save");

      try {
        const data =
          editId
            ? await api.updateResume(
                editId,
                resume
              )
            : await api.saveResume(
                resume
              );

        alert(
          data.message
        );
      } catch (err) {
        alert(
          err.message
        );
      } finally {
        setLoading("");
      }
    };

  const analyzeATS =
    async () => {
      setLoading("ats");

      try {
        const data =
          await api.analyzeATS(
            resume
          );

        setAtsResult(
          data
        );
      } catch (err) {
        alert(
          err.message
        );
      } finally {
        setLoading("");
      }
    };

  const improveWithAI =
    async () => {
      setLoading("ai");

      try {
        const data =
          await api.improveResume(
            resume
          );

        setAiResume(
          data.improvedResume
        );
      } catch (err) {
        alert(
          err.message
        );
      } finally {
        setLoading("");
      }
    };

  const downloadPDF =
    async () => {
      const input =
        document.getElementById(
          "resume-preview"
        );

      const canvas =
        await html2canvas(
          input
        );

      const imgData =
        canvas.toDataURL(
          "image/png"
        );

      const pdf =
        new jsPDF();

      pdf.addImage(
        imgData,
        "PNG",
        10,
        10,
        190,
        0
      );

      pdf.save(
        `${resume.name}.pdf`
      );
    };

  const downloadWord =
    async () => {
      const doc =
        new Document({
          sections: [
            {
              children: [
                new Paragraph(
                  resume.name
                ),
                new Paragraph(
                  resume.email
                ),
                new Paragraph(
                  resume.phone
                ),
                new Paragraph(
                  "Summary"
                ),
                new Paragraph(
                  resume.summary
                ),
                new Paragraph(
                  "Skills"
                ),
                new Paragraph(
                  resume.skills
                ),
                new Paragraph(
                  "Education"
                ),
                new Paragraph(
                  resume.education
                ),
                new Paragraph(
                  "Experience"
                ),
                new Paragraph(
                  resume.experience
                )
              ]
            }
          ]
        });

      const blob =
        await Packer.toBlob(
          doc
        );

      saveAs(
        blob,
        `${resume.name}.docx`
      );
    };

  return (
    <Layout
      title="Resume Builder"
      subtitle="Manual entry or upload PDF, DOCX, JPG, PNG"
    >
      <div className="builder-grid">
        <div className="card form-card">
          <p className="privacy-inline">
            By uploading,
            you consent to
            parsing your
            resume text for
            ATS analysis.
          </p>

          <label className="file-label">
            Upload Resume
          </label>

          <input
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
            onChange={
              uploadResume
            }
            disabled={
              !!loading
            }
          />

          {uploadNote && (
            <p className="muted">
              {uploadNote}
            </p>
          )}

          <input
            placeholder="Full Name *"
            value={
              resume.name
            }
            onChange={(e) =>
              setField(
                "name",
                e.target.value
              )
            }
          />

          <input
            placeholder="Email"
            value={
              resume.email
            }
            onChange={(e) =>
              setField(
                "email",
                e.target.value
              )
            }
          />

          <input
            placeholder="Phone"
            value={
              resume.phone
            }
            onChange={(e) =>
              setField(
                "phone",
                e.target.value
              )
            }
          />

          <textarea
            rows={2}
            placeholder="Professional Summary"
            value={
              resume.summary
            }
            onChange={(e) =>
              setField(
                "summary",
                e.target.value
              )
            }
          />

          <textarea
            rows={3}
            placeholder="Skills"
            value={
              resume.skills
            }
            onChange={(e) =>
              setField(
                "skills",
                e.target.value
              )
            }
          />

          <textarea
            rows={3}
            placeholder="Education"
            value={
              resume.education
            }
            onChange={(e) =>
              setField(
                "education",
                e.target.value
              )
            }
          />

          <textarea
            rows={4}
            placeholder="Experience"
            value={
              resume.experience
            }
            onChange={(e) =>
              setField(
                "experience",
                e.target.value
              )
            }
          />

          <div className="btn-row">
            <button
              onClick={
                saveResume
              }
            >
              Save Resume
            </button>

            <button
              onClick={
                analyzeATS
              }
            >
              ATS Score
            </button>

            <button
              onClick={
                improveWithAI
              }
            >
              Improve with AI
            </button>
          </div>

          <div className="btn-row">
            <button
              onClick={
                downloadPDF
              }
            >
              Download PDF
            </button>

            <button
              onClick={
                downloadWord
              }
            >
              Download Word
            </button>

            <button
              onClick={() =>
                navigate(
                  "/jobs",
                  {
                    state: {
                      skills:
                        resume.skills
                    }
                  }
                )
              }
            >
              Find Jobs
            </button>
          </div>
        </div>

        <div className="preview-column">
          <div
            id="resume-preview"
            className="card resume-preview"
          >
            <h1>
              {resume.name ||
                "Your Name"}
            </h1>

            <p className="muted">
              {
                resume.email
              }{" "}
              ·{" "}
              {
                resume.phone
              }
            </p>

            {resume.summary && (
              <>
                <h3>
                  Summary
                </h3>
                <p>
                  {cleanSummary(
                    resume.summary,
                    resume.rawText
                  )}
                </p>
              </>
            )}

            <h3>Skills</h3>
            <p>
              {
                resume.skills
              }
            </p>

            <h3>
              Education
            </h3>
            <p>
              {
                resume.education
              }
            </p>

            <h3>
              Experience
            </h3>
            <p>
              {
                resume.experience
              }
            </p>
          </div>

          <ATSScoreCard
            result={
              atsResult
            }
          />

          {aiResume && (
            <div className="card ai-box">
              <h3>
                AI Improved
                Resume
              </h3>
              <pre>
                {
                  aiResume
                }
              </pre>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ResumeBuilder;