const UsageLog = require("../models/UsageLog");

async function logUsage(userId, action, meta = {}) {
  try {
    if (!userId) return;
    await UsageLog.create({ userId, action, meta });
  } catch (err) {
    console.log("Usage log error:", err.message);
  }
}

module.exports = logUsage;
