const mockJobs = require("../data/mockJobs");
const { parseSkillList } = require("./atsService");

// ==========================
// CATEGORY DETECTION
// ==========================
function detectCategory(skillsText = "") {
  const text = skillsText.toLowerCase();

  const categories = {
    teaching: [
      "teacher",
      "teaching",
      "lesson",
      "classroom",
      "curriculum",
      "student",
      "pedagogy",
      "school",
      "education",
      "assessment",
      "smart board",
      "kahoot",
      "google classroom",
      "lms",
      "parent communication"
    ],

    fashion: [
      "fashion",
      "garment",
      "textile",
      "patternmaking",
      "draping",
      "mood board",
      "trend forecasting",
      "fabric",
      "styling",
      "sewing",
      "tech pack",
      "apparel"
    ],

    marketing: [
      "marketing",
      "seo",
      "social media",
      "branding",
      "sales",
      "advertising",
      "campaign",
      "customer",
      "digital marketing"
    ],

    management: [
      "hr",
      "management",
      "leadership",
      "team",
      "recruitment",
      "business",
      "administration",
      "operations"
    ],

    data: [
      "excel",
      "data analysis",
      "analytics",
      "power bi",
      "tableau",
      "sql",
      "reporting",
      "dashboard",
      "business insights",
      "data visualization"
    ],

    design: [
      "ui",
      "ux",
      "ui/ux",
      "figma",
      "wireframe",
      "prototype",
      "adobe xd",
      "photoshop",
      "illustrator",
      "graphic design"
    ],

    tech: [
      "javascript",
      "react",
      "node",
      "mongodb",
      "python",
      "sql",
      "java",
      "html",
      "css",
      "php",
      "programming",
      "software",
      "developer",
      "coding",
      "computer"
    ]
  };

  let bestCategory = "general";
  let highestScore = 0;

  for (const [category, keywords] of Object.entries(categories)) {

    let score = 0;

    keywords.forEach((keyword) => {
      if (text.includes(keyword)) {
        score++;
      }
    });

    if (score > highestScore) {
      highestScore = score;
      bestCategory = category;
    }
  }

  return bestCategory;
}

// ==========================
// MATCH JOBS
// ==========================
function matchJobs(
  userSkillsText = "",
  limit = 10
) {

  const userSkills =
    parseSkillList(userSkillsText);

  const category =
    detectCategory(userSkillsText);

  const scored =
    mockJobs.map((job) => {

      const jobSkills =
        job.requiredSkills.map(
          (s) => s.toLowerCase()
        );

      const matches =
        userSkills.filter(
          (skill) =>
            jobSkills.some(
              (js) =>
                js.includes(
                  skill.toLowerCase()
                ) ||
                skill
                  .toLowerCase()
                  .includes(js)
            )
        );

      let matchScore =
        Math.round(
          (
            matches.length /
            Math.max(
              jobSkills.length,
              1
            )
          ) * 100
        );

      // Category boost
      if (
        job.category &&
        job.category.toLowerCase() ===
          category
      ) {
        matchScore += 35;
      }

      // Skill gaps
      const missingSkills =
        jobSkills.filter(
          (js) =>
            !userSkills.some(
              (us) =>
                js.includes(
                  us.toLowerCase()
                ) ||
                us
                  .toLowerCase()
                  .includes(js)
            )
        );

      // Selection chance
      const selectionChance =
        Math.min(
          Math.round(
            matchScore * 0.85
          ),
          95
        );

      return {
        ...job,

        category,

        matchScore:
          matchScore > 100
            ? 100
            : matchScore,

        selectionChance,

        matchedSkills:
          matches,

        skillGaps:
          missingSkills.slice(
            0,
            5
          ),

        learningSuggestions:
          missingSkills
            .slice(0, 3)
            .map(
              (skill) =>
                `Learn ${skill}`
            )
      };
    });

  const results =
    scored
      .filter(
        (j) =>
          j.matchScore >= 10
      )

      .sort(
        (a, b) =>
          b.matchScore -
          a.matchScore
      )

      .slice(0, limit);

  return results;
}

module.exports = {
  matchJobs,
  mockJobs
};