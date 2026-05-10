const express = require("express");

const router = express.Router();

const {
  GoogleGenerativeAI
} = require("@google/generative-ai");



const genAI =
  new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY
  );



// AI RESUME IMPROVEMENT
router.post(
  "/improve-resume",

  async (req, res) => {

    try {

      const {
        name,
        skills,
        education,
        experience
      } = req.body;



      const model =
        genAI.getGenerativeModel({
          model: "gemini-1.5-flash"
        });



      const prompt = `

You are a professional ATS resume expert.

Improve this resume professionally.

Add:
- better wording
- ATS keywords
- professional formatting
- stronger experience descriptions
- skill improvements

Resume:

Name:
${name}

Skills:
${skills}

Education:
${education}

Experience:
${experience}

`;



      const result =
        await model.generateContent(
          prompt
        );

      const response =
        result.response.text();



      res.json({
        improvedResume: response
      });

    } catch (err) {

      console.log(err);

      res.status(500).json({
        message:
          "AI improvement failed"
      });
    }
  }
);



module.exports = router;