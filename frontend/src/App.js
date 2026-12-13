import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import ChatBot from "./components/ChatBot";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import ResumeBuilder from "./pages/ResumeBuilder";
import MyResumes from "./pages/MyResumes";
import Templates from "./pages/Templates";
import ATSScore from "./pages/ATSScore";
import JobResults from "./pages/JobResults";
import CareerSuggestions from "./pages/CareerSuggestions";
import InterviewPrep from "./pages/InterviewPrep";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import AdminPanel from "./pages/AdminPanel";

const ComingNextPlaceholder = ({ title }) => (
  <div style={{ padding: "24px", background: "var(--bg-card)", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
    <h2>{title}</h2>
    <p style={{ color: "var(--text-muted)", marginTop: "8px" }}>
      Module scheduled in upcoming rebuild step.
    </p>
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Protected Workspace Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Layout><Dashboard /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/resume-builder"
              element={
                <ProtectedRoute>
                  <Layout><ResumeBuilder /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-resumes"
              element={
                <ProtectedRoute>
                  <Layout><MyResumes /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/templates"
              element={
                <ProtectedRoute>
                  <Layout><Templates /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/ats-score"
              element={
                <ProtectedRoute>
                  <Layout><ATSScore /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/jobs"
              element={
                <ProtectedRoute>
                  <Layout><JobResults /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/career"
              element={
                <ProtectedRoute>
                  <Layout><CareerSuggestions /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/interview-prep"
              element={
                <ProtectedRoute>
                  <Layout><InterviewPrep /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/referrals"
              element={
                <ProtectedRoute>
                  <Layout><ComingNextPlaceholder title="Refer & Earn" /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Layout><Profile /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Layout><ComingNextPlaceholder title="Workspace Settings" /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <Layout><Notifications /></Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <Layout><AdminPanel /></Layout>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <ChatBot />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;