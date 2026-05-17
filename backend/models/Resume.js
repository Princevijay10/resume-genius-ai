const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  name: String,
  email: String,
  phone: String,
  skills: String,
  education: String,
  experience: String,
  summary: String,
  atsScore: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model("Resume", resumeSchema);
