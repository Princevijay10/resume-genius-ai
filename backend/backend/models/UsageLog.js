const mongoose = require("mongoose");

const usageLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  action: {
    type: String,
    enum: ["ats_analyze", "resume_upload", "job_match", "interview_prep", "ai_improve", "career_suggest", "pdf_download"],
    required: true
  },
  meta: mongoose.Schema.Types.Mixed
}, { timestamps: true });

module.exports = mongoose.model("UsageLog", usageLogSchema);
