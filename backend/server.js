require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const authRoutes = require("./routes/authRoutes");
const protectedRoutes = require("./routes/protected");

const app = express();
const resumeRoutes = require("./routes/resumeRoutes");
const atsRoutes = require("./routes/atsRoutes");
const uploadRoutes =
  require("./routes/uploadRoutes");
const aiRoutes =
  require("./routes/aiRoutes");

app.use(cors());
app.use(express.json());
app.use("/api/resume", resumeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/ats", atsRoutes);
app.use("/api", protectedRoutes);

app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected ✅");

    app.listen(5000, () => {
      console.log("Server running on port 5000");
    });

  } catch (err) {
    console.log("MongoDB Error ❌:", err);
  }
}

startServer();