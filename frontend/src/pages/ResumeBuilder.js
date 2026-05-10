import { useState } from "react";
import { useLocation } from "react-router-dom";

import jsPDF from "jspdf";
import html2canvas from "html2canvas";

import {
  Document,
  Packer,
  Paragraph,
  TextRun
} from "docx";

import { saveAs } from "file-saver";

function ResumeBuilder() {

  const location = useLocation();

  const prefillData =
    location.state?.resume || {};

  // ================= STATE =================

  const [resume, setResume] = useState({
    name: prefillData.name || "",
    email: prefillData.email || "",
    phone: prefillData.phone || "",
    skills: prefillData.skills || "",
    education: prefillData.education || "",
    experience: prefillData.experience || ""
  });

  const [atsResult, setAtsResult] =
    useState(null);

  const [uploadedText, setUploadedText] =
    useState("");

  const [aiResume, setAiResume] =
    useState("");



  // ================= SAVE =================

  const saveResume = async () => {

    try {

      const token =
        localStorage.getItem("token");

      if (!token) {

        alert("Please login first");

        return;
      }

      const res = await fetch(
        "http://localhost:5000/api/resume/save",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`
          },

          body: JSON.stringify(resume)
        }
      );

      const data = await res.json();

      alert(data.message);

    } catch (err) {

      console.log(err);

      alert("Failed to save resume");
    }
  };



  // ================= PDF =================

  const downloadPDF = async () => {

    const input =
      document.getElementById(
        "resume-preview"
      );

    const canvas =
      await html2canvas(input);

    const imgData =
      canvas.toDataURL("image/png");

    const pdf = new jsPDF();

    const imgWidth = 190;

    const pageHeight = 295;

    const imgHeight =
      (canvas.height * imgWidth) /
      canvas.width;

    let heightLeft = imgHeight;

    let position = 0;

    pdf.addImage(
      imgData,
      "PNG",
      10,
      position,
      imgWidth,
      imgHeight
    );

    heightLeft -= pageHeight;

    while (heightLeft >= 0) {

      position =
        heightLeft - imgHeight;

      pdf.addPage();

      pdf.addImage(
        imgData,
        "PNG",
        10,
        position,
        imgWidth,
        imgHeight
      );

      heightLeft -= pageHeight;
    }

    pdf.save("Resume.pdf");
  };



  // ================= WORD =================

  const downloadWord = async () => {

    const doc = new Document({

      sections: [
        {
          children: [

            new Paragraph({
              children: [
                new TextRun({
                  text: resume.name,
                  bold: true,
                  size: 32
                })
              ]
            }),

            new Paragraph(resume.email),

            new Paragraph(resume.phone),

            new Paragraph(""),

            new Paragraph({
              children: [
                new TextRun({
                  text: "Skills",
                  bold: true
                })
              ]
            }),

            new Paragraph(resume.skills),

            new Paragraph(""),

            new Paragraph({
              children: [
                new TextRun({
                  text: "Education",
                  bold: true
                })
              ]
            }),

            new Paragraph(resume.education),

            new Paragraph(""),

            new Paragraph({
              children: [
                new TextRun({
                  text: "Experience",
                  bold: true
                })
              ]
            }),

            new Paragraph(resume.experience)
          ]
        }
      ]
    });

    const blob =
      await Packer.toBlob(doc);

    saveAs(blob, "Resume.docx");
  };



  // ================= ATS =================

  const analyzeATS = async () => {

    try {

      const res = await fetch(
        "http://localhost:5000/api/ats/analyze",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json"
          },

          body: JSON.stringify({
            skills: resume.skills,
            education:
              resume.education,
            experience:
              resume.experience
          })
        }
      );

      const data = await res.json();

      setAtsResult(data);

    } catch (err) {

      console.log(err);

      alert("ATS analysis failed");
    }
  };



  // ================= AI =================

  const improveWithAI = async () => {

    try {

      const res = await fetch(
        "http://localhost:5000/api/ai/improve-resume",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json"
          },

          body: JSON.stringify(resume)
        }
      );

      const data = await res.json();

      setAiResume(
        data.improvedResume
      );

    } catch (err) {

      console.log(err);

      alert(
        "AI improvement failed"
      );
    }
  };



  // ================= UPLOAD =================

  const uploadResume = async (e) => {

  const file = e.target.files[0];

  if (!file) return;

  const formData = new FormData();

  formData.append("resume", file);

  try {

    const res = await fetch(
      "http://localhost:5000/api/upload/resume",
      {
        method: "POST",
        body: formData
      }
    );

    const data = await res.json();

    if (!res.ok) {

      alert(data.message);

      return;
    }

    setResume({

      name:
        data.parsedData?.name || "",

      email:
        data.parsedData?.email || "",

      phone:
        data.parsedData?.phone || "",

      skills:
        data.parsedData?.skills || "",

      education:
        data.parsedData?.education || "",

      experience:
        data.parsedData?.experience || ""
    });

    setUploadedText(
      data.extractedText
    );

    alert(
      "Resume uploaded successfully"
    );

  } catch (err) {

    console.log(err);

    alert(
      "Server connection failed"
    );
  }
};



  return (

    <div style={styles.container}>


      {/* FORM */}

      <div style={styles.formSection}>

        <h1>Create Resume</h1>


        <input
          style={styles.input}
          placeholder="Full Name"
          value={resume.name}
          onChange={(e) =>
            setResume({
              ...resume,
              name: e.target.value
            })
          }
        />

        <input
          style={styles.input}
          placeholder="Email"
          value={resume.email}
          onChange={(e) =>
            setResume({
              ...resume,
              email: e.target.value
            })
          }
        />

        <input
          style={styles.input}
          placeholder="Phone"
          value={resume.phone}
          onChange={(e) =>
            setResume({
              ...resume,
              phone: e.target.value
            })
          }
        />

        <textarea
          style={styles.textarea}
          placeholder="Skills"
          value={resume.skills}
          onChange={(e) =>
            setResume({
              ...resume,
              skills: e.target.value
            })
          }
        />

        <textarea
          style={styles.textarea}
          placeholder="Education"
          value={resume.education}
          onChange={(e) =>
            setResume({
              ...resume,
              education: e.target.value
            })
          }
        />

        <textarea
          style={styles.textarea}
          placeholder="Experience"
          value={resume.experience}
          onChange={(e) =>
            setResume({
              ...resume,
              experience: e.target.value
            })
          }
        />



        <input
          type="file"
          onChange={uploadResume}
          style={styles.fileInput}
        />



        <button
          style={styles.button}
          onClick={saveResume}
        >
          Save Resume
        </button>

        <button
          style={styles.downloadBtn}
          onClick={downloadPDF}
        >
          Download PDF
        </button>

        <button
          style={styles.wordBtn}
          onClick={downloadWord}
        >
          Download Word
        </button>

        <button
          style={styles.atsBtn}
          onClick={analyzeATS}
        >
          Analyze ATS Score
        </button>

        <button
          style={styles.aiBtn}
          onClick={improveWithAI}
        >
          Improve with AI
        </button>

      </div>



      {/* PREVIEW */}

      <div style={styles.previewWrapper}>


        <div
          id="resume-preview"
          style={styles.previewSection}
        >

          <h1>
            {resume.name || "Your Name"}
          </h1>

          <p>{resume.email}</p>

          <p>{resume.phone}</p>

          <hr />

          <h2>Skills</h2>
          <p>{resume.skills}</p>

          <h2>Education</h2>
          <p>{resume.education}</p>

          <h2>Experience</h2>
          <p>{resume.experience}</p>

        </div>



        {
          atsResult && (

            <div style={styles.atsBox}>

              <h2>
                ATS Score:
                {" "}
                {atsResult.atsScore}%
              </h2>

              <ul>

                {
                  atsResult.suggestions.map(
                    (item, index) => (
                      <li key={index}>
                        {item}
                      </li>
                    )
                  )
                }

              </ul>

            </div>
          )
        }



        {
          aiResume && (

            <div style={styles.aiBox}>

              <h2>
                AI Improved Resume
              </h2>

              <pre>
                {aiResume}
              </pre>

            </div>
          )
        }



        {
          uploadedText && (

            <div style={styles.uploadBox}>

              <h2>
                Extracted Resume Text
              </h2>

              <pre>
                {uploadedText}
              </pre>

            </div>
          )
        }

      </div>

    </div>
  );
}



const styles = {

  container: {
    display: "flex",
    gap: "30px",
    padding: "40px",
    background: "#f4f4f4",
    minHeight: "100vh"
  },

  formSection: {
    flex: 1,
    background: "#fff",
    padding: "30px",
    borderRadius: "12px",
    boxShadow:
      "0px 0px 10px rgba(0,0,0,0.08)"
  },

  previewWrapper: {
    flex: 1
  },

  previewSection: {
    background: "#fff",
    padding: "30px",
    borderRadius: "12px",
    boxShadow:
      "0px 0px 10px rgba(0,0,0,0.08)"
  },

  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "8px",
    border: "1px solid #ccc"
  },

  textarea: {
    width: "100%",
    height: "100px",
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "8px",
    border: "1px solid #ccc"
  },

  fileInput: {
    marginBottom: "20px"
  },

  button: {
    width: "200px",
    padding: "12px",
    marginBottom: "12px",
    background: "#111",
    color: "#fff",
    border: "none",
    borderRadius: "8px"
  },

  downloadBtn: {
    width: "200px",
    padding: "12px",
    marginBottom: "12px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "8px"
  },

  wordBtn: {
    width: "200px",
    padding: "12px",
    marginBottom: "12px",
    background: "#16a34a",
    color: "#fff",
    border: "none",
    borderRadius: "8px"
  },

  atsBtn: {
    width: "200px",
    padding: "12px",
    marginBottom: "12px",
    background: "#7c3aed",
    color: "#fff",
    border: "none",
    borderRadius: "8px"
  },

  aiBtn: {
    width: "200px",
    padding: "12px",
    marginBottom: "12px",
    background: "#ff6b00",
    color: "#fff",
    border: "none",
    borderRadius: "8px"
  },

  atsBox: {
    marginTop: "25px",
    background: "#fff",
    padding: "20px",
    borderRadius: "12px"
  },

  aiBox: {
    marginTop: "25px",
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    whiteSpace: "pre-wrap"
  },

  uploadBox: {
    marginTop: "25px",
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    whiteSpace: "pre-wrap"
  }
};

export default ResumeBuilder;