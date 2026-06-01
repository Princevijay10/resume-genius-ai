const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const mammoth = require("mammoth");
const pdfParse = require("pdf-parse");
const Tesseract = require("tesseract.js");
const sharp = require("sharp");

const upload = multer({
  dest: "uploads/"
});

router.post(
  "/resume",
  upload.single("resume"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "No file uploaded"
        });
      }

      const filePath = req.file.path;

      const ext = path
        .extname(req.file.originalname)
        .toLowerCase();

      let extractedText = "";

      // ==========================
      // PDF PARSE
      // ==========================
      if (ext === ".pdf") {
        const dataBuffer =
          fs.readFileSync(filePath);

        const pdfData =
          await pdfParse(dataBuffer);

        extractedText =
          pdfData.text;
      }

      // ==========================
      // DOC / DOCX PARSE
      // ==========================
      else if (
        ext === ".docx" ||
        ext === ".doc"
      ) {
        const result =
          await mammoth.extractRawText({
            path: filePath
          });

        extractedText =
          result.value;
      }

      // ==========================
      // IMAGE OCR
      // ==========================
      else if (
        [
          ".png",
          ".jpg",
          ".jpeg",
          ".webp"
        ].includes(ext)
      ) {
        const processedPath =
          filePath +
          "-processed.png";

        // OCR enhancement
        await sharp(filePath)
          .resize({
            width: 2400
          })
          .grayscale()
          .normalize()
          .sharpen()
          .threshold(150)
          .toFile(
            processedPath
          );

        const result =
          await Tesseract.recognize(
            processedPath,
            "eng",
            {
              logger: (m) =>
                console.log(m)
            }
          );

        extractedText =
          result.data.text;

        console.log(
          "OCR TEXT:",
          extractedText
        );

        if (
          fs.existsSync(
            processedPath
          )
        ) {
          fs.unlinkSync(
            processedPath
          );
        }
      }

      else {
        return res
          .status(400)
          .json({
            message:
              "Unsupported file type"
          });
      }

      // ==========================
      // SMART RESUME PARSER
      // ==========================

      const cleanText =
        extractedText
          .replace(/\r/g, "")
          .replace(/\t/g, " ")
          .replace(/\n{2,}/g, "\n")
          .replace(
            /\s{2,}/g,
            " "
          )
          .trim();

      const lines =
        cleanText
          .split("\n")
          .map((l) =>
            l.trim()
          )
          .filter(Boolean);

      // NAME
      let name = "";

      for (const line of lines.slice(
        0,
        10
      )) {
        if (
          line.length > 3 &&
          line.length < 35 &&
          !line.includes("@") &&
          !/\d/.test(line) &&
          !line
            .toLowerCase()
            .includes("resume")
        ) {
          name = line;
          break;
        }
      }

      // EMAIL
      const email =
        cleanText.match(
          /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/i
        )?.[0] || "";

      // PHONE
      const phone =
        cleanText.match(
          /(\+91[- ]?)?[6-9]\d{9}/
        )?.[0] || "";

      // SUMMARY
      let summary = "";

      const summaryMatch =
        cleanText.match(
          /(summary|profile|objective|professional summary|about me)([\s\S]*?)(skills|education|experience|projects|contact|$)/i
        );

      if (summaryMatch) {
        summary =
          summaryMatch[2]
            .replace(
              /\n/g,
              " "
            )
            .trim();
      }

      // fallback summary
      if (
        !summary &&
        lines.length > 3
      ) {
        summary =
          lines
            .slice(1, 5)
            .join(" ")
            .substring(
              0,
              250
            );
      }

      // SKILLS
      let skills = "";

      const skillsMatch =
        cleanText.match(
          /(skills|technical skills|expertise|competencies)([\s\S]*?)(education|experience|projects|certification|$)/i
        );

      if (skillsMatch) {
        skills =
          skillsMatch[2]
            .replace(
              /\n/g,
              ", "
            )
            .trim();
      }

      // EDUCATION
      let education =
        "";

      const educationMatch =
        cleanText.match(
          /(education|academic background|qualification)([\s\S]*?)(experience|projects|employment|$)/i
        );

      if (
        educationMatch
      ) {
        education =
          educationMatch[2]
            .replace(
              /\n+/g,
              "\n"
            )
            .trim();
      }

      // EXPERIENCE
      let experience =
        "";

      const experienceMatch =
        cleanText.match(
          /(experience|employment|work history|professional experience)([\s\S]*?)$/i
        );

      if (
        experienceMatch
      ) {
        experience =
          experienceMatch[2]
            .replace(
              /\n+/g,
              "\n"
            )
            .trim();
      }

      // Fresher fallback
      if (
        !experience ||
        experience.length <
          5
      ) {
        experience =
          "Fresher";
      }

      res.json({
        parsedData: {
          name,
          email,
          phone,
          summary,
          skills,
          education,
          experience
        },
        extractedText
      });

      // cleanup
      if (
        fs.existsSync(
          filePath
        )
      ) {
        fs.unlinkSync(
          filePath
        );
      }
    } catch (err) {
      console.error(err);

      res
        .status(500)
        .json({
          message:
            "Resume parsing failed"
        });
    }
  }
);

module.exports = router;