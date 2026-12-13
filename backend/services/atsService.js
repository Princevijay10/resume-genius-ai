const COMMON_KEYWORDS = [
  "javascript", "react", "node", "python", "sql", "java",
  "mongodb", "express", "api", "git", "agile", "html", "css",
  "typescript", "docker", "aws", "rest", "redux", "php", "mysql"
];

function normalizeToText(val) {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (Array.isArray(val)) {
    return val
      .map((item) => (typeof item === "string" ? item : Object.values(item || {}).join(" ")))
      .join(" ");
  }
  if (typeof val === "object") {
    return Object.values(val).flat().join(" ");
  }
  return String(val);
}

function parseSkillList(skillsInput = "") {
  if (Array.isArray(skillsInput)) {
    return skillsInput.map((s) => String(s).trim().toLowerCase()).filter(Boolean);
  }
  return String(skillsInput)
    .toLowerCase()
    .split(/[,;\n|]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function calculateATSScore(resume = {}) {
  const skillsText = normalizeToText(resume.skills);
  const educationText = normalizeToText(resume.education);
  const experienceText = normalizeToText(resume.experience);
  const projectsText = normalizeToText(resume.projects);
  const fullName = (resume.fullName || resume.name || "").trim();
  const skills = parseSkillList(resume.skills);
  const feedback = [];
  let score = 0;

  const combinedCorpus = `${skillsText} ${experienceText} ${projectsText}`.toLowerCase();
  const keywordMatches = COMMON_KEYWORDS.filter((kw) => combinedCorpus.includes(kw));
  const keywordScore = Math.min(35, keywordMatches.length * 5);
  score += keywordScore;
  if (keywordMatches.length < 3) {
    feedback.push("Add more technical keywords (React, Node, SQL, Git, etc.)");
  }

  if (skills.length >= 8) score += 20;
  else if (skills.length >= 4) {
    score += 12;
    feedback.push("List at least 8 relevant skills for stronger ATS matching");
  } else {
    score += 5;
    feedback.push("Your skills section is too thin — add more technologies");
  }

  if (educationText.trim().length > 15) score += 15;
  else feedback.push("Add degree, institution, and year in Education");

  if (experienceText.trim().length > 30 || projectsText.trim().length > 30) score += 10;
  else feedback.push("Describe projects or work experience with bullet points");

  if (fullName) score += 5;
  else feedback.push("Add your full name at the top");

  if (resume.email?.trim()) score += 5;
  else feedback.push("Include a professional email address");

  const summaryLen = (resume.summary || "").trim().length;
  if (summaryLen > 50) score += 10;
  else feedback.push("Add a 2–3 line professional summary");

  const finalScore = Math.min(100, score);

  if (finalScore >= 80) {
    feedback.unshift("Excellent ATS-friendly resume — minor tweaks only");
  } else if (finalScore >= 60) {
    feedback.unshift("Good foundation — improve keywords and structure");
  } else {
    feedback.unshift("Resume needs major improvement for ATS systems");
  }

  return {
    atsScore: finalScore,
    suggestions: [...new Set(feedback)],
    breakdown: {
      keywords: keywordScore,
      skills: skills.length >= 8 ? 20 : skills.length >= 4 ? 12 : 5,
      education: educationText.trim().length > 15 ? 15 : 0,
      experience: experienceText.trim().length > 30 || projectsText.trim().length > 30 ? 10 : 0,
      contact: (fullName ? 5 : 0) + (resume.email ? 5 : 0),
      summary: summaryLen > 50 ? 10 : 0
    },
    matchedKeywords: keywordMatches
  };
}

module.exports = { calculateATSScore, parseSkillList, COMMON_KEYWORDS };