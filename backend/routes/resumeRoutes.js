const express = require("express");
const router = express.Router();

const Resume = require("../models/Resume");
const auth = require("../middleware/authMiddleware");

// SAVE RESUME
router.post("/save", auth, async (req, res) => {

  try {

    const newResume = await Resume.create({
      userId: req.user.id,

      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,

      skills: req.body.skills,
      education: req.body.education,
      experience: req.body.experience
    });

    res.json({
      message: "Resume saved successfully",
      resume: newResume
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Server Error"
    });
  }
});


// GET USER RESUMES
router.get("/my-resumes", auth, async (req, res) => {

  try {

    const resumes = await Resume.find({
      userId: req.user.id
    });

    res.json(resumes);

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Server Error"
    });
  }
});

router.delete("/delete/:id", auth, async (req, res) => {

  try {

    await Resume.findByIdAndDelete(
      req.params.id
    );

    res.json({
      message: "Resume deleted successfully"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Server Error"
    });
  }
});

router.put("/update/:id", auth, async (req, res) => {

  try {

    const updatedResume =
      await Resume.findByIdAndUpdate(

        req.params.id,

        req.body,

        { new: true }
      );

    res.json({
      message: "Resume updated successfully",
      updatedResume
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Server Error"
    });
  }
});

module.exports = router;