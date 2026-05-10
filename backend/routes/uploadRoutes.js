const express = require("express");

const router = express.Router();

const multer = require("multer");

const pdfParse = require("pdf-parse");

const mammoth = require("mammoth");

const fs = require("fs");



// STORAGE
const storage = multer.diskStorage({

  destination: (req, file, cb) => {

    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {

    cb(
      null,
      Date.now() +
      "-" +
      file.originalname
    );
  }
});



const upload = multer({
  storage
});



// SIMPLE RESUME PARSER
const parseResume = (text) => {

  const email =
    text.match(
      /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
    );

  const phone =
    text.match(/\d{10}/);

  return {

    name:
      text.split("\n")[0] || "",

    email:
      email ? email[0] : "",

    phone:
      phone ? phone[0] : "",

    skills: text,

    education: text,

    experience: text
  };
};



// UPLOAD ROUTE
router.post(
  "/resume",

  upload.single("resume"),

  async (req, res) => {

    try {

      if (!req.file) {

        return res.status(400).json({
          message:
            "No file uploaded"
        });
      }

      const filePath =
        req.file.path;

      const fileType =
        req.file.mimetype;

      let extractedText = "";



      // PDF
      if (
        fileType ===
        "application/pdf"
      ) {

        const dataBuffer =
          fs.readFileSync(filePath);

        const pdfData =
          await pdfParse(dataBuffer);

        extractedText =
          pdfData.text;
      }



      // DOCX
      else if (
        fileType.includes(
          "wordprocessingml"
        )
      ) {

        const result =
          await mammoth.extractRawText({
            path: filePath
          });

        extractedText =
          result.value;
      }



      else {

        return res.status(400).json({
          message:
            "Only PDF and DOCX supported"
        });
      }



      const parsedData =
        parseResume(extractedText);



      res.json({

        message:
          "Resume uploaded successfully",

        extractedText,

        parsedData
      });

    } catch (err) {

      console.log(err);

      res.status(500).json({
        message:
          "Upload failed"
      });
    }
  }
);



module.exports = router;