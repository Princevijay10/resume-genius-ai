const COMMON_KEYWORDS = [
  "javascript", "react", "node", "python", "sql", "java",
  "mongodb", "express", "api", "git", "agile", "html", "css",
  "typescript", "docker", "aws", "rest", "redux", "spring"
];

function parseSkillList(skillsText = "") {
  return skillsText
    .toLowerCase()
    .split(/[,;\n|]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function calculateATSScore(resume = {}) {
  const skillsText = resume.skills || "";
  const educationText = resume.education || "";
  const experienceText = resume.experience || "";
  const skills = parseSkillList(skillsText);
  const feedback = [];
  let score = 0;

  const keywordMatches = COMMON_KEYWORDS.filter((kw) =>
    skillsText.toLowerCase().includes(kw) ||
    experienceText.toLowerCase().includes(kw)
  );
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

  if (experienceText.trim().length > 30) score += 10;
  else feedback.push("Describe projects or work experience with bullet points");

  if (resume.name?.trim()) score += 5;
  else feedback.push("Add your full name at the top");

  if (resume.email?.trim()) score += 5;
  else feedback.push("Include a professional email address");

  const summaryLen = (resume.summary || "").length;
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
      experience: experienceText.trim().length > 30 ? 10 : 0,
      contact: (resume.name ? 5 : 0) + (resume.email ? 5 : 0),
      summary: summaryLen > 50 ? 10 : 0
    },
    matchedKeywords: keywordMatches
  };
}

module.exports = { calculateATSScore, parseSkillList, COMMON_KEYWORDS };
