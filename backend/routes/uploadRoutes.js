const express = require("express");
const router = express.Router();

const multer = require("multer");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const fs = require("fs");
const path = require("path");



// ================= STORAGE =================

const storage =
  multer.diskStorage({

    destination:
      (req, file, cb) => {

        cb(null, path.join(__dirname, "../uploads"));
      },

    filename:
      (req, file, cb) => {

        cb(
          null,
          Date.now() +
          "-" +
          file.originalname
        );
      }
  });



const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF, DOC, and DOCX files are allowed"), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});


const parseResume = (text) => {

  const cleanText = text
    .replace(/\r/g, "")
    .replace(/\t/g, " ")
    .replace(/\u2022/g, "•")
    .replace(/\s+/g, " ")
    .trim();

  const lines = text
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean);

  // ======================
  // EMAIL
  // ======================
  const emailMatch =
    cleanText.match(
      /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
    );

  const email =
    emailMatch
      ? emailMatch[0]
      : "";

  // ======================
  // PHONE
  // ======================
  const phoneMatch =
    cleanText.match(
      /(\+91[- ]?)?\d{10}|(\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/
    );

  const phone =
    phoneMatch
      ? phoneMatch[0]
      : "";

  // ======================
  // NAME
  // ======================
  let name = "";

  const blockedWords = [
    "resume",
    "curriculum vitae",
    "summary",
    "objective",
    "career objective",
    "profile",
    "skills",
    "technical skills",
    "education",
    "experience",
    "project",
    "projects",
    "role",
    "date of birth",
    "father",
    "mother",
    "organization",
    "name of organization",
    "email",
    "phone",
    "contact",
    "address",
    "professional summary"
  ];

  // First 8 lines priority
  for (let line of lines.slice(0, 8)) {

    const lower =
      line.toLowerCase();

    const isBlocked =
      blockedWords.some(word =>
        lower.includes(word)
      );

    const looksLikeName =
      /^[A-Za-z\s.]+$/.test(line) &&
      line.length > 3 &&
      line.length < 35;

    const hasEmail =
      line.includes("@");

    const hasNumber =
      /\d/.test(line);

    if (
      !isBlocked &&
      looksLikeName &&
      !hasEmail &&
      !hasNumber
    ) {
      name = line;
      break;
    }
  }

  // fallback from email line
  if (!name && email) {

    const emailIndex =
      lines.findIndex(line =>
        line.includes(email)
      );

    if (emailIndex > 0) {

      const candidate =
        lines[emailIndex - 1];

      if (
        /^[A-Za-z\s.]+$/.test(candidate)
      ) {
        name = candidate;
      }
    }
  }

  // title case
  name = name
    .toLowerCase()
    .replace(/\b\w/g, c =>
      c.toUpperCase()
    );

  // ======================
  // SECTION EXTRACTOR
  // ======================
  const extractSection = (
    starts,
    stops
  ) => {

    const startIndex =
      lines.findIndex(line =>
        starts.some(start =>
          line
            .toLowerCase()
            .includes(start)
        )
      );

    if (startIndex === -1)
      return "";

    const content = [];

    for (
      let i = startIndex + 1;
      i < lines.length;
      i++
    ) {

      const current =
        lines[i]
          .toLowerCase();

      const shouldStop =
        stops.some(stop =>
          current.includes(stop)
        );

      if (shouldStop)
        break;

      const ignoreWords = [
        "linkedin",
        "@",
        "phone",
        "email",
        "address"
      ];

      const ignore =
        ignoreWords.some(word =>
          current.includes(word)
        );

      if (!ignore) {
        content.push(lines[i]);
      }
    }

    return content
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  };

// ======================
// SUMMARY
// ======================

let summary = extractSection(
  [
    "summary",
    "objective",
    "career objective",
    "professional summary",
    "profile"
  ],
  [
    "skills",
    "technical skills",
    "education",
    "experience"
  ]
);

// fallback summary
if (!summary || summary.length < 20) {

  const temp = [];

  for (let i = 0; i < lines.length; i++) {

    const line =
      lines[i].toLowerCase();

    // stop when skill section starts
    if (
      line.includes("skills") ||
      line.includes("education") ||
      line.includes("experience")
    ) {
      break;
    }

    // skip bad lines
    if (
      lines[i].includes("@") ||
      /\d{10}/.test(lines[i]) ||
      lines[i].length < 8
    ) {
      continue;
    }

    temp.push(lines[i]);
  }

  summary =
    temp.join(" ").trim();
}

  // ======================
  // SKILLS
  // ======================
  const skills =
    extractSection(
      [
        "skills",
        "key skills",
        "technical skills",
        "additional skills"
      ],
      [
        "education",
        "experience",
        "projects"
      ]
    );

  // ======================
  // EDUCATION
  // ======================
  const education =
    extractSection(
      [
        "education",
        "academic qualification"
      ],
      [
        "experience",
        "projects",
        "skills"
      ]
    );
// ======================
// EXPERIENCE
// ======================

let experience =
  extractSection(
    [
      "experience",
      "professional experience",
      "work experience"
    ],
    [
      "projects",
      "skills",
      "education"
    ]
  );

// fallback for resumes like Garima
if (!experience) {

  const expIndex =
    lines.findIndex(line =>
      line.toLowerCase()
        .includes("experience")
    );

  if (expIndex !== -1) {

    const temp = [];

    for (
      let i = expIndex + 1;
      i < lines.length;
      i++
    ) {

      temp.push(lines[i]);
    }

    experience =
      temp.join(" ");
  }
}

// fresher fallback
if (
  !experience &&
  cleanText
    .toLowerCase()
    .includes("fresher")
) {
  experience = "Fresher";
}

  return {
    name,
    email,
    phone,
    summary,
    skills,
    education,
    experience
  };
};


// ================= UPLOAD ROUTE =================

router.post(
  "/resume",

  (req, res, next) => {
    upload.single("resume")(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(413).json({
            message: "File size exceeds 10MB limit"
          });
        }
        if (err.code === "LIMIT_UNEXPECTED_FILE") {
          return res.status(400).json({
            message: "Unexpected file field"
          });
        }
        return res.status(400).json({
          message: err.message
        });
      }
      if (err) {
        return res.status(400).json({
          message: err.message
        });
      }
      next();
    });
  },

  async (req, res) => {

    try {

      if (!req.file) {

        return res
          .status(400)
          .json({

            message:
              "No file uploaded"
          });
      }



      const filePath =
        req.file.path;

      const fileType =
        req.file.mimetype;

      let extractedText =
        "";



      // PDF SUPPORT
      if (
        fileType ===
        "application/pdf"
      ) {

        const dataBuffer =
          fs.readFileSync(
            filePath
          );

        const pdfData =
          await pdfParse(
            dataBuffer
          );

        extractedText =
          pdfData.text;
      }



      // DOCX SUPPORT
      else if (

        fileType.includes(
          "wordprocessingml"
        )

      ) {

        const result =
          await mammoth
            .extractRawText({
              path:
                filePath
            });

        extractedText =
          result.value;
      }



      // UNSUPPORTED FILE
      else {

        return res
          .status(400)
          .json({

            message:
              "Only PDF and DOCX files supported"
          });
      }



      const parsedData =
        parseResume(
          extractedText
        );



      res.json({

        message:
          "Resume uploaded successfully",

        extractedText,

        parsedData
      });

    } catch (err) {

      console.log(
        "UPLOAD ERROR:",
        err
      );

      res
        .status(500)
        .json({

          message:
            "Upload failed"
        });
    }
  }
);



module.exports =
  router;