const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const User = require("../models/User");
const Resume = require("../models/Resume");

router.get("/dashboard", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    const resumeCount = await Resume.countDocuments({ userId: req.user.id });
    const latest = await Resume.findOne({ userId: req.user.id }).sort({ updatedAt: -1 });

    const adminEmails = (process.env.ADMIN_EMAILS || "admin@resumgenius.ai")
      .split(",")
      .map((e) => e.trim().toLowerCase());

    const isAdmin =
      user?.role === "admin" ||
      adminEmails.includes(user?.email?.toLowerCase());

    res.json({
      message: `Welcome back, ${user?.name || "User"}!`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: isAdmin ? "admin" : "user"
      },
      stats: {
        totalResumes: resumeCount,
        latestAtsScore: latest?.atsScore || 0
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Dashboard load failed" });
  }
});

module.exports = router;
