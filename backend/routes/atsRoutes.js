const express = require("express");

const router = express.Router();



// ATS ANALYSIS
router.post("/analyze", async (req, res) => {

  try {

    const {
      skills,
      education,
      experience
    } = req.body;

    let score = 0;

    let suggestions = [];



    // SKILLS CHECK
    if (skills.length > 20) {

      score += 30;

    } else {

      suggestions.push(
        "Add more technical skills"
      );
    }



    // EDUCATION CHECK
    if (education.length > 10) {

      score += 25;

    } else {

      suggestions.push(
        "Education section is weak"
      );
    }



    // EXPERIENCE CHECK
    if (experience.length > 20) {

      score += 30;

    } else {

      suggestions.push(
        "Add more experience details"
      );
    }



    // KEYWORDS
    const keywords = [
      "React",
      "Node",
      "MongoDB",
      "JavaScript",
      "Express",
      "SQL",
      "Java",
      "Python"
    ];

    let keywordMatches = 0;

    keywords.forEach((keyword) => {

      if (
        skills.toLowerCase()
          .includes(keyword.toLowerCase())
      ) {

        keywordMatches++;
      }
    });

    score += keywordMatches * 2;



    // FINAL LIMIT
    if (score > 100) {
      score = 100;
    }



    // EXTRA FEEDBACK
    if (score >= 80) {

      suggestions.push(
        "Excellent ATS-friendly resume"
      );

    } else if (score >= 60) {

      suggestions.push(
        "Good resume but can improve"
      );

    } else {

      suggestions.push(
        "Resume needs major improvement"
      );
    }



    res.json({
      atsScore: score,
      suggestions
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "ATS analysis failed"
    });
  }
});



module.exports = router;