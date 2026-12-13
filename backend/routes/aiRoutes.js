const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const aiService = require("../services/aiService");
const logUsage = require("../utils/logUsage");

function isMeaningfulText(str = "") {
  const clean = String(str).trim();
  if (clean.length < 2 || clean.length > 100) return false;
  if (!/[a-zA-Z]{2,}/.test(clean)) return false;
  // Reject keyboard mashes with 5+ consecutive consonants or no vowels in long words
  const words = clean.split(/\s+/);
  const validWords = words.filter((w) => {
    const letters = w.replace(/[^a-zA-Z]/g, "");
    if (letters.length <= 2) return true;
    const hasVowel = /[aeiouAEIOU]/.test(letters);
    const tooManyConsonants = /[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]{5,}/.test(letters);
    return hasVowel && !tooManyConsonants;
  });
  return validWords.length > 0;
}

router.post("/improve-resume", auth, async (req, res) => {
  try {
    const improvedResume = await aiService.improveResume(req.body);
    await logUsage(req.user?.id, "ai_improve").catch(() => {});
    res.json({ improvedResume });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "AI improvement failed" });
  }
});

router.post("/chat", auth, async (req, res) => {
  try {
    const { message, context } = req.body;
    if (!message?.trim()) {
      return res.status(400).json({ message: "Message is required" });
    }
    const reply = await aiService.chatReply(message, context || "");
    await logUsage(req.user?.id, "ai_chat").catch(() => {});
    res.json({ reply });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Chat failed" });
  }
});

router.post("/career-suggestions", auth, async (req, res) => {
  try {
    const suggestions = await aiService.getCareerSuggestions(req.body);
    await logUsage(req.user?.id, "career_suggest").catch(() => {});
    res.json(suggestions);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Career suggestions failed" });
  }
});

router.post("/interview-questions", auth, async (req, res) => {
  try {
    const { jobTitle, company, skills, experience = "", projects = "" } = req.body;

    if (!isMeaningfulText(jobTitle)) {
      return res.status(400).json({
        message:
          "Please enter a valid job title (e.g., Full Stack Developer, Web Developer, Data Analyst, Teacher).",
      });
    }

    const questions = await aiService.getInterviewQuestions(
      jobTitle.trim(),
      company ? String(company).trim() : "",
      skills || "",
      experience,
      projects
    );
    await logUsage(req.user?.id, "interview_prep", { jobTitle, company }).catch(() => {});
    res.json({ questions });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Interview question generation failed" });
  }
});

router.post("/improve-ats", auth, async (req, res) => {
  try {
    const { summary, skills, education, experience } = req.body;
    const skillsString = Array.isArray(skills) ? skills.join(", ") : skills || "";

    const improved = {
      ...req.body,
      summary: summary
        ? `Results-driven professional with strong expertise in ${skillsString}. Skilled in problem solving, communication and achieving measurable outcomes.`
        : "",
      skills: skillsString
        ? `${skillsString}, Teamwork, Communication, Leadership, Problem Solving`
        : "",
      education:
        typeof education === "string" && education
          ? education + "\nRelevant coursework and certifications included."
          : education,
      experience:
        typeof experience === "string" && experience
          ? experience +
            "\n• Achieved measurable results\n• Collaborated with teams\n• Improved efficiency and productivity"
          : experience,
    };

    res.json({ improved });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "AI ATS improvement failed" });
  }
});

router.post("/parse-resume", auth, async (req, res) => {
  try {
    const { rawText } = req.body;
    const parsed = await aiService.parseResumeWithAI(rawText || "");
    res.json({ parsedData: parsed });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "AI parsing failed" });
  }
});

module.exports = router;