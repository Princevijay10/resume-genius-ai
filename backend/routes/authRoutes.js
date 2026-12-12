const express = require("express");
const router = express.Router();

const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { OAuth2Client } = require("google-auth-library");

const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);



// ================= SIGNUP =================

router.post("/signup", async (req, res) => {

  try {

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Fill all fields"
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    await User.create({
      name,
      email,
      password: hashedPassword
    });

    res.json({
      message: "User registered successfully"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Server Error"
    });
  }
});



// ================= LOGIN =================

router.post("/login", async (req, res) => {

  try {

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    if (user.password === "google_oauth") {
      return res.status(400).json({
        message: "This account uses Google login. Please sign in with Google."
      });
    }

    const match = await bcrypt.compare(
      password,
      user.password
    );

    if (!match) {
      return res.status(400).json({
        message: "Wrong password"
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const adminEmails = (process.env.ADMIN_EMAILS || "admin@resumgenius.ai")
      .split(",")
      .map((e) => e.trim().toLowerCase());

    const isAdmin =
      user.role === "admin" ||
      adminEmails.includes(user.email.toLowerCase());

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: isAdmin ? "admin" : user.role
      }
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Server Error"
    });
  }
});



// ================= FORGOT PASSWORD =================

router.post("/forgot-password", async (req, res) => {

  try {

    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({
        message: "Fill all fields"
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    user.password = await bcrypt.hash(
      newPassword,
      10
    );

    await user.save();

    res.json({
      message: "Password updated"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Server Error"
    });
  }
});



// ================= GOOGLE LOGIN =================

router.post("/google-login", async (req, res) => {

  try {

    const { credential } = req.body;

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(503).json({
        message: "Google login not configured. Set GOOGLE_CLIENT_ID in .env"
      });
    }

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    let user = await User.findOne({
      email: payload.email
    });

    if (!user) {
      user = await User.create({
        name: payload.name,
        email: payload.email,
        password: "google_oauth"
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const adminEmails = (process.env.ADMIN_EMAILS || "admin@resumgenius.ai")
      .split(",")
      .map((e) => e.trim().toLowerCase());

    const isAdmin =
      user.role === "admin" ||
      adminEmails.includes(user.email.toLowerCase());

    res.json({
      message: "Google login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: isAdmin ? "admin" : user.role
      }
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Google login failed"
    });
  }
});



module.exports = router;