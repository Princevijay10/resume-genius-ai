const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const { matchJobs, mockJobs } = require("../services/jobService");
const logUsage = require("../utils/logUsage");

router.post("/match", auth, async (req, res) => {
  try {
    const { skills, jobTitle = "", location = "" } = req.body;

    const skillsText = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean).join(", ")
      : typeof skills === "string"
      ? skills.trim()
      : "";

    const combinedQuery = [jobTitle, skillsText].filter(Boolean).join(", ");

    if (!combinedQuery) {
      return res.json({
        success: true,
        category: "general",
        jobs: mockJobs.slice(0, 12).map((job) => ({
          ...job,
          matchScore: 55,
          selectionChance: 50,
          matchedSkills: [],
          skillGaps: job.requiredSkills?.slice(0, 5) || [],
          learningSuggestions: (job.requiredSkills || [])
            .slice(0, 3)
            .map((skill) => `Learn ${skill}`),
        })),
      });
    }

    let jobs = matchJobs(combinedQuery, 15);

    if (location && location.trim()) {
      const locLower = location.trim().toLowerCase();
      jobs = jobs.sort((a, b) => {
        const aLoc = (a.location || "").toLowerCase().includes(locLower) ? 1 : 0;
        const bLoc = (b.location || "").toLowerCase().includes(locLower) ? 1 : 0;
        if (bLoc !== aLoc) return bLoc - aLoc;
        return b.matchScore - a.matchScore;
      });
    }

    if (req.user?.id) {
      await logUsage(req.user.id, "job_match", {
        skills: skillsText,
        count: jobs.length,
      }).catch(() => {});
    }

    res.json({
      success: true,
      category: jobs.length > 0 ? jobs[0].category : "general",
      jobs,
    });
  } catch (err) {
    console.log("Job Match Error:", err);
    res.status(500).json({
      success: false,
      message: "Job matching failed",
    });
  }
});

router.get("/all", (req, res) => {
  res.json({
    success: true,
    jobs: mockJobs,
  });
});

module.exports = router;