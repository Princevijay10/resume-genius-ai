const express = require("express");
const router = express.Router();
const Resume = require("../models/Resume");
const auth = require("../middleware/authMiddleware");
const { calculateATSScore } = require("../services/atsService");

router.post("/save", auth, async (req, res) => {
  try {
    const ats = calculateATSScore(req.body);
    const newResume = await Resume.create({
      userId: req.user.id,
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      skills: req.body.skills,
      education: req.body.education,
      experience: req.body.experience,
      summary: req.body.summary || "",
      atsScore: ats.atsScore
    });

    res.json({
      message: "Resume saved successfully",
      resume: newResume,
      atsScore: ats.atsScore
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
});

router.get("/my-resumes", auth, async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id }).sort({ updatedAt: -1 });
    res.json(resumes);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

router.get("/stats", auth, async (req, res) => {
  try {
    const count = await Resume.countDocuments({ userId: req.user.id });
    const latest = await Resume.findOne({ userId: req.user.id }).sort({ updatedAt: -1 });
    res.json({
      totalResumes: count,
      latestAtsScore: latest?.atsScore || 0,
      latestResumeId: latest?._id
    });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

router.delete("/delete/:id", auth, async (req, res) => {
  try {
    await Resume.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });
    res.json({ message: "Resume deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

router.put("/update/:id", auth, async (req, res) => {
  try {
    const ats = calculateATSScore(req.body);
    const updatedResume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { ...req.body, atsScore: ats.atsScore },
      { new: true }
    );
    res.json({
      message: "Resume updated successfully",
      updatedResume,
      atsScore: ats.atsScore
    });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
