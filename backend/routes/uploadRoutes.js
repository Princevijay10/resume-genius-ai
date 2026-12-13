const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const Tesseract = require("tesseract.js");

const ALLOWED_EXTS = [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"];

const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    if (!ALLOWED_EXTS.includes(ext)) {
      return cb(new Error("Unsupported file format. Only PDF, DOC, DOCX, JPG, and PNG are allowed."));
    }
    cb(null, true);
  }
});

function removeUploadedFile(filePath) {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

function hasValidMagicBytes(filePath, ext) {
  const fd = fs.openSync(filePath, "r");
  const buffer = Buffer.alloc(8);
  fs.readSync(fd, buffer, 0, 8, 0);
  fs.closeSync(fd);
  const hex = buffer.toString("hex").toUpperCase();

  if (ext === "pdf") return hex.startsWith("25504446");
  if (ext === "docx") return hex.startsWith("504B0304");
  if (ext === "doc") return hex.startsWith("D0CF11E0") || hex.startsWith("504B0304");
  if (ext === "jpg" || ext === "jpeg") return hex.startsWith("FFD8FF");
  if (ext === "png") return hex.startsWith("89504E47");
  return false;
}

function cleanText(text = "") {
  return text
    .replace(/\r/g, "")
    .replace(/\t/g, " ")
    .replace(/\u00A0/g, " ")
    .replace(/[ ]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const SECTION_HEADINGS = [
  "PROFESSIONAL SUMMARY",
  "CAREER OBJECTIVE",
  "OBJECTIVE",
  "SUMMARY",
  "PROFILE",
  "SKILLS",
  "TECHNICAL SKILLS",
  "KEY SKILLS",
  "COMPUTER SKILLS",
  "EDUCATION",
  "EDUCATIONAL QUALIFICATION",
  "ACADEMIC QUALIFICATION",
  "QUALIFICATION",
  "WORK EXPERIENCE",
  "PROFESSIONAL EXPERIENCE",
  "TEACHING EXPERIENCE",
  "EXPERIENCE",
  "EMPLOYMENT",
  "PROJECTS",
  "CERTIFICATIONS",
  "ACHIEVEMENTS",
  "PERSONAL DETAILS",
  "DECLARATION"
];

function escapeRegex(value = "") {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function compact(value = "") {
  return cleanText(value)
    .replace(/\n{2,}/g, "\n")
    .trim();
}

function extractSection(text, headings) {
  const names = headings.map(escapeRegex).join("|");
  const stops = SECTION_HEADINGS.map(escapeRegex).join("|");
  const regex = new RegExp(
    `(?:^|\\n)\\s*(?:${names})\\s*[:\\-–—]?\\s*\\n?([\\s\\S]*?)(?=\\n\\s*(?:${stops})\\s*[:\\-–—]?\\s*(?:\\n|$)|$)`,
    "i"
  );
  const match = text.match(regex);
  return match ? compact(match[1]) : "";
}

function extractInlineLabel(text, labels) {
  const names = labels.map(escapeRegex).join("|");
  const regex = new RegExp(`(?:^|\\n)\\s*(?:${names})\\s*[:\\-–—]\\s*(.+)`, "i");
  return compact(text.match(regex)?.[1] || "");
}

function extractName(text, email, phone) {
  const labelled = extractInlineLabel(text, ["name", "full name", "candidate name"]);
  if (labelled && labelled.length < 70) return labelled;

  const skipWords = [
    "CURRICULUM",
    "VITAE",
    "OBJECTIVE",
    "CAREER",
    "SKILLS",
    "EDUCATION",
    "EXPERIENCE",
    "PROFILE",
    "RESUME",
    "PERSONAL",
    "DEVELOPER",
    "ENGINEER",
    "TEACHER",
    "EMAIL",
    "PHONE",
    "MOBILE"
  ];

  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 18);

  for (const line of lines) {
    const upper = line.toUpperCase();
    if (email && line.includes(email)) continue;
    if (phone && line.includes(phone)) continue;
    if (skipWords.some((word) => upper.includes(word))) continue;
    if (!/[a-z]/i.test(line) || /\d/.test(line)) continue;
    if (line.length >= 3 && line.length <= 55) {
      return line.replace(/^(mr|mrs|ms|dr)\.?\s+/i, "").trim();
    }
  }

  return "";
}

function extractSkills(text) {
  const section = extractSection(text, [
    "SKILLS",
    "TECHNICAL SKILLS",
    "KEY SKILLS",
    "COMPUTER SKILLS",
    "IT SKILLS",
    "SKILL SET"
  ]);

  if (section) return section;

  const skillKeywords = [
    "JavaScript",
    "React",
    "Node.js",
    "MongoDB",
    "Express",
    "HTML",
    "CSS",
    "PHP",
    "Java",
    "Python",
    "MySQL",
    "SQL",
    "DBMS",
    "C++",
    "C",
    "ChatGPT",
    "Gemini",
    "Claude",
    "Teaching",
    "Communication",
    "Leadership",
    "MS Office",
    "Excel",
    "Word",
    "PowerPoint"
  ];

  const lower = text.toLowerCase();
  return skillKeywords
    .filter((skill) => lower.includes(skill.toLowerCase()))
    .join(", ");
}

function parseResume(text) {
  const clean = cleanText(text);

  const email =
    clean.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || "";

  const phone =
    clean
      .match(/(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{4,6}/)?.[0]
      ?.trim() || "";

  const name = extractName(clean, email, phone);

  const summary =
    extractSection(clean, [
      "PROFESSIONAL SUMMARY",
      "CAREER OBJECTIVE",
      "OBJECTIVE",
      "SUMMARY",
      "PROFILE"
    ]) || extractInlineLabel(clean, ["OBJECTIVE", "SUMMARY"]);

  const skills = extractSkills(clean);

  const education = extractSection(clean, [
    "EDUCATION",
    "EDUCATIONAL QUALIFICATION",
    "ACADEMIC QUALIFICATION",
    "QUALIFICATION",
    "QUALIFICATIONS"
  ]);

  const experience = extractSection(clean, [
    "WORK EXPERIENCE",
    "PROFESSIONAL EXPERIENCE",
    "TEACHING EXPERIENCE",
    "EXPERIENCE",
    "EMPLOYMENT"
  ]);

  return {
    name,
    fullName: name,
    email,
    phone,
    summary,
    skills,
    education,
    experience
  };
}

const handleResumeUpload = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname || "").replace(".", "").toLowerCase();

    if (!hasValidMagicBytes(filePath, ext)) {
      removeUploadedFile(filePath);
      return res.status(400).json({
        success: false,
        message: "Security check failed: File signature does not match a valid PDF, Word document, or image."
      });
    }

    let extractedText = "";

    if (ext === "pdf") {
      try {
        const data = await pdfParse(fs.readFileSync(filePath));
        extractedText = data.text || "";
      } catch (pdfErr) {
        console.log("PDF text parse failed:", pdfErr.message);
      }
    } else if (ext === "docx" || ext === "doc") {
      const result = await mammoth.extractRawText({ path: filePath });
      extractedText = result.value || "";
    } else if (["png", "jpg", "jpeg"].includes(ext)) {
      const result = await Tesseract.recognize(filePath, "eng");
      extractedText = result.data.text || "";
    } else {
      removeUploadedFile(filePath);
      return res.status(400).json({
        message: "Only PDF, DOC, DOCX, PNG, JPG supported"
      });
    }

    extractedText = cleanText(extractedText);

    if (!extractedText || extractedText.length < 10) {
      removeUploadedFile(filePath);
      return res.status(422).json({
        success: false,
        message: "Resume text could not be extracted. Please upload a text-based PDF, DOCX, JPG or PNG file."
      });
    }

    const parsed = parseResume(extractedText);
    removeUploadedFile(filePath);

    res.json({
      success: true,
      message: "Resume parsed successfully",
      extractedText,
      parsedData: parsed,
      extractedData: parsed,
      parsed
    });
  } catch (err) {
    console.log(err);
    removeUploadedFile(req.file?.path);

    res.status(500).json({
      success: false,
      message: err.message || "Resume parsing failed"
    });
  }
};

router.post("/resume", upload.single("resume"), handleResumeUpload);
router.post("/extract", upload.single("resume"), handleResumeUpload);

module.exports = router;