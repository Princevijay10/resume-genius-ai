export const COMMON_KEYWORDS = [
  "javascript",
  "react",
  "node",
  "python",
  "sql",
  "java",
  "mongodb",
  "express",
  "api",
  "git",
  "agile",
  "html",
  "css",
  "typescript",
  "docker",
  "aws",
  "rest",
  "redux",
  "spring"
];

export function parseSkillList(skillsText = "") {
  return skillsText
    .toLowerCase()
    .split(/[,;\n|]+/)
    .map((skill) => skill.trim())
    .filter(Boolean);
}

export function calculateATSScore(resume = {}) {
  const skillsText = resume.skills || "";
  const educationText = resume.education || "";
  const experienceText = resume.experience || "";
  const skills = parseSkillList(skillsText);
  const feedback = [];
  let score = 0;

  const keywordMatches = COMMON_KEYWORDS.filter((keyword) =>
    skillsText.toLowerCase().includes(keyword) ||
    experienceText.toLowerCase().includes(keyword)
  );
  const keywordScore = Math.min(35, keywordMatches.length * 5);
  score += keywordScore;
  if (keywordMatches.length < 3) {
    feedback.push("Add more technical keywords (React, Node, SQL, Git, etc.)");
  }

  const skillsScore = skills.length >= 8 ? 20 : skills.length >= 4 ? 12 : 5;
  score += skillsScore;
  if (skills.length >= 4 && skills.length < 8) {
    feedback.push("List at least 8 relevant skills for stronger ATS matching");
  } else if (skills.length < 4) {
    feedback.push("Your skills section is too thin - add more technologies");
  }

  const educationScore = educationText.trim().length > 15 ? 15 : 0;
  score += educationScore;
  if (!educationScore) feedback.push("Add degree, institution, and year in Education");

  const experienceScore = experienceText.trim().length > 30 ? 10 : 0;
  score += experienceScore;
  if (!experienceScore) feedback.push("Describe projects or work experience with bullet points");

  const contactScore = (resume.name?.trim() ? 5 : 0) + (resume.email?.trim() ? 5 : 0);
  score += contactScore;
  if (!resume.name?.trim()) feedback.push("Add your full name at the top");
  if (!resume.email?.trim()) feedback.push("Include a professional email address");

  const summaryScore = (resume.summary || "").length > 50 ? 10 : 0;
  score += summaryScore;
  if (!summaryScore) feedback.push("Add a 2-3 line professional summary");

  const atsScore = Math.min(100, score);
  if (atsScore >= 80) {
    feedback.unshift("Excellent ATS-friendly resume - minor tweaks only");
  } else if (atsScore >= 60) {
    feedback.unshift("Good foundation - improve keywords and structure");
  } else {
    feedback.unshift("Resume needs major improvement for ATS systems");
  }

  return {
    atsScore,
    suggestions: [...new Set(feedback)],
    breakdown: {
      keywords: keywordScore,
      skills: skillsScore,
      education: educationScore,
      experience: experienceScore,
      contact: contactScore,
      summary: summaryScore
    },
    matchedKeywords: keywordMatches
  };
}
