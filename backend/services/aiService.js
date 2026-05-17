const { GoogleGenerativeAI } = require("@google/generative-ai");

let genAI = null;
const MODELS = [
  process.env.GEMINI_MODEL,
  "gemini-2.0-flash",
  "gemini-1.5-flash"
].filter(Boolean);

function getGenAI() {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
}

async function generateText(prompt) {
  const client = getGenAI();
  if (!client) {
    throw new Error("GEMINI_API_KEY not configured");
  }

  let lastError = null;
  for (const modelName of MODELS) {
    try {
      const model = client.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      if (text?.trim()) return text;
    } catch (err) {
      lastError = err;
      console.log(`Gemini model ${modelName} failed:`, err.message);
    }
  }
  throw lastError || new Error("AI request failed");
}

function extractJson(text) {
  if (!text) return null;
  const cleaned = text.replace(/```json|```/g, "").trim();
  const match = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

async function parseResumeWithAI(rawText) {
  try {
    const prompt = `Extract resume data from the text below. Return ONLY valid JSON (no markdown):
{
  "name": "",
  "email": "",
  "phone": "",
  "skills": "",
  "education": "",
  "experience": "",
  "summary": ""
}
Use plain strings for skills, education, experience.

Resume text:
${rawText.slice(0, 12000)}`;

    const text = await generateText(prompt);
    const parsed = extractJson(text);
    if (parsed) return parsed;
  } catch (err) {
    console.log("parseResumeWithAI fallback:", err.message);
  }

  return {
    name: rawText.split("\n")[0]?.trim() || "",
    email: (rawText.match(/[\w.-]+@[\w.-]+\.\w+/) || [])[0] || "",
    phone: (rawText.match(/\d{10}/) || [])[0] || "",
    skills: rawText.slice(0, 1500),
    education: rawText.slice(0, 1500),
    experience: rawText.slice(0, 1500),
    summary: ""
  };
}

async function getCareerSuggestions(profile) {
  const fallback = {
    careerPaths: [
      { title: "Full Stack Developer", reason: "Matches web development skills", matchPercent: 78 },
      { title: "Backend Developer (Node.js)", reason: "Strong server-side stack", matchPercent: 72 },
      { title: "Software Engineer", reason: "General MCA graduate role", matchPercent: 68 },
      { title: "QA Automation Engineer", reason: "Testing + programming overlap", matchPercent: 55 }
    ],
    skillsToLearn: [
      { skill: "Docker & CI/CD", reason: "Expected in most product companies" },
      { skill: "System Design basics", reason: "Common in technical interviews" },
      { skill: "Cloud (AWS/GCP)", reason: "Increases employability" },
      { skill: "Data Structures & Algorithms", reason: "Improves coding round performance" },
      { skill: "Communication & STAR method", reason: "Critical for HR rounds" }
    ]
  };

  try {
    const prompt = `You are a career counselor for Indian MCA graduates.
Suggest 4 career paths and 5 skills to learn. Return ONLY JSON:
{
  "careerPaths": [{"title":"","reason":"","matchPercent":0}],
  "skillsToLearn": [{"skill":"","reason":""}]
}

Profile:
Name: ${profile.name || ""}
Skills: ${profile.skills || ""}
Education: ${profile.education || ""}
Experience: ${profile.experience || ""}`;

    const text = await generateText(prompt);
    return extractJson(text) || fallback;
  } catch (err) {
    console.log("getCareerSuggestions fallback:", err.message);
    return fallback;
  }
}

async function getInterviewQuestions(jobTitle, company, skills) {
  const skillStr = typeof skills === "string" ? skills : "";
  const firstSkill = skillStr.split(",")[0]?.trim() || "your tech stack";

  const fallback = {
    technical: [
      { question: `Explain a project where you used ${firstSkill}.`, hint: "Use STAR: Situation, Task, Action, Result" },
      { question: "What is the difference between SQL and NoSQL databases?", hint: "Mention use cases for MongoDB vs MySQL" },
      { question: "How does authentication work in a MERN application?", hint: "Cover JWT, bcrypt, and session flow" },
      { question: "Describe REST API best practices you follow.", hint: "Status codes, versioning, validation" }
    ],
    hr: [
      { question: "Tell me about yourself.", hint: "2 minutes: education, skills, one project highlight" },
      { question: "Why do you want to join our company?", hint: "Research company values and products" },
      { question: "What are your strengths and weaknesses?", hint: "Be honest; show how you improve weaknesses" },
      { question: "Where do you see yourself in 3 years?", hint: "Align with growth in the role" }
    ],
    situational: [
      { question: "Describe a time you missed a deadline. What did you learn?", hint: "Focus on accountability and fixes" },
      { question: "How do you handle conflicting feedback from teammates?", hint: "Communication and compromise" },
      { question: "Tell me about a bug you could not solve quickly.", hint: "Debugging process and asking for help" },
      { question: "How do you prioritize tasks when everything is urgent?", hint: "Impact vs effort matrix" }
    ]
  };

  try {
    const prompt = `Generate interview prep for:
Role: ${jobTitle}
Company: ${company || "General"}
Candidate skills: ${skillStr}

Return ONLY JSON:
{
  "technical": [{"question":"","hint":""}],
  "hr": [{"question":"","hint":""}],
  "situational": [{"question":"","hint":""}]
}
Include 4 questions per category.`;

    const text = await generateText(prompt);
    return extractJson(text) || fallback;
  } catch (err) {
    console.log("getInterviewQuestions fallback:", err.message);
    return fallback;
  }
}

async function improveResume(resume) {
  const fallback = `IMPROVED RESUME (edit as needed)

SUMMARY
Motivated ${resume.name || "professional"} with skills in ${(resume.skills || "").slice(0, 120)}. Seeking opportunities to apply technical expertise and deliver measurable results.

SKILLS
${resume.skills || "Add your skills"}

EDUCATION
${resume.education || "Add your education"}

EXPERIENCE
${resume.experience || "Add your experience"}`;

  try {
    const prompt = `You are an ATS resume expert. Improve this resume with stronger action verbs and ATS keywords. Return plain text only.

Name: ${resume.name}
Skills: ${resume.skills}
Education: ${resume.education}
Experience: ${resume.experience}
Summary: ${resume.summary || ""}`;

    return await generateText(prompt);
  } catch (err) {
    console.log("improveResume fallback:", err.message);
    return fallback;
  }
}

async function chatReply(message, context = "") {
  const fallback =
    "I'm your career assistant. Add GEMINI_API_KEY in backend .env for full AI chat. Meanwhile: build a strong skills section, run ATS analysis, and review matched jobs.";

  try {
    const prompt = `You are ResumGeniusAI career chatbot. Answer briefly and helpfully (max 150 words).
User context: ${context}
User: ${message}`;

    return await generateText(prompt);
  } catch (err) {
    console.log("chatReply fallback:", err.message);
    return fallback;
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
