const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: { type: String, default: "Untitled Resume" },
    templateId: { type: String, default: "modern-split" },
    name: { type: String, default: "" },
    fullName: { type: String, default: "" },
    jobTitle: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    location: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    github: { type: String, default: "" },
    portfolio: { type: String, default: "" },
    profilePhoto: { type: String, default: "" },
    summary: { type: String, default: "" },
    skills: { type: mongoose.Schema.Types.Mixed, default: [] },
    skillGroups: { type: mongoose.Schema.Types.Mixed, default: {} },
    education: { type: mongoose.Schema.Types.Mixed, default: [] },
    experience: { type: mongoose.Schema.Types.Mixed, default: [] },
    projects: { type: mongoose.Schema.Types.Mixed, default: [] },
    certifications: { type: mongoose.Schema.Types.Mixed, default: [] },
    atsScore: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);