const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");
const User = require("../models/User");
const Resume = require("../models/Resume");
const UsageLog = require("../models/UsageLog");

router.use(auth, admin);

router.get("/stats", async (req, res) => {
  try {
    const [userCount, resumeCount, logs] = await Promise.all([
      User.countDocuments(),
      Resume.countDocuments(),
      UsageLog.find().sort({ createdAt: -1 }).limit(500)
    ]);

    const actionCounts = {};
    logs.forEach((log) => {
      actionCounts[log.action] = (actionCounts[log.action] || 0) + 1;
    });

    res.json({
      userCount,
      resumeCount,
      totalActions: logs.length,
      actionCounts,
      recentActivity: logs.slice(0, 20)
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to load stats" });
  }
});

router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: "Failed to load users" });
  }
});

router.get("/resumes", async (req, res) => {
  try {
    const resumes = await Resume.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ resumes });
  } catch (err) {
    res.status(500).json({ message: "Failed to load resumes" });
  }
});

router.delete("/users/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Resume.deleteMany({ userId: req.params.id });
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed" });
  }
});

module.exports = router;
