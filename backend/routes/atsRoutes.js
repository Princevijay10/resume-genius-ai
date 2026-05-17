const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const { calculateATSScore } = require("../services/atsService");
const logUsage = require("../utils/logUsage");

router.post("/analyze", auth, async (req, res) => {
  try {
    const result = calculateATSScore(req.body);
    await logUsage(req.user?.id, "ats_analyze", { score: result.atsScore });
    res.json(result);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "ATS analysis failed" });
  }
});

module.exports = router;
