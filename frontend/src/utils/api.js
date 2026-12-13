import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
});

API.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("rg_token") || localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const loginUser = (data) => API.post("/auth/login", data);
export const registerUser = (data) => API.post("/auth/signup", data);
export const fetchCloudResumes = () => API.get("/resume/my-resumes");
export const saveCloudResume = (resumeData) =>
  resumeData._id
    ? API.put(`/resume/update/${resumeData._id}`, resumeData)
    : API.post("/resume/save", resumeData);
export const deleteCloudResume = (id) =>
  API.delete(`/resume/delete/${id}`);
export const parseResumeOnServer = (file) => {
  const formData = new FormData();
  formData.append("resume", file);
  return API.post("/upload/resume", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export default API;