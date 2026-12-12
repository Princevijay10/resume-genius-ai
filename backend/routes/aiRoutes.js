const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const aiService = require("../services/aiService");
const logUsage = require("../utils/logUsage");

router.post("/improve-resume", auth, async (req, res) => {
  try {
    const improvedResume = await aiService.improveResume(req.body);
    await logUsage(req.user?.id, "ai_improve");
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
    await logUsage(req.user.id, "ai_chat");
    res.json({ reply });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Chat failed" });
  }
});

router.post("/career-suggestions", auth, async (req, res) => {
  try {
    const suggestions = await aiService.getCareerSuggestions(req.body);
    await logUsage(req.user.id, "career_suggest");
    res.json(suggestions);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Career suggestions failed" });
  }
});

router.post("/interview-questions", auth, async (req, res) => {
  try {
    const { jobTitle, company, skills } = req.body;
    const questions = await aiService.getInterviewQuestions(
      jobTitle,
      company,
      skills || ""
    );
    await logUsage(req.user.id, "interview_prep", { jobTitle, company });
    res.json({ questions });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Interview question generation failed" });
  }
});
router.post(
  "/improve-ats",
  async (req, res) => {

    try {

      const {
        summary,
        skills,
        education,
        experience
      } = req.body;

      const improved =
      {
        ...req.body,

        summary:
          summary
            ? `Results-driven professional with strong expertise in ${skills}. Skilled in problem solving, communication and achieving measurable outcomes.`
            : "",

        skills:
          skills
            ? `${skills}, Teamwork, Communication, Leadership, Problem Solving`
            : "",

        education:
          education
            ? education +
              "\nRelevant coursework and certifications included."
            : "",

        experience:
          experience
            ? experience +
              "\n• Achieved measurable results\n• Collaborated with teams\n• Improved efficiency and productivity"
            : ""
      };

      res.json({
        improved
      });

    } catch (err) {

      console.log(err);

      res.status(500)
        .json({
          message:
            "AI ATS improvement failed"
        });
    }
  }
);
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
