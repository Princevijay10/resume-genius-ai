const mockJobs = require("../data/mockJobs");
const { parseSkillList } = require("./atsService");

function matchJobs(userSkillsText = "", limit = 10) {
  const userSkills = parseSkillList(userSkillsText);

  const scored = mockJobs.map((job) => {
    const jobSkills = job.requiredSkills.map((s) => s.toLowerCase());
    const matches = userSkills.filter((s) =>
      jobSkills.some((js) => js.includes(s) || s.includes(js))
    );
    const matchScore = Math.round(
      (matches.length / Math.max(jobSkills.length, 1)) * 100
    );

    const missingSkills = jobSkills.filter(
      (js) => !userSkills.some((us) => js.includes(us) || us.includes(js))
    );

    return {
      ...job,
      matchScore,
      matchedSkills: matches,
      skillGaps: missingSkills.slice(0, 5)
    };
  });

  return scored
    .filter((j) => j.matchScore >= 15)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
}

module.exports = { matchJobs, mockJobs };
