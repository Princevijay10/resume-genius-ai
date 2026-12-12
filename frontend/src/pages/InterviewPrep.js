import { useState } from "react";
import { useLocation } from "react-router-dom";
import Layout from "../components/Layout";
import InterviewQCard from "../components/InterviewQCard";
import api from "../services/api";

function InterviewPrep() {
  const location = useLocation();
  const prefill = location.state || {};

  const [form, setForm] = useState({
    jobTitle: prefill.jobTitle || "",
    company: prefill.company || "",
    skills: prefill.skills || ""
  });
  const [questions, setQuestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async (e) => {
    e.preventDefault();
    if (!form.jobTitle.trim()) {
      setError("Job title is required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await api.getInterviewQuestions(form);
      setQuestions(data.questions);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout
      title="Interview Preparation"
      subtitle="AI-generated questions aligned with your target role"
    >
      <form className="card form-card" onSubmit={generate}>
        <input
          placeholder="Job title (e.g. Full Stack Developer)"
          value={form.jobTitle}
          onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
          required
        />
        <input
          placeholder="Company (optional)"
          value={form.company}
          onChange={(e) => setForm({ ...form, company: e.target.value })}
        />
        <textarea
          placeholder="Your relevant skills"
          value={form.skills}
          onChange={(e) => setForm({ ...form, skills: e.target.value })}
          rows={3}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Generating questions..." : "Generate Questions"}
        </button>
      </form>

      {error && <p className="error-msg">{error}</p>}
      {loading && <p className="loading-msg">This may take a few seconds...</p>}

      <InterviewQCard questions={questions} />
    </Layout>
  );
}

export default InterviewPrep;
