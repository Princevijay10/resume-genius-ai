const { GoogleGenerativeAI } = require("@google/generative-ai");

let genAI = null;

const MODELS = [
  process.env.GEMINI_MODEL || "gemini-2.0-flash",
  "gemini-1.5-flash"
];

function getGenAI() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY missing in .env");
  }

  if (!genAI) {
    genAI = new GoogleGenerativeAI(
      process.env.GEMINI_API_KEY
    );
  }

  return genAI;
}

async function generateText(prompt) {
  const client = getGenAI();

  let lastError = null;

  for (const modelName of MODELS) {
    try {
      const model =
        client.getGenerativeModel({
          model: modelName
        });

      const result =
        await model.generateContent(prompt);

      const response =
        await result.response;

      const text = response.text();

      if (text?.trim()) {
        return text;
      }
    } catch (err) {
      lastError = err;

      console.log(
        `${modelName} failed:`,
        err.message
      );
    }
  }

  throw (
    lastError ||
    new Error("Gemini failed")
  );
}

function extractJson(text) {
  try {
    const cleaned = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const start =
      cleaned.indexOf("{");

    const end =
      cleaned.lastIndexOf("}");

    if (start === -1 || end === -1) {
      return null;
    }

    const jsonText =
      cleaned.substring(
        start,
        end + 1
      );

    return JSON.parse(jsonText);
  } catch (err) {
    console.log(
      "JSON parse failed",
      err.message
    );

    return null;
  }
}

function splitSkills(skills = "") {
  return String(skills)
    .split(/[,|\n]/)
    .map((skill) => skill.trim())
    .filter(Boolean);
}

// ==========================
// RESUME PARSE
// ==========================

async function parseResumeWithAI(
  rawText
) {
  try {
    const prompt = `
Extract resume information.

Return ONLY JSON.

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

    const text =
      await generateText(prompt);

    const parsed =
      extractJson(text);

    if (parsed) {
      return parsed;
    }

    throw new Error(
      "Resume parse failed"
    );
  } catch (err) {
    console.log(
      "Resume parser fallback",
      err.message
    );

    return {
      name: "",
      email: "",
      phone: "",
      summary: "",
      skills: rawText.slice(
        0,
        1000
      ),
      education: "",
      experience: ""
    };
  }
}

// ==========================
// CAREER AI
// ==========================

async function getCareerSuggestions(
  profile
) {
  try {
    const prompt = `
You are an expert career counselor.

Suggest best career paths.

Profile:

Name:
${profile.name || ""}

Skills:
${profile.skills || ""}

Education:
${profile.education || ""}

Experience:
${profile.experience || ""}

Return ONLY JSON:

{
"careerPaths":[
{
"title":"",
"reason":"",
"matchPercent":0
}
],
"skillsToLearn":[
{
"skill":"",
"reason":""
}
]
}
`;

    const text =
      await generateText(prompt);

    const parsed =
      extractJson(text);

    if (parsed) {
      return parsed;
    }

    throw new Error(
      "Career parse failed"
    );
  } catch (err) {
    console.log(
      "Career AI fallback",
      err.message
    );

    const skills = splitSkills(profile.skills);
    const lower = `${profile.skills || ""} ${profile.experience || ""}`.toLowerCase();
    const isTech = /react|node|javascript|python|java|mongodb|sql|html|css|developer|software/.test(lower);
    const isTeaching = /teaching|teacher|student|school|education|classroom/.test(lower);
    const isMarketing = /marketing|sales|seo|social|campaign|branding/.test(lower);

    const primaryCareer = isTeaching
      ? "Teacher / Academic Coordinator"
      : isMarketing
      ? "Digital Marketing Executive"
      : isTech
      ? "Software Developer"
      : "Operations Executive";

    return {
      careerPaths: [
        {
          title: primaryCareer,
          reason: `Good fit based on your skills${skills.length ? `: ${skills.slice(0, 4).join(", ")}` : ""}.`,
          matchPercent: 82
        },
        {
          title: isTech ? "Full Stack Developer" : "Career Development Associate",
          reason: "Matches your current profile and can grow with focused portfolio work.",
          matchPercent: 74
        },
        {
          title: "Resume and Interview Ready Role",
          reason: "A practical next step after improving ATS keywords and measurable achievements.",
          matchPercent: 68
        }
      ],
      skillsToLearn: [
        {
          skill: isTech ? "Git, APIs and deployment" : "Communication and documentation",
          reason: "Improves job readiness and practical workplace performance."
        },
        {
          skill: isMarketing ? "Analytics and campaign reporting" : "Excel and reporting",
          reason: "Helps you show measurable impact to recruiters."
        },
        {
          skill: "Interview storytelling",
          reason: "Makes your experience easier for hiring teams to understand."
        }
      ]
    };
  }
}

// ==========================
// INTERVIEW AI
// ==========================

function getInterviewTip(question = "") {
  const q = question.toLowerCase();

  if (
    q.includes("yourself") ||
    q.includes("strength") ||
    q.includes("weakness")
  ) {
    return "Keep your answer short, confident and role-focused.";
  }

  if (
    q.includes("deadline") ||
    q.includes("challenge") ||
    q.includes("problem") ||
    q.includes("conflict")
  ) {
    return "Use STAR method (Situation, Task, Action, Result).";
  }

  if (
    q.includes("technical") ||
    q.includes("tools") ||
    q.includes("software")
  ) {
    return "Explain with real examples and practical experience.";
  }

  if (
    q.includes("team") ||
    q.includes("leadership")
  ) {
    return "Show communication and teamwork examples.";
  }

  if (
    q.includes("sales") ||
    q.includes("marketing")
  ) {
    return "Use measurable results and achievements.";
  }

  return "Answer confidently with practical examples.";
}

async function getInterviewQuestions(
  jobTitle,
  company,
  skills
) {
  try {
    const prompt = `
You are a professional interviewer.

Generate interview questions according to:

Job Role: ${jobTitle}
Company: ${company || "General Company"}
Skills: ${skills || ""}

IMPORTANT RULES:

1. Questions MUST match the JOB ROLE.
2. Questions MUST match the SKILLS.
3. Company-specific questions if possible.
4. NO software developer questions for non-tech jobs.
5. Include REAL interview questions.
6. Include SHORT professional answers.
7. Generate MINIMUM 5 QUESTIONS in EACH category.

Return ONLY valid JSON.

{
  "technical": [
    {
      "question": "",
      "answer": ""
    }
  ],
  "hr": [
    {
      "question": "",
      "answer": ""
    }
  ],
  "situational": [
    {
      "question": "",
      "answer": ""
    }
  ]
}
`;

    const text =
      await generateText(prompt);

    console.log(
      "INTERVIEW AI RESPONSE:",
      text
    );

    const parsed =
      extractJson(text);

    if (parsed) {

      // Ensure minimum 5 questions
      while (
        parsed.technical?.length < 5
      ) {
        parsed.technical.push({
          question:
            "Tell us about your experience related to this role.",
          answer:
            "Discuss practical experience, projects and achievements.",
          interviewTip: getInterviewTip(
            "Tell us about your experience related to this role."
          )
        });
      }

      while (
        parsed.hr?.length < 5
      ) {
        parsed.hr.push({
          question:
            "Why should we hire you?",
          answer:
            "Highlight your strengths and suitability for the role.",
          interviewTip: getInterviewTip(
            "Why should we hire you?"
          )
        });
      }

      while (
        parsed.situational?.length < 5
      ) {
        parsed.situational.push({
          question:
            "How do you manage work pressure?",
          answer:
            "Stay calm, prioritize work and solve problems step by step.",
          interviewTip: getInterviewTip(
            "How do you manage work pressure?"
          )
        });
      }

      return parsed;
    }

    throw new Error(
      "AI parsing failed"
    );

  } catch (err) {

    console.log(
      "Interview AI error:",
      err.message
    );

    return {
      technical: [
        {
          question:
            `How would you apply ${skills} in a ${jobTitle} role?`,
          answer:
            "Explain practical usage of your skills."
        },
        {
          question:
            `What technical knowledge is required for ${jobTitle}?`,
          answer:
            "Discuss role-specific knowledge."
        },
        {
          question:
            `How do you solve challenges in ${jobTitle}?`,
          answer:
            "Explain problem-solving approach."
        },
        {
          question:
            `Describe tools used in ${jobTitle}.`,
          answer:
            "Mention industry-relevant tools."
        },
        {
          question:
            `How would you improve performance in this role?`,
          answer:
            "Focus on strategy and efficiency."
        }
      ],

      hr: [
        {
          question:
            "Tell me about yourself.",
          answer:
            "Introduce yourself professionally.",
          interviewTip: getInterviewTip(
            "Tell me about yourself."
          )
        },
        {
          question:
            "Why do you want this job?",
          answer:
            "Explain motivation and interest."
        },
        {
          question:
            "Why should we hire you?",
          answer:
            "Show strengths relevant to role."
        },
        {
          question:
            "What are your strengths?",
          answer:
            "Mention job-related strengths."
        },
        {
          question:
            "Where do you see yourself in 5 years?",
          answer:
            "Discuss career goals."
        }
      ],

      situational: [
        {
          question:
            "How do you handle pressure?",
          answer:
            "Prioritize and stay calm."
        },
        {
          question:
            "How do you handle conflict in a team?",
          answer:
            "Communicate professionally."
        },
        {
          question:
            "How would you solve a difficult problem?",
          answer:
            "Analyze and take step-by-step action."
        },
        {
          question:
            "What would you do if you miss a deadline?",
          answer:
            "Communicate early and recover fast."
        },
        {
          question:
            "How do you prioritize urgent tasks?",
          answer:
            "Use importance and deadlines."
        }
      ]
    };
  }
}
// ==========================
// IMPROVE RESUME
// ==========================

async function improveResume(
  resume
) {
  try {
    const prompt = `
Improve this resume for ATS.

Add better summary,
better wording,
strong ATS keywords.

Return plain text only.

Resume:

Name:
${resume.name || ""}

Skills:
${resume.skills || ""}

Education:
${resume.education || ""}

Experience:
${resume.experience || ""}

Summary:
${resume.summary || ""}
`;

    return await generateText(
      prompt
    );
  } catch (err) {
    console.log(
      "Improve resume failed",
      err.message
    );

    return "Resume improvement failed.";
  }
}

// ==========================
// CHAT BOT
// ==========================

async function chatReply(
  message,
  context = ""
) {
  try {
    const prompt = `
You are ResumeGeniusAI career assistant.

Context:
${context}

User message:
${message}

Answer briefly.
`;

    return await generateText(
      prompt
    );
  } catch (err) {
    console.log(
      "Chat AI failed",
      err.message
    );

    return "AI assistant unavailable.";
  }
}

module.exports = {
  parseResumeWithAI,
  getCareerSuggestions,
  getInterviewQuestions,
  improveResume,
  chatReply,
  generateText
};
