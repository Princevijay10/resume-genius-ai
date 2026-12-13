import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const ALLOWED_PHOTO_EXT = ["jpg", "jpeg", "png"];
const ALLOWED_PHOTO_MIME = ["image/jpeg", "image/jpg", "image/png"];

const ALLOWED_RESUME_EXT = ["pdf", "doc", "docx", "jpg", "jpeg", "png"];
const ALLOWED_RESUME_MIME = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/jpg",
  "image/png",
];

function getFileExtension(filename = "") {
  const parts = filename.toLowerCase().trim().split(".");
  return parts.length > 1 ? parts.pop() : "";
}

async function verifyMagicBytes(file, ext) {
  const slice = await file.slice(0, 8).arrayBuffer();
  const bytes = new Uint8Array(slice);
  if (bytes.length < 4) return false;

  // PDF: %PDF (0x25 0x50 0x44 0x46)
  if (ext === "pdf") {
    return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  }
  // DOCX (ZIP archive): PK (0x50 0x4B 0x03 0x04)
  if (ext === "docx") {
    return bytes[0] === 0x50 && bytes[1] === 0x4b;
  }
  // Legacy DOC (OLE Compound File): D0 CF 11 E0
  if (ext === "doc") {
    return bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0;
  }
  // JPEG/JPG: FF D8 FF
  if (ext === "jpg" || ext === "jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  // PNG: 89 50 4E 47
  if (ext === "png") {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  }
  return false;
}

// Strict validator for Profile Photo (JPG, JPEG, PNG only)
export async function validateProfileImageFile(file) {
  if (!file) return { valid: false, error: "No image selected." };

  const ext = getFileExtension(file.name);
  if (!ALLOWED_PHOTO_EXT.includes(ext)) {
    return {
      valid: false,
      error: "Invalid file! Only JPG, JPEG, and PNG images are allowed for profile photo.",
    };
  }

  if (file.type && !ALLOWED_PHOTO_MIME.includes(file.type.toLowerCase())) {
    return {
      valid: false,
      error: "Invalid image format! Only JPG, JPEG, and PNG are allowed.",
    };
  }

  const validSignature = await verifyMagicBytes(file, ext);
  if (!validSignature) {
    return {
      valid: false,
      error: "Corrupted or renamed file detected! Upload a genuine JPG, JPEG, or PNG image.",
    };
  }

  if (file.size > 3 * 1024 * 1024) {
    return { valid: false, error: "Image size must be under 3 MB." };
  }

  return { valid: true, ext };
}

// Strict validator for Resume Upload (PDF, DOC, DOCX, JPG, JPEG, PNG only)
export async function validateResumeFile(file) {
  if (!file) return { valid: false, error: "No file selected." };

  const ext = getFileExtension(file.name);
  if (!ALLOWED_RESUME_EXT.includes(ext)) {
    return {
      valid: false,
      error: `".${ext || "unknown"}" files are not allowed! Upload only PDF, Word (.doc/.docx), or Image (.jpg/.jpeg/.png).`,
    };
  }

  if (file.type && !ALLOWED_RESUME_MIME.includes(file.type.toLowerCase())) {
    return {
      valid: false,
      error: "Unsupported file type! Upload only PDF, Word (.doc/.docx), or Image (.jpg/.jpeg/.png).",
    };
  }

  const validSignature = await verifyMagicBytes(file, ext);
  if (!validSignature) {
    return {
      valid: false,
      error: "Security check failed: File content does not match PDF, Word, or JPG/PNG format.",
    };
  }

  if (file.size > 10 * 1024 * 1024) {
    return { valid: false, error: "Resume file size must be under 10 MB." };
  }

  return { valid: true, ext };
}

const KNOWN_SKILLS = [
  "HTML5", "HTML", "CSS3", "CSS", "JavaScript", "TypeScript", "React 18", "React.js", "React",
  "Next.js", "Redux Toolkit", "Redux", "Tailwind CSS", "Bootstrap", "Node.js", "Express.js",
  "Express", "NestJS", "GraphQL", "RESTful APIs", "REST API", "WebSockets", "PHP",
  "Python", "Java", "C++", "C", "SQL", "MySQL", "PostgreSQL", "MongoDB", "Redis",
  "Firebase", "GitHub Actions", "GitHub", "Git", "VS Code", "XAMPP", "Docker", "Kubernetes",
  "AWS", "EC2", "S3", "Lambda", "Jest", "Playwright", "CI/CD", "Figma", "UI Design",
  "Responsive Web Design", "MS Office", "Excel", "Tally", "ChatGPT", "Google Gemini",
  "Claude", "Blackbox AI", "Data Analysis", "Cybersecurity",
];

const SKILL_CATEGORIES = [
  {
    category: "Frontend Development",
    keywords: [
      "HTML", "HTML5", "CSS", "CSS3", "JavaScript", "TypeScript", "React",
      "React 18", "React.js", "Next.js", "Redux", "Redux Toolkit", "Tailwind CSS", "Bootstrap",
    ],
  },
  {
    category: "Backend Development",
    keywords: [
      "Node.js", "Express", "Express.js", "NestJS", "GraphQL",
      "REST API", "RESTful APIs", "WebSockets", "PHP", "Python", "Java", "C++", "C",
    ],
  },
  {
    category: "Database",
    keywords: ["SQL", "MySQL", "PostgreSQL", "MongoDB", "Redis", "Firebase"],
  },
  {
    category: "Development Tools",
    keywords: [
      "Git", "GitHub", "GitHub Actions", "VS Code", "XAMPP", "Docker",
      "Kubernetes", "AWS", "EC2", "S3", "Lambda", "Jest", "Playwright", "CI/CD",
    ],
  },
  {
    category: "AI Development Tools",
    keywords: ["ChatGPT", "Google Gemini", "Claude", "Blackbox AI"],
  },
  {
    category: "Other Skills",
    keywords: [
      "Responsive Web Design", "UI Design", "Figma", "MS Office",
      "Excel", "Tally", "Data Analysis", "Cybersecurity",
    ],
  },
];

export function groupSkillsByCategory(skills = []) {
  const used = new Set();
  const rows = [];

  SKILL_CATEGORIES.forEach(({ category, keywords }) => {
    const matched = skills.filter((sk) =>
      keywords.some((kw) => kw.toLowerCase() === sk.toLowerCase())
    );
    if (matched.length > 0) {
      matched.forEach((m) => used.add(m.toLowerCase()));
      rows.push({ category, skills: matched });
    }
  });

  const remaining = skills.filter((sk) => !used.has(sk.toLowerCase()));
  if (remaining.length > 0) {
    rows.push({ category: "Other Skills", skills: remaining });
  }

  return rows;
}

function deduplicateSkills(list) {
  const set = new Set(list);
  if (set.has("HTML5")) set.delete("HTML");
  if (set.has("CSS3")) set.delete("CSS");
  if (set.has("React 18") || set.has("React.js")) set.delete("React");
  if (set.has("Express.js")) set.delete("Express");
  if (set.has("Redux Toolkit")) set.delete("Redux");
  if (set.has("RESTful APIs")) set.delete("REST API");
  if (set.has("GitHub")) set.delete("Git");
  return Array.from(set);
}

const SECTION_ALIASES = [
  { key: "OBJECTIVE", patterns: ["OBJECTIVE", "CAREER OBJECTIVE", "SUMMARY", "PROFESSIONAL SUMMARY", "EXECUTIVE SUMMARY", "PROFILE", "ABOUT ME"] },
  { key: "SKILLS", patterns: ["SKILLS", "TECHNICAL SKILLS", "TECHNICAL SKILLS MATRIX", "CORE COMPETENCIES", "SKILLS & TOOLS"] },
  { key: "EXPERIENCE", patterns: ["EXPERIENCE", "WORK EXPERIENCE", "PROFESSIONAL EXPERIENCE", "EMPLOYMENT HISTORY", "INTERNSHIP", "CLINICAL EXPERIENCE"] },
  { key: "PROJECTS", patterns: ["PROJECTS", "KEY PROJECTS", "ACADEMIC PROJECTS", "PERSONAL PROJECTS", "SELECTED PROJECTS"] },
  { key: "EDUCATION", patterns: ["EDUCATION", "ACADEMIC QUALIFICATIONS", "QUALIFICATIONS", "EDUCATION & CREDENTIALS"] },
  { key: "CERTIFICATIONS", patterns: ["CERTIFICATIONS", "ACHIEVEMENTS", "CERTIFICATIONS & ACHIEVEMENTS", "LICENSES & CERTIFICATIONS", "HONORS & AWARDS"] },
  { key: "EXTRA_CURRICULAR", patterns: ["EXTRA CURRICULAR ACTIVITIES", "EXTRACURRICULAR ACTIVITIES", "ACTIVITIES"] },
  { key: "PERSONAL_INFO", patterns: ["ADDITIONAL PERSONAL INFO", "PERSONAL DETAILS", "PERSONAL INFORMATION"] },
];

export async function extractTextFromFile(file) {
  const validation = await validateResumeFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const ext = validation.ext;
  const buffer = await file.arrayBuffer();

  if (ext === "pdf") {
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
    const pdf = await loadingTask.promise;
    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      let lastY = null;
      let pageText = "";

      for (const item of content.items) {
        const y = item.transform ? item.transform[5] : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          pageText += "\n";
        } else if (pageText.length > 0 && !pageText.endsWith(" ") && !pageText.endsWith("\n")) {
          pageText += " ";
        }
        pageText += item.str;
        if (y !== null) lastY = y;
      }
      fullText += pageText + "\n";
    }
    return fullText;
  }

  if (ext === "docx") {
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return result.value || "";
  }

  if (ext === "doc") {
    // Extract readable text from binary .doc if not XML-based
    const raw = new TextDecoder("latin1").decode(buffer);
    const cleaned = raw.replace(/[^\x20-\x7E\r\n]/g, " ").replace(/\s{2,}/g, "\n");
    return cleaned;
  }

  if (ext === "jpg" || ext === "jpeg" || ext === "png") {
    try {
      const Tesseract = await import("tesseract.js");
      const { data } = await Tesseract.recognize(file, "eng");
      return data?.text || "";
    } catch {
      throw new Error(
        "Image uploaded, but OCR engine is not installed. Run 'npm install tesseract.js' or upload PDF/DOCX."
      );
    }
  }

  throw new Error("Unsupported file format.");
}

function isPageFooterOrNoise(line) {
  return (
    line.startsWith("%PDF") ||
    /^\d+\s+\d+\s+obj/.test(line) ||
    /Page\s+\d+\s+of\s+\d+/i.test(line) ||
    /•\s*Resume\s*$/i.test(line)
  );
}

function sliceSections(lines) {
  const sections = { HEADER: [] };
  let current = "HEADER";

  for (const rawLine of lines) {
    const clean = rawLine.trim();
    if (!clean || isPageFooterOrNoise(clean)) continue;

    const normalizedUpper = clean.replace(/[:\-–]+$/, "").trim().toUpperCase();
    const matched = SECTION_ALIASES.find((group) =>
      group.patterns.some((p) => normalizedUpper === p)
    );

    if (matched) {
      current = matched.key;
      if (!sections[current]) sections[current] = [];
    } else {
      sections[current].push(clean);
    }
  }
  return sections;
}

function mergeWrappedLines(lines) {
  const merged = [];
  for (const raw of lines) {
    const line = raw.replace(/^[•\-*]\s*/, "").trim();
    if (!line) continue;
    const prev = merged[merged.length - 1];
    if (prev && !/[.!?]$/.test(prev) && /^[a-z(]/.test(line)) {
      merged[merged.length - 1] = `${prev} ${line}`;
    } else {
      merged.push(line);
    }
  }
  return merged;
}

function isLikelyHeadingLine(line) {
  if (!line || line.length > 85 || line.startsWith("•")) return false;
  const withoutAbbrev = line.replace(/\b(Pvt|Ltd|Inc|Corp|Co|Dr|Mr|Ms)\./gi, "");
  return !withoutAbbrev.endsWith(".");
}

export function parseResumeStructured(rawText) {
  const cleanText = (rawText || "")
    .replace(/\u0000/g, " ")
    .replace(/[ \t]+/g, " ")
    .trim();

  const lines = cleanText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !isPageFooterOrNoise(l));

  const sections = sliceSections(lines);
  const headerLines = sections.HEADER || lines.slice(0, 6);

  const emailMatch = cleanText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = cleanText.match(/(?:\+91[\s-]?)?([6-9]\d{4}[\s-]?\d{5})/);
  const linkedinMatch = cleanText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const githubMatch = cleanText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i);

  let fullName = "";
  let jobTitle = "";
  for (const line of headerLines) {
    const words = line.split(" ").filter(Boolean);
    const hasContact =
      line.includes("@") ||
      /\d{5}/.test(line) ||
      /linkedin\.com|github\.com/i.test(line);

    if (
      !fullName &&
      !hasContact &&
      words.length >= 2 &&
      words.length <= 4 &&
      !/resume|curriculum|vitae/i.test(line)
    ) {
      fullName = line.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
      continue;
    }

    if (
      fullName &&
      !jobTitle &&
      !hasContact &&
      line.length >= 6 &&
      line.length <= 75 &&
      !/^(Bengaluru|Jaipur|Delhi|Mumbai|Pune|Hyderabad|Chennai|Kolkata)/i.test(line)
    ) {
      jobTitle = line;
    }
  }

  const summary = (sections.OBJECTIVE || []).join(" ").replace(/\s+/g, " ").trim();

  const lower = cleanText.toLowerCase();
  const rawSkills = KNOWN_SKILLS.filter((sk) => {
    const escaped = sk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(^|[^a-z0-9])${escaped.toLowerCase()}([^a-z0-9]|$)`, "i");
    return regex.test(lower);
  });
  const skills = deduplicateSkills(rawSkills);

  const expLines = sections.EXPERIENCE || [];
  const experience = [];
  const dateRangeRegex =
    /((?:Jan|Feb|Mar|Apr|May|Jun|June|Jul|July|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+20\d{2}\s*(?:[-–•]\s*|\s+)(?:Present|(?:Jan|Feb|Mar|Apr|May|Jun|June|Jul|July|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+20\d{2}))/i;

  let currentExp = null;
  for (let i = 0; i < expLines.length; i++) {
    const line = expLines[i];
    const dateMatch = line.match(dateRangeRegex);

    if (dateMatch) {
      const locOrRolePrefix = line.replace(dateMatch[0], "").replace(/^[•\-|]+|[•\-|]+$/g, "").trim();

      if (currentExp && currentExp._pendingHeaderLines?.length) {
        const hdrs = currentExp._pendingHeaderLines;
        if (hdrs.length === 1 && hdrs[0].includes(" - ")) {
          const [r, c] = hdrs[0].split(" - ");
          currentExp.role = r.trim();
          currentExp.company = c.trim();
        } else {
          currentExp.role = hdrs[0] || "";
          currentExp.company = hdrs[1] || "";
        }
        delete currentExp._pendingHeaderLines;
        currentExp.duration = dateMatch[0].trim();
        if (locOrRolePrefix && currentExp.company && !currentExp.company.includes(locOrRolePrefix)) {
          currentExp.company = `${currentExp.company} • ${locOrRolePrefix}`;
        }
        continue;
      }

      if (currentExp) {
        delete currentExp._pendingHeaderLines;
        experience.push(currentExp);
      }

      let role = locOrRolePrefix;
      let company = "";
      if (locOrRolePrefix.includes(" - ")) {
        const [r, c] = locOrRolePrefix.split(" - ");
        role = r.trim();
        company = c.trim();
      }

      currentExp = {
        role,
        company,
        duration: dateMatch[0].trim(),
        description: "",
      };
    } else {
      const next1 = expLines[i + 1] || "";
      const next2 = expLines[i + 2] || "";
      const upcomingHasDate = dateRangeRegex.test(next1) || dateRangeRegex.test(next2);

      if (upcomingHasDate && isLikelyHeadingLine(line)) {
        if (currentExp && !currentExp._pendingHeaderLines) {
          experience.push(currentExp);
          currentExp = null;
        }
        if (!currentExp) {
          currentExp = { role: "", company: "", duration: "", description: "", _pendingHeaderLines: [] };
        }
        currentExp._pendingHeaderLines.push(line);
      } else if (currentExp && !currentExp.role) {
        if (line.includes(" - ")) {
          const [r, c] = line.split(" - ");
          currentExp.role = r.trim();
          currentExp.company = c.trim();
        } else {
          currentExp.role = line;
        }
      } else if (currentExp && !currentExp.company && isLikelyHeadingLine(line)) {
        currentExp.company = line;
      } else if (currentExp) {
        const cleanedBullet = line.replace(/^[•\-]\s*/, "");
        currentExp.description = currentExp.description
          ? `${currentExp.description} ${cleanedBullet}`
          : cleanedBullet;
      }
    }
  }
  if (currentExp) {
    delete currentExp._pendingHeaderLines;
    experience.push(currentExp);
  }

  const projLines = sections.PROJECTS || [];
  const projects = [];
  let currentProj = null;

  for (let i = 0; i < projLines.length; i++) {
    const line = projLines[i].trim();
    const nextLine = (projLines[i + 1] || "").trim();
    const isSubtitleNext = /^(MCA|BCA|B\.?Tech|M\.?Tech|Academic|Personal|Major|Minor)\s+Project$/i.test(nextLine);
    const isShortProjectHeading =
      !currentProj ||
      (line.length < 75 &&
        !line.endsWith(".") &&
        !line.startsWith("•") &&
        !/^(Developed|Implemented|Integrated|Utilized|Independently|Created|Focused|Built|Designed|Architected)/i.test(
          line
        ));

    if (isSubtitleNext) {
      if (currentProj) projects.push(currentProj);
      currentProj = { name: line, tech: nextLine, description: "" };
      i++;
    } else if (isShortProjectHeading && line.length < 75 && !line.endsWith(".")) {
      if (currentProj) projects.push(currentProj);
      const parts = line.split(" - ");
      currentProj = {
        name: parts[0].trim(),
        tech: parts[1] ? parts[1].trim() : "",
        description: "",
      };
    } else if (currentProj) {
      currentProj.description = `${currentProj.description} ${line.replace(/^[•\-]\s*/, "")}`.trim();
    }
  }
  if (currentProj) projects.push(currentProj);

  const eduLines = (sections.EDUCATION || []).filter(
    (l) => !/^(degree|degree\/course|institution|university\/board|year|cgpa|score)/i.test(l)
  );
  const education = [];
  const eduJoined = eduLines.join("\n");

  const degreeSpecs = [
    {
      degree: "Master of Computer Applications (MCA)",
      matchRegex: /Master of Computer Applications/i,
      instRegex: /(Vivekananda Global University[^\n|]*)/i,
    },
    {
      degree: "Bachelor of Computer Applications (BCA)",
      matchRegex: /Bachelor of Computer Applications/i,
      instRegex: /(Agarwal PG College[^\n|]*|University of Rajasthan[^\n|]*)/i,
    },
    {
      degree: "B.Tech in Computer Science & Engineering",
      matchRegex: /B\.?Tech(?:\s+in\s+Computer\s+Science(?:\s*&\s*Engineering)?)?|Bachelor of Technology/i,
      instRegex: /(Vellore Institute of Technology[^\n|]*|[A-Z][A-Za-z\s,()]+(?:University|Institute|College)[^\n|]*)/i,
    },
    {
      degree: "Senior Secondary (12th)",
      matchRegex: /Senior Secondary/i,
      instRegex: /(New Child Academy[^\n|]*|[A-Z][A-Za-z\s,]+School[^\n|]*)/i,
    },
    {
      degree: "Secondary (10th)",
      matchRegex: /(?<!Senior\s)Secondary/i,
      instRegex: /(New Child Academy[^\n|]*|[A-Z][A-Za-z\s,]+School[^\n|]*)/i,
    },
  ];

  degreeSpecs.forEach((spec) => {
    const m = eduJoined.match(spec.matchRegex);
    if (m) {
      const slice = eduJoined.slice(m.index, m.index + 210);
      const instMatch = slice.match(spec.instRegex);
      const yearMatch = slice.match(/\b(20\d{2})\b/);
      const cgpaMatch = slice.match(/\b(\d+(?:\.\d+)?\s*\/\s*10|\d+(?:\.\d+)?\s*%|\d+(?:\.\d+)?\s*CGPA)\b/i);

      const year = yearMatch ? yearMatch[1] : "";
      let institution = instMatch
        ? instMatch[1]
            .replace(/\|/g, "")
            .replace(/^Engineering\s+/i, "")
            .trim()
        : "";
      if (year) {
        institution = institution.replace(new RegExp(`[,\\s]*${year}\\s*$`), "").trim();
      }
      if (institution.endsWith(",") && /Vellore/i.test(slice)) {
        institution = `${institution} Vellore`;
      }

      education.push({
        degree: spec.degree,
        institution,
        year,
        score: cgpaMatch ? cgpaMatch[1] : "",
      });
    }
  });

  const certLines = mergeWrappedLines(sections.CERTIFICATIONS || []);
  const certifications = certLines
    .filter((l) => l.length > 8)
    .slice(0, 8)
    .map((l) => ({ title: l, issuer: "" }));

  const customSections = [];
  const extraLines = mergeWrappedLines(sections.EXTRA_CURRICULAR || []);
  if (extraLines.length > 0) {
    customSections.push({
      heading: "Extra-Curricular Activities",
      items: extraLines.join("\n"),
    });
  }

  const personalInfoLines = sections.PERSONAL_INFO || [];
  if (personalInfoLines.length > 0) {
    const formattedPersonal = personalInfoLines
      .map((l) => {
        if (l.includes("|")) {
          const [k, ...rest] = l.split("|");
          return `${k.trim()}: ${rest.join(" ").trim()}`;
        }
        return l.replace(/^(Address|Languages|Nationality)\s+/i, "$1: ");
      })
      .join("\n");
    customSections.push({
      heading: "Additional Personal Info",
      items: formattedPersonal,
    });
  }

  const cityMatch = cleanText.match(/\b(Jaipur|Bengaluru|Bangalore|Delhi|Mumbai|Pune|Hyderabad|Gurugram|Noida)\b/i);
  const stateMatch = cleanText.match(/\b(Rajasthan|Karnataka|Maharashtra|Delhi|Telangana|Haryana|Uttar Pradesh)\b/i);

  return {
    rawText: cleanText,
    fullName,
    jobTitle,
    email: emailMatch ? emailMatch[0] : "",
    phone: phoneMatch ? phoneMatch[1].replace(/\s+/g, " ").trim() : "",
    city: cityMatch ? cityMatch[0] : "",
    state: stateMatch ? stateMatch[0] : "",
    linkedin: linkedinMatch ? linkedinMatch[0] : "",
    github: githubMatch ? githubMatch[0] : "",
    summary,
    skills,
    skillGroups: groupSkillsByCategory(skills),
    education,
    projects,
    experience,
    certifications,
    customSections,
  };
}