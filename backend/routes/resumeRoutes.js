const express = require("express");
const router = express.Router();
const Resume = require("../models/Resume");
const auth = require("../middleware/authMiddleware");
const { calculateATSScore } = require("../services/atsService");

function pickResumeFields(body = {}) {
  return {
    title: body.title || body.fullName || body.name || "Untitled Resume",
    templateId: body.templateId || "modern-split",
    name: body.name || body.fullName || "",
    fullName: body.fullName || body.name || "",
    jobTitle: body.jobTitle || "",
    email: body.email || "",
    phone: body.phone || "",
    location: body.location || "",
    linkedin: body.linkedin || "",
    github: body.github || "",
    portfolio: body.portfolio || "",
    profilePhoto: body.profilePhoto || "",
    summary: body.summary || "",
    skills: body.skills ?? [],
    skillGroups: body.skillGroups ?? {},
    education: body.education ?? [],
    experience: body.experience ?? [],
    projects: body.projects ?? [],
    certifications: body.certifications ?? []
  };
}

router.post("/save", auth, async (req, res) => {
  try {
    const payload = pickResumeFields(req.body);
    const ats = calculateATSScore(payload);

    const newResume = await Resume.create({
      userId: req.user.id,
      ...payload,
      atsScore: ats.atsScore
    });

    res.status(201).json({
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
    console.log(err);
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
      latestResumeId: latest?._id || null
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
});

router.delete("/delete/:id", auth, async (req, res) => {
  try {
    const deleted = await Resume.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });
    if (!deleted) {
      return res.status(404).json({ message: "Resume not found" });
    }
    res.json({ message: "Resume deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
});

router.put("/update/:id", auth, async (req, res) => {
  try {
    const payload = pickResumeFields(req.body);
    const ats = calculateATSScore(payload);

    const updatedResume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { ...payload, atsScore: ats.atsScore },
      { new: true }
    );

    if (!updatedResume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    res.json({
      message: "Resume updated successfully",
      updatedResume,
      atsScore: ats.atsScore
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;