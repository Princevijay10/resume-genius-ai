import * as pdfjsLib from "pdfjs-dist/build/pdf.mjs";
import mammoth from "mammoth/mammoth.browser";
import Tesseract from "tesseract.js";

const SECTION_HEADINGS = [
  "professional summary",
  "career objective",
  "objective",
  "summary",
  "profile",
  "skills",
  "technical skills",
  "key skills",
  "computer skills",
  "education",
  "educational qualification",
  "academic qualification",
  "qualification",
  "work experience",
  "professional experience",
  "experience",
  "employment",
  "projects",
  "certifications",
  "achievements",
  "personal details",
  "declaration"
];

const STOP_HEADINGS = SECTION_HEADINGS.map(escapeRegex).join("|");

pdfjsLib.GlobalWorkerOptions.workerSrc = "";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeText(text = "") {
  return text
    .replace(/\r/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function compact(value = "") {
  return normalizeText(value)
    .replace(/\n{2,}/g, "\n")
    .trim();
}

function extractSection(text, headings) {
  const names = headings.map(escapeRegex).join("|");
  const pattern = new RegExp(
    `(?:^|\\n)\\s*(?:${names})\\s*[:\\-–—]?\\s*\\n?([\\s\\S]*?)(?=\\n\\s*(?:${STOP_HEADINGS})\\s*[:\\-–—]?\\s*(?:\\n|$)|$)`,
    "i"
  );
  const match = text.match(pattern);
  return match ? compact(match[1]) : "";
}

function extractInlineLabel(text, labels) {
  const names = labels.map(escapeRegex).join("|");
  const pattern = new RegExp(`(?:^|\\n)\\s*(?:${names})\\s*[:\\-–—]\\s*(.+)`, "i");
  return compact(text.match(pattern)?.[1] || "");
}

function extractName(text, email, phone) {
  const labelled = extractInlineLabel(text, ["name", "full name", "candidate name"]);
  if (labelled && labelled.length < 70) return labelled;

  const skipWords = [
    "resume",
    "curriculum",
    "vitae",
    "developer",
    "engineer",
    "teacher",
    "objective",
    "summary",
    "profile",
    "skills",
    "education",
    "experience",
    "qualification",
    "email",
    "phone",
    "mobile"
  ];

  const lines = normalizeText(text)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 18);

  for (const line of lines) {
    const lower = line.toLowerCase();
    if (email && line.includes(email)) continue;
    if (phone && line.includes(phone)) continue;
    if (skipWords.some((word) => lower.includes(word))) continue;
    if (!/[a-z]/i.test(line) || /\d/.test(line)) continue;
    if (line.length >= 3 && line.length <= 55) {
      return line.replace(/^(mr|mrs|ms|dr)\.?\s+/i, "").trim();
    }
  }

  return "";
}

function extractSkills(text) {
  const section = extractSection(text, [
    "skills",
    "technical skills",
    "key skills",
    "computer skills",
    "it skills",
    "skill set"
  ]);

  if (section) return section;

  const knownSkills = [
    "JavaScript",
    "React",
    "Node.js",
    "Express",
    "MongoDB",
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
    "MS Office",
    "Excel",
    "Word",
    "PowerPoint",
    "Communication",
    "Leadership",
    "Teaching",
    "Problem Solving",
    "Teamwork"
  ];

  const lower = text.toLowerCase();
  return knownSkills
    .filter((skill) => lower.includes(skill.toLowerCase()))
    .join(", ");
}

function getLines(text) {
  return normalizeText(text)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function findLineIndex(lines, patterns) {
  return lines.findIndex((line) => patterns.some((pattern) => pattern.test(line)));
}

function collectLines(lines, start, stopPatterns, maxLines = 34) {
  if (start < 0) return "";
  const collected = [];

  for (let index = start; index < lines.length && collected.length < maxLines; index += 1) {
    const line = lines[index];
    if (index > start && stopPatterns.some((pattern) => pattern.test(line))) break;
    collected.push(line);
  }

  return compact(collected.join("\n"));
}

function looksLikeEducation(text = "") {
  return /(degree|university|college|school|education|qualification|b\.?ed|m\.?ed|b\.?a|m\.?a|b\.?sc|m\.?sc|percentage|passing year|secondary|senior secondary)/i.test(text);
}

function looksLikeExperience(text = "") {
  return /(experience|employment|worked|work experience|teaching|teacher|developer|company|internship|project|responsibilit|present|year)/i.test(text);
}

function isMostlyCertification(text = "") {
  return /(certified|certificate|webinar|seminar|workshop|participat|conference)/i.test(text) && !looksLikeEducation(text);
}

function extractEducationFallback(text) {
  const lines = getLines(text);
  const start = findLineIndex(lines, [
    /^education\b/i,
    /^educational/i,
    /^academic/i,
    /^qualification/i,
    /degree\s+passing\s+year/i,
    /\buniversity\b.*\bcollege\b/i
  ]);

  return collectLines(lines, start, [
    /^experience\b/i,
    /^work experience\b/i,
    /^professional experience\b/i,
    /^employment\b/i,
    /^skills\b/i,
    /^certifications?\b/i,
    /^achievements?\b/i,
    /^personal\b/i
  ]);
}

function extractExperienceFallback(text) {
  const lines = getLines(text);
  const start = findLineIndex(lines, [
    /^experience\b/i,
    /^work experience\b/i,
    /^professional experience\b/i,
    /^employment\b/i,
    /years?\s+(teaching|work|experience)/i,
    /\bfrom\s+\d{4}\s+to\b/i
  ]);

  return collectLines(lines, start, [
    /^education\b/i,
    /^qualification\b/i,
    /^technical\b/i,
    /^certifications?\b/i,
    /^achievements?\b/i,
    /^personal\b/i,
    /^declaration\b/i
  ]);
}

export function parseResumeText(rawText = "") {
  const text = normalizeText(rawText);
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || "";
  const phone =
    text.match(/(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{4,6}/)?.[0]?.trim() || "";

  const summary =
    extractSection(text, ["professional summary", "career objective", "objective", "summary", "profile"]) ||
    extractInlineLabel(text, ["objective", "summary"]);

  let education = extractSection(text, [
    "education",
    "educational qualification",
    "academic qualification",
    "qualification",
    "qualifications"
  ]);

  let experience = extractSection(text, [
    "work experience",
    "professional experience",
    "experience",
    "employment",
    "teaching experience",
    "professional qualification"
  ]);

  const educationFallback = extractEducationFallback(text);
  const experienceFallback = extractExperienceFallback(text);

  if (!education || isMostlyCertification(education) || (!looksLikeEducation(education) && looksLikeEducation(educationFallback))) {
    education = educationFallback || education;
  }

  if (!experience || isMostlyCertification(experience) || (!looksLikeExperience(experience) && looksLikeExperience(experienceFallback))) {
    experience = experienceFallback || experience;
  }

  if (education && experience && education === experience) {
    if (looksLikeEducation(educationFallback)) education = educationFallback;
    if (looksLikeExperience(experienceFallback)) experience = experienceFallback;
  }

  return {
    name: extractName(text, email, phone),
    email,
    phone,
    summary,
    skills: extractSkills(text),
    education,
    experience
  };
}

async function extractPdfText(file, onStatus) {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer, disableWorker: true }).promise;
  const pageTexts = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    onStatus?.(`Reading PDF page ${pageNumber}/${pdf.numPages}...`);
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pageTexts.push(content.items.map((item) => item.str).join(" "));
  }

  let text = normalizeText(pageTexts.join("\n"));
  if (text.length >= 30) return text;

  const ocrPages = Math.min(pdf.numPages, 3);
  const ocrTexts = [];

  for (let pageNumber = 1; pageNumber <= ocrPages; pageNumber += 1) {
    onStatus?.(`OCR scanning PDF page ${pageNumber}/${ocrPages}...`);
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: context, viewport }).promise;
    const result = await Tesseract.recognize(canvas, "eng");
    ocrTexts.push(result.data.text || "");
  }

  text = normalizeText(ocrTexts.join("\n"));
  return text;
}

async function extractDocxText(file, onStatus) {
  onStatus?.("Reading Word document...");
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return normalizeText(result.value || "");
}

async function extractImageText(file, onStatus) {
  onStatus?.("OCR scanning image...");
  const result = await Tesseract.recognize(file, "eng");
  return normalizeText(result.data.text || "");
}

export async function extractResumeFromFile(file, { onStatus } = {}) {
  const extension = file.name.split(".").pop()?.toLowerCase() || "";
  let extractedText = "";

  if (extension === "pdf") {
    extractedText = await extractPdfText(file, onStatus);
  } else if (extension === "docx") {
    extractedText = await extractDocxText(file, onStatus);
  } else if (["png", "jpg", "jpeg", "webp"].includes(extension) || file.type.startsWith("image/")) {
    extractedText = await extractImageText(file, onStatus);
  } else {
    throw new Error("Only PDF, DOCX, PNG, JPG and JPEG files are supported for auto extraction.");
  }

  if (!extractedText || extractedText.length < 10) {
    throw new Error("No readable resume text found in this file.");
  }

  return {
    extractedText,
    parsedData: parseResumeText(extractedText)
  };
}
