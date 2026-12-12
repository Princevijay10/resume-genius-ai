const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const { matchJobs, mockJobs } = require("../services/jobService");
const logUsage = require("../utils/logUsage");

router.post("/match", auth, async (req, res) => {
  try {
    const { skills } = req.body;

    if (!skills || skills.trim() === "") {
      return res.json({
        success: true,
        category: "general",
        jobs: mockJobs.slice(0, 10).map((job) => ({
          ...job,
          matchScore: 50,
          selectionChance: 45,
          matchedSkills: [],
          skillGaps: job.requiredSkills?.slice(0, 5) || [],
          learningSuggestions: (job.requiredSkills || [])
            .slice(0, 3)
            .map((skill) => `Learn ${skill}`)
        }))
      });
    }

    const jobs = matchJobs(skills, 10);

    await logUsage(
      req.user.id,
      "job_match",
      {
        skills,
        count: jobs.length
      }
    );

    res.json({
      success: true,
      category:
        jobs.length > 0
          ? jobs[0].category
          : "general",
      jobs
    });

  } catch (err) {
    console.log("Job Match Error:", err);

    res.status(500).json({
      success: false,
      message: "Job matching failed"
    });
  }
});

router.get("/all", auth, (req, res) => {
  res.json({
    success: true,
    jobs: mockJobs
  });
});

module.exports = router;
