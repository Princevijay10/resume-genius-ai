/**
 * Run: node scripts/seedAdmin.js
 * Creates admin user if not exists (email from ADMIN_EMAILS or default).
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function seed() {
  const email =
    (process.env.ADMIN_EMAILS || "admin@resumgenius.ai").split(",")[0].trim();
  const password = process.env.ADMIN_PASSWORD || "admin123";
  const name = process.env.ADMIN_NAME || "Admin User";

  await mongoose.connect(process.env.MONGO_URI);
  const existing = await User.findOne({ email });

  if (existing) {
    existing.role = "admin";
    await existing.save();
    console.log(`Updated existing user as admin: ${email}`);
  } else {
    await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: "admin"
    });
    console.log(`Created admin: ${email} / password: ${password}`);
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
