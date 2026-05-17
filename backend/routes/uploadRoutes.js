const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");
const auth = require("../middleware/authMiddleware");
const { extractTextFromImage } = require("../utils/imageOCR");
const { parseResumeWithAI } = require("../services/aiService");
const logUsage = require("../utils/logUsage");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }
});

const basicParse = (text) => ({
  name: text.split("\n").find((l) => l.trim())?.trim() || "",
  email: (text.match(/[\w.-]+@[\w.-]+\.\w+/) || [])[0] || "",
  phone: (text.match(/\d{10}/) || [])[0] || "",
  skills: text.slice(0, 2000),
  education: text.slice(0, 2000),
  experience: text.slice(0, 2000),
  summary: ""
});

router.post("/resume", auth, upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const filePath = req.file.path;
    const fileType = req.file.mimetype;
    let extractedText = "";

    if (fileType === "application/pdf") {
      const dataBuffer = fs.readFileSync(filePath);
      const parser = new PDFParse({ data: dataBuffer });
      const pdfData = await parser.getText();
      extractedText = pdfData.text || "";
      await parser.destroy();
    } else if (
      fileType.includes("wordprocessingml") ||
      fileType === "application/msword"
    ) {
      const result = await mammoth.extractRawText({ path: filePath });
      extractedText = result.value;
    } else if (fileType.startsWith("image/")) {
      extractedText = await extractTextFromImage(filePath);
    } else {
      return res.status(400).json({
        message: "Supported formats: PDF, DOCX, JPG, PNG"
      });
    }

    let parsedData = basicParse(extractedText);

    if (process.env.GEMINI_API_KEY && extractedText.length > 50) {
      try {
        parsedData = await parseResumeWithAI(extractedText);
      } catch (aiErr) {
        console.log("AI parse fallback:", aiErr.message);
      }
    }

    await logUsage(req.user.id, "resume_upload", {
      fileType: req.file.mimetype
    });

    res.json({
      message: "Resume uploaded successfully",
      extractedText,
      parsedData
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Upload failed" });
  }
});

module.exports = router;
