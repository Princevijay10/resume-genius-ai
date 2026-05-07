const express = require("express");
const router = express.Router();

const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// SIGNUP
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Fill all fields" });
  }

  const hashed = await bcrypt.hash(password, 10);

  await User.create({ name, email, password: hashed });

  res.json({ message: "User registered successfully" });
});

// LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const token = jwt.sign(
  { id: user._id },
  process.env.JWT_SECRET
);

res.json({
  message: "Login successful",
  token
});

  const user = await User.findOne({ email });

  if (!user) return res.json({ message: "User not found" });

  const match = await bcrypt.compare(password, user.password);

  if (!match) return res.json({ message: "Wrong password" });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

  res.json({ token });
});

// FORGOT PASSWORD
router.post("/forgot-password", async (req, res) => {
  const { email, newPassword } = req.body;

  if (!email || !newPassword) {
    return res.json({ message: "Fill all fields" });
  }

  const user = await User.findOne({ email });

  if (!user) return res.json({ message: "User not found" });

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  res.json({ message: "Password updated" });
});

// GOOGLE LOGIN
router.post("/google-login", async (req, res) => {
  try {
    const { credential } = req.body;

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    let user = await User.findOne({ email: payload.email });

    if (!user) {
      user = await User.create({
        name: payload.name,
        email: payload.email,
        password: "google_user"
      });
    }

    const token = jwt.sign(
  { id: user._id },
      process.env.JWT_SECRET
    );

    res.json({ token });

    res.json({ token });

  } catch {
    res.status(500).json({ message: "Google login failed" });
  }
});

module.exports = router;