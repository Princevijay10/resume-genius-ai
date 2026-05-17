const User = require("../models/User");

module.exports = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const adminEmails = (process.env.ADMIN_EMAILS || "admin@resumgenius.ai")
      .split(",")
      .map((e) => e.trim().toLowerCase());

    const isAdmin =
      user.role === "admin" ||
      adminEmails.includes(user.email.toLowerCase());

    if (!isAdmin) {
      return res.status(403).json({ message: "Admin access required" });
    }

    req.adminUser = user;
    next();
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Authorization failed" });
  }
};
