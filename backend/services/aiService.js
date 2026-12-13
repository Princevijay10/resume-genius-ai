const { GoogleGenerativeAI } = require("@google/generative-ai");

let genAI = null;

const MODELS = [
  process.env.GEMINI_MODEL || "gemini-2.5-flash",
  "gemini-2.0-flash",
];

function getGenAI() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY missing in .env");
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
}

async function generateText(prompt) {
  const client = getGenAI();
  let lastError = null;

  for (const modelName of MODELS) {
    try {
      const model = client.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      if (text?.trim()) return text;
    } catch (err) {
      lastError = err;
      console.log(`${modelName} failed:`, err.message);
    }
  }
  throw lastError || new Error("Gemini failed");
}

function extractJson(text) {
  try {
    const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1) return null;
    return JSON.parse(cleaned.substring(start, end + 1));
  } catch (err) {
    console.log("JSON parse failed", err.message);
    return null;
  }
}

function splitSkills(skills = "") {
  if (Array.isArray(skills)) {
    return skills.map((s) => String(s).trim()).filter(Boolean);
  }
  return String(skills)
    .split(/[,|\n]/)
    .map((skill) => skill.trim())
    .filter(Boolean);
}

// ==========================
// RESUME PARSE
// ==========================
async function parseResumeWithAI(rawText) {
  try {
    const prompt = `
Extract resume information.
Return ONLY JSON:
{
  "name":"",
  "email":"",
  "phone":"",
  "summary":"",
  "skills":"",
  "education":"",
  "experience":""
}

Resume:
${rawText.slice(0, 12000)}
`;
    const text = await generateText(prompt);
    const parsed = extractJson(text);
    if (parsed) return parsed;
    throw new Error("Resume parse failed");
  } catch (err) {
    console.log("Resume parser fallback", err.message);
    return {
      name: "",
      email: "",
      phone: "",
      summary: "",
      skills: rawText.slice(0, 1000),
      education: "",
      experience: "",
    };
  }
}

// ==========================
// PERSONALIZED CAREER AI + 90-DAY ROADMAP
// ==========================
async function getCareerSuggestions(profile) {
  const skillsArr = splitSkills(profile.skills);
  const skillsStr = skillsArr.join(", ");
  const targetRole = profile.jobTitle || "";
  const educationStr =
    typeof profile.education === "string"
      ? profile.education
      : JSON.stringify(profile.education || "");
  const experienceStr =
    typeof profile.experience === "string"
      ? profile.experience
      : JSON.stringify(profile.experience || "");
  const projectsStr =
    typeof profile.projects === "string"
      ? profile.projects
      : JSON.stringify(profile.projects || "");

  try {
    const prompt = `
You are a senior career strategist. Analyze this candidate's actual resume and generate 4 personalized career tracks, each with a custom 3-phase 90-day action roadmap tailored specifically to their skills, projects, education, and target role.

Candidate Profile:
Name: ${profile.name || "Candidate"}
Target Role: ${targetRole || "Not specified"}
Skills: ${skillsStr || "Not specified"}
Education: ${educationStr}
Experience: ${experienceStr}
Projects: ${projectsStr}

Return ONLY valid JSON:
{
  "careerPaths": [
    {
      "title": "Exact Role Title tailored to user",
      "reason": "Specific reason referencing user's actual skills/projects",
      "matchPercent": 92,
      "salaryRange": "₹5.0L – ₹9.5L / year",
      "roadmap": [
        {
          "phase": "Phase 1 (Days 1–30): Foundation & Skill Depth",
          "tasks": ["Concrete actionable task 1", "Concrete actionable task 2", "Concrete actionable task 3"]
        },
        {
          "phase": "Phase 2 (Days 31–60): Real Projects & Architecture",
          "tasks": ["Concrete task 1", "Concrete task 2", "Concrete task 3"]
        },
        {
          "phase": "Phase 3 (Days 61–90): Portfolio, ATS & Interviews",
          "tasks": ["Concrete task 1", "Concrete task 2", "Concrete task 3"]
        }
      ]
    }
  ],
  "skillsToLearn": [
    {
      "skill": "Missing high-value skill",
      "reason": "Why it boosts their specific profile"
    }
  ]
}
`;
    const text = await generateText(prompt);
    const parsed = extractJson(text);
    if (parsed && Array.isArray(parsed.careerPaths) && parsed.careerPaths.length > 0) {
      return parsed;
    }
    throw new Error("Career parse failed");
  } catch (err) {
    console.log("Career AI fallback", err.message);

    const lower = `${targetRole} ${skillsStr} ${experienceStr} ${projectsStr}`.toLowerCase();
    const hasPHP = /php|mysql|wordpress|laravel/.test(lower);
    const hasMERN = /react|node|express|mongodb|javascript/.test(lower);
    const hasPythonAI = /python|ai|machine learning|data|sql/.test(lower);
    const hasTeaching = /teaching|teacher|instructor|computer center|education|rs-cit/.test(lower);

    const paths = [];

    if (hasMERN || hasPHP || !lower.trim()) {
      paths.push({
        title: targetRole || (hasMERN ? "Full Stack Web Developer (MERN)" : "Full Stack Web Developer"),
        reason: `Directly aligned with your stack (${skillsArr.slice(0, 5).join(", ") || "HTML, CSS, JavaScript, Databases"}).`,
        matchPercent: 93,
        salaryRange: "₹5.5L – ₹10.5L / year",
        roadmap: [
          {
            phase: "Phase 1 (Days 1–30): Production API & Auth Mastery",
            tasks: [
              `Deepen core mastery in ${skillsArr.slice(0, 3).join(", ") || "React, Node.js, and SQL/NoSQL"}`,
              "Implement role-based JWT authentication, rate limiting, and input validation",
              "Write clean modular REST APIs with proper error handling",
            ],
          },
          {
            phase: "Phase 2 (Days 31–60): Database Optimization & Deployment",
            tasks: [
              "Optimize database queries, indexing, and schema relations",
              "Deploy full-stack projects with custom domain, SSL, and environment security",
              "Add automated testing and GitHub CI/CD workflows",
            ],
          },
          {
            phase: "Phase 3 (Days 61–90): Quantified Portfolio & Hiring Sprint",
            tasks: [
              "Add measurable metrics (users served, speed gains) to your resume projects",
              "Publish live GitHub repositories with architecture READMEs",
              "Complete 15 targeted technical + system design mock interviews",
            ],
          },
        ],
      });
    }

    if (hasPHP) {
      paths.push({
        title: "PHP & MySQL Backend / Portal Developer",
        reason: "Strong match with your PHP, MySQL, and institutional/client web portal experience.",
        matchPercent: 90,
        salaryRange: "₹4.0L – ₹7.5L / year",
        roadmap: [
          {
            phase: "Phase 1 (Days 1–30): Modern PHP & Security Hardening",
            tasks: [
              "Refactor SQL queries to prepared statements (PDO/MySQLi) against SQL injection",
              "Standardize CSRF tokens, password hashing, and session security",
              "Learn Laravel MVC fundamentals and Eloquent ORM",
            ],
          },
          {
            phase: "Phase 2 (Days 31–60): Admin Dashboards & Payment/API Integrations",
            tasks: [
              "Build multi-role admin/client workflows and CSV/PDF reporting",
              "Integrate REST APIs, webhooks, and automated email notifications",
              "Optimize cPanel/Hostinger server performance and database backups",
            ],
          },
          {
            phase: "Phase 3 (Days 61–90): Freelance & Enterprise Positioning",
            tasks: [
              "Document live client portals with before/after performance results",
              "Target PHP/Laravel product companies and digital agencies",
              "Prepare database schema and security architecture case studies",
            ],
          },
        ],
      });
    }

    if (hasPythonAI || hasMERN) {
      paths.push({
        title: "AI Application & Automation Developer",
        reason: "Combines web development with LLM APIs, document parsing, and intelligent workflows.",
        matchPercent: 85,
        salaryRange: "₹6.5L – ₹12.5L / year",
        roadmap: [
          {
            phase: "Phase 1 (Days 1–30): LLM Integration & Structured Outputs",
            tasks: [
              "Build reliable Gemini/OpenAI JSON extraction and prompt pipelines",
              "Handle PDF/DOCX/OCR document parsing with strict file validation",
              "Implement fallback models and latency optimization",
            ],
          },
          {
            phase: "Phase 2 (Days 31–60): SaaS Features & Usage Analytics",
            tasks: [
              "Add user credit tracking, usage logs, and admin analytics",
              "Build responsive AI chat and real-time streaming interfaces",
              "Test edge cases and prompt-injection safeguards",
            ],
          },
          {
            phase: "Phase 3 (Days 61–90): Product Launch & AI Role Targeting",
            tasks: [
              "Showcase live AI SaaS metrics on LinkedIn and GitHub",
              "Apply to AI Product Engineer & Full-Stack AI startups",
              "Practice explaining AI system trade-offs in interviews",
            ],
          },
        ],
      });
    }

    if (hasTeaching) {
      paths.push({
        title: "Technical Trainer / Computer Science Instructor",
        reason: "Leverages your hands-on teaching and curriculum delivery experience.",
        matchPercent: 88,
        salaryRange: "₹4.2L – ₹8.0L / year",
        roadmap: [
          {
            phase: "Phase 1 (Days 1–30): Structured Lab Curriculum",
            tasks: [
              "Build hands-on coding assignments for Web Dev, SQL, and AI tools",
              "Create bilingual (Hindi + English) quick-reference study guides",
              "Track student project completion milestones",
            ],
          },
          {
            phase: "Phase 2 (Days 31–60): EdTech & Digital Content",
            tasks: [
              "Record concise tutorial modules and live project walkthroughs",
              "Conduct mock interviews and resume reviews for trainees",
              "Earn recognized cloud or teaching certifications",
            ],
          },
          {
            phase: "Phase 3 (Days 61–90): Senior EdTech / Corporate Trainer Roles",
            tasks: [
              "Highlight student placement and pass-rate numbers on your resume",
              "Apply to EdTech platforms, bootcamps, and corporate L&D teams",
              "Deliver a 15-minute live technical demo session",
            ],
          },
        ],
      });
    }

    return {
      careerPaths: paths.slice(0, 4),
      skillsToLearn: [
        {
          skill: "Docker & Cloud CI/CD",
          reason: "Bridges local development with production DevOps expectations.",
        },
        {
          skill: "System Design & Caching (Redis)",
          reason: "Essential for scaling backend APIs and clearing senior technical rounds.",
        },
        {
          skill: "Quantified Resume Storytelling",
          reason: "Translates technical features into measurable business impact.",
        },
      ],
    };
  }
}

// ==========================
// INTERVIEW AI (RESUME-AWARE)
// ==========================
function getInterviewTip(question = "") {
  const q = question.toLowerCase();
  if (q.includes("yourself") || q.includes("strength") || q.includes("weakness")) {
    return "Keep your answer concise, confident, and tied to your projects.";
  }
  if (q.includes("deadline") || q.includes("challenge") || q.includes("problem") || q.includes("conflict")) {
    return "Use the STAR method (Situation, Task, Action, Result) with real numbers.";
  }
  if (q.includes("technical") || q.includes("tools") || q.includes("project") || q.includes("architecture")) {
    return "Walk through architecture choices, trade-offs, and debugging steps from your resume.";
  }
  return "Answer with a specific example from your resume projects or work experience.";
}

async function getInterviewQuestions(jobTitle, company, skills, experience = "", projects = "") {
  const skillsArr = splitSkills(skills);
  const skillsStr = skillsArr.join(", ");

  try {
    const prompt = `
You are a senior technical & HR interviewer hiring for "${jobTitle}"${company ? ` at "${company}"` : ""}.

Candidate's Resume Context:
- Skills: ${skillsStr || "General role skills"}
- Experience: ${typeof experience === "string" ? experience : JSON.stringify(experience)}
- Projects: ${typeof projects === "string" ? projects : JSON.stringify(projects)}

Generate highly specific, realistic interview questions tailored to this exact role and the candidate's actual skills/projects.
Generate 5 questions in EACH category ("technical", "hr", "situational").

Return ONLY valid JSON:
{
  "technical": [{ "question": "", "answer": "", "interviewTip": "" }],
  "hr": [{ "question": "", "answer": "", "interviewTip": "" }],
  "situational": [{ "question": "", "answer": "", "interviewTip": "" }]
}
`;
    const text = await generateText(prompt);
    const parsed = extractJson(text);

    if (parsed && Array.isArray(parsed.technical) && parsed.technical.length >= 3) {
      return parsed;
    }
    throw new Error("AI parsing failed");
  } catch (err) {
    console.log("Interview AI fallback:", err.message);

    const topSkills = skillsArr.length > 0 ? skillsArr : ["your core stack"];
    const s1 = topSkills[0];
    const s2 = topSkills[1] || topSkills[0];
    const s3 = topSkills[2] || topSkills[0];

    return {
      technical: [
        {
          question: `In a ${jobTitle} role, how have you used ${s1} and ${s2} together in a real project?`,
          answer: `Explain the architecture, data flow between ${s1} and ${s2}, and how you handled edge cases or errors.`,
          interviewTip: getInterviewTip("project architecture"),
        },
        {
          question: `What are the most common performance bottlenecks in ${s1}, and how do you optimize them?`,
          answer: `Discuss profiling, reducing redundant operations/queries, caching, and measurable speed improvements.`,
          interviewTip: getInterviewTip("technical optimization"),
        },
        {
          question: `How do you secure authentication, user inputs, and sensitive data when working with ${s2} and ${s3}?`,
          answer: `Cover input validation, parameterized queries/sanitization, token expiration, and role-based access control.`,
          interviewTip: getInterviewTip("technical security"),
        },
        {
          question: `Walk through the most challenging bug you fixed while building one of your ${jobTitle} projects.`,
          answer: `Describe how you reproduced the issue, inspected logs/network payloads, isolated the root cause, and verified the fix.`,
          interviewTip: getInterviewTip("problem challenge"),
        },
        {
          question: `How do you structure your codebase and Git workflow so another ${jobTitle} can maintain it easily?`,
          answer: `Explain modular folder structure, reusable components/services, environment variables, and clean commit history.`,
          interviewTip: getInterviewTip("technical tools"),
        },
      ],
      hr: [
        {
          question: `Tell me about yourself and what draws you to this ${jobTitle} opportunity${company ? ` at ${company}` : ""}.`,
          answer: `Summarize your education, hands-on skills (${topSkills.slice(0, 4).join(", ")}), key projects, and value you bring.`,
          interviewTip: getInterviewTip("yourself"),
        },
        {
          question: `Which project on your resume are you most proud of, and what was your exact contribution?`,
          answer: `Highlight the problem solved, tech stack used, your end-to-end ownership, and concrete outcomes.`,
          interviewTip: getInterviewTip("project"),
        },
        {
          question: `How do you keep your ${topSkills.slice(0, 3).join(", ")} skills up to date with industry changes?`,
          answer: `Mention building side projects, reading official docs, debugging real issues, and continuous practice.`,
          interviewTip: getInterviewTip("strength"),
        },
        {
          question: `Why should we hire you over other candidates applying for ${jobTitle}?`,
          answer: `Connect your proven execution speed, full-stack problem solving, and ability to ship working features.`,
          interviewTip: getInterviewTip("yourself"),
        },
        {
          question: `Where do you see your career progressing over the next 2–3 years as a ${jobTitle}?`,
          answer: `Focus on mastering scalable system design, taking ownership of core modules, and mentoring juniors.`,
          interviewTip: getInterviewTip("yourself"),
        },
      ],
      situational: [
        {
          question: `Suppose a critical feature breaks right before a client or release deadline. How do you handle it?`,
          answer: `Assess severity, communicate status immediately, roll back or patch the root cause safely, and add regression checks.`,
          interviewTip: getInterviewTip("deadline challenge"),
        },
        {
          question: `If a stakeholder asks for a complex change halfway through development, how do you respond?`,
          answer: `Clarify requirements, evaluate timeline/architecture impact, propose phased delivery, and document the agreed scope.`,
          interviewTip: getInterviewTip("problem"),
        },
        {
          question: `How do you debug an issue when an API or database works locally but fails in production?`,
          answer: `Compare environment variables, CORS/network rules, database connection strings, and server logs step by step.`,
          interviewTip: getInterviewTip("problem"),
        },
        {
          question: `Tell me about a time you had to learn an unfamiliar tool or library quickly to finish a task.`,
          answer: `Explain how you read documentation, built a small proof-of-concept, and integrated it cleanly on schedule.`,
          interviewTip: getInterviewTip("challenge"),
        },
        {
          question: `How do you prioritize tasks when juggling multiple deadlines or bug fixes at once?`,
          answer: `Rank by user/business impact and dependencies, block focused execution time, and share clear progress updates.`,
          interviewTip: getInterviewTip("deadline"),
        },
      ],
    };
  }
}

// ==========================
// IMPROVE RESUME
// ==========================
async function improveResume(resume) {
  try {
    const prompt = `
Improve this resume for ATS.
Add better summary, better wording, strong ATS keywords.
Return plain text only.

Resume:
Name: ${resume.fullName || resume.name || ""}
Skills: ${Array.isArray(resume.skills) ? resume.skills.join(", ") : resume.skills || ""}
Education: ${typeof resume.education === "string" ? resume.education : JSON.stringify(resume.education || "")}
Experience: ${typeof resume.experience === "string" ? resume.experience : JSON.stringify(resume.experience || "")}
Summary: ${resume.summary || ""}
`;
    return await generateText(prompt);
  } catch (err) {
    console.log("Improve resume failed", err.message);
    return "Resume improvement failed.";
  }
}

// ==========================
// CHAT BOT
// ==========================
async function chatReply(message, context = "") {
  try {
    const prompt = `
You are ResumeGeniusAI career assistant.
Context: ${context}
User message: ${message}
Answer concisely and practically.
`;
    return await generateText(prompt);
  } catch (err) {
    console.log("Chat AI failed", err.message);
    return "AI assistant is temporarily busy. Please try again in a moment.";
  }
}

module.exports = {
  parseResumeWithAI,
  getCareerSuggestions,
  getInterviewQuestions,
  improveResume,
  chatReply,
  generateText,
};