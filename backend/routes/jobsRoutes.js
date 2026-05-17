const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const { matchJobs } = require("../services/jobService");
const logUsage = require("../utils/logUsage");

router.post("/match", auth, async (req, res) => {
  try {
    const { skills } = req.body;
    const jobs = matchJobs(skills || "", 10);
    await logUsage(req.user.id, "job_match", { count: jobs.length });
    res.json({ jobs });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Job matching failed" });
  }
});

router.get("/all", auth, (req, res) => {
  const { mockJobs } = require("../services/jobService");
  res.json({ jobs: mockJobs });
});

module.exports = router;
