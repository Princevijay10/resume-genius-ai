const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

function getToken() {
  return localStorage.getItem("rg_token") || localStorage.getItem("token") || "";
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.body instanceof FormData
      ? {}
      : { "Content-Type": "application/json" }),
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export const api = {
  signup: (body) =>
    request("/auth/signup", { method: "POST", body: JSON.stringify(body) }),

  login: (body) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(body) }),

  googleLogin: (credential) =>
    request("/auth/google-login", {
      method: "POST",
      body: JSON.stringify({ credential }),
    }),

  changeAuthPassword: (body) =>
    request("/auth/change-password", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getDashboard: () => request("/dashboard"),

  saveResume: (body) =>
    request("/resume/save", { method: "POST", body: JSON.stringify(body) }),

  updateResume: (id, body) =>
    request(`/resume/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  getMyResumes: () => request("/resume/my-resumes"),

  getResumeStats: () => request("/resume/stats"),

  deleteResume: (id) =>
    request(`/resume/delete/${id}`, { method: "DELETE" }),

  getProfile: () => request("/user/profile"),

  updateProfile: (body) =>
    request("/user/profile", { method: "PUT", body: JSON.stringify(body) }),

  changePassword: (body) =>
    request("/user/change-password", {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  chat: (body) =>
    request("/ai/chat", { method: "POST", body: JSON.stringify(body) }),

  analyzeATS: (body) =>
    request("/ats/analyze", { method: "POST", body: JSON.stringify(body) }),

  uploadResume: (file) => {
    const formData = new FormData();
    formData.append("resume", file);
    return request("/upload/resume", { method: "POST", body: formData });
  },

  parseResumeAI: (rawText) =>
    request("/ai/parse-resume", {
      method: "POST",
      body: JSON.stringify({ rawText }),
    }),

  improveResume: (body) =>
    request("/ai/improve-resume", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  improveATS: (body) =>
    request("/ai/improve-ats", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getCareerSuggestions: (body) =>
    request("/ai/career-suggestions", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getInterviewQuestions: (body) =>
    request("/ai/interview-questions", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  matchJobs: (body) =>
    request("/jobs/match", { method: "POST", body: JSON.stringify(body) }),

  getAdminStats: () => request("/admin/stats"),

  getAdminUsers: () => request("/admin/users"),

  getAdminResumes: () => request("/admin/resumes"),

  deleteAdminUser: (id) =>
    request(`/admin/users/${id}`, { method: "DELETE" }),
};

export default api;