import React, { useState, useMemo } from "react";
import { FiMic, FiZap, FiCheckCircle, FiRefreshCw } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";

const QUESTION_BANK = {
  React: [
    "How do you prevent unnecessary re-renders in a large React dashboard?",
    "Explain the difference between useMemo, useCallback, and React.memo with a real project example.",
    "How do you handle client-side file parsing or heavy operations without freezing the React UI?",
  ],
  "Node.js": [
    "How does the Node.js event loop handle concurrent API requests, and when would you offload work?",
    "Explain how you secure file uploads and REST endpoints against malicious payloads.",
    "How do you structure error handling and JWT authentication in an Express.js application?",
  ],
  Database: [
    "When would you choose MySQL/PostgreSQL over MongoDB, and how do indexes speed up queries?",
    "How do you design schemas for user resumes, versions, and audit logs?",
  ],
  PHP: [
    "How do you prevent SQL injection and XSS attacks in a PHP & MySQL web portal?",
    "Explain session management and role-based access control (Admin vs Student/Client) in PHP.",
  ],
  Behavioral: [
    "Walk me through your most complex project—what architecture decisions did you make and why?",
    "Tell me about a production bug or deployment failure you debugged under time pressure.",
  ],
};

const InterviewPrep = () => {
  const { showToast } = useTheme();
  const [category, setCategory] = useState("React");
  const [qIndex, setQIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);

  const userSkills = useMemo(() => {
    try {
      const draft = JSON.parse(localStorage.getItem("rg_draft_resume") || "null");
      return Array.isArray(draft?.skills) ? draft.skills : [];
    } catch {
      return [];
    }
  }, []);

  const questions = QUESTION_BANK[category] || QUESTION_BANK.React;
  const currentQuestion = questions[qIndex % questions.length];

  const evaluateAnswer = (e) => {
    e.preventDefault();
    const words = answer.trim().split(/\s+/).filter(Boolean).length;
    if (words < 10) {
      showToast("Write at least 2–3 sentences to get an AI evaluation.");
      return;
    }

    let score = 55;
    const tips = [];
    if (words >= 35) {
      score += 18;
      tips.push("Strong explanation depth and clear structure.");
    } else {
      tips.push("Add a concrete example from one of your projects to make the answer memorable.");
    }

    if (/(example|project|built|implemented|used|database|api|performance|security)/i.test(answer)) {
      score += 15;
      tips.push("Good use of practical technical terminology.");
    } else {
      tips.push("Mention specific tools, trade-offs, or architecture steps.");
    }

    if (/\d+%|\d+/.test(answer)) {
      score += 10;
      tips.push("Quantified impact/numbers included — interviewers love measurable outcomes.");
    } else {
      tips.push("Include a metric (e.g., response time reduction, records handled) if applicable.");
    }

    setFeedback({ score: Math.min(98, score), tips });
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: "20px", alignItems: "start" }}>
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "14px",
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 800 }}>
            <FiMic style={{ verticalAlign: "middle", marginRight: "8px", color: "var(--primary)" }} />
            AI Mock Interview Studio
          </h2>
          <p style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
            Practice role-specific technical & behavioral questions matched to your resume
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {Object.keys(QUESTION_BANK).map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategory(cat);
                setQIndex(0);
                setAnswer("");
                setFeedback(null);
              }}
              style={{
                padding: "8px 13px",
                borderRadius: "9px",
                border: "1px solid var(--border-color)",
                background: category === cat ? "var(--primary)" : "var(--bg-main)",
                color: category === cat ? "#ffffff" : "var(--text-main)",
                fontSize: "0.8rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div
          style={{
            padding: "16px",
            borderRadius: "12px",
            background: "var(--primary-soft)",
            border: "1px solid var(--primary)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "var(--primary)" }}>
              QUESTION {(qIndex % questions.length) + 1} OF {questions.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setQIndex((i) => i + 1);
                setAnswer("");
                setFeedback(null);
              }}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--primary)",
                fontSize: "0.78rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <FiRefreshCw /> Next Question
            </button>
          </div>
          <strong style={{ fontSize: "0.98rem", lineHeight: 1.45, display: "block" }}>{currentQuestion}</strong>
        </div>

        <form onSubmit={evaluateAnswer} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <textarea
            rows="5"
            placeholder="Type your structured answer here (Situation -> Technical Approach -> Result)..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "10px",
              border: "1px solid var(--border-color)",
              background: "var(--bg-main)",
              color: "var(--text-main)",
              fontSize: "0.86rem",
              fontFamily: "inherit",
            }}
          />
          <button
            type="submit"
            style={{
              padding: "12px",
              borderRadius: "10px",
              border: "none",
              background: "var(--primary)",
              color: "#ffffff",
              fontSize: "0.9rem",
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              cursor: "pointer",
            }}
          >
            <FiZap /> Evaluate My Answer
          </button>
        </form>
      </div>

      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "14px",
          padding: "24px",
        }}
      >
        <h3 style={{ fontSize: "1.08rem", fontWeight: 700, marginBottom: "14px" }}>Answer Scorecard</h3>
        {!feedback ? (
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
            Submit your response to receive an instant readiness score and STAR-method improvement tips.
            {userSkills.length > 0 && ` Active resume skills detected: ${userSkills.slice(0, 6).join(", ")}.`}
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div
              style={{
                padding: "14px",
                borderRadius: "10px",
                background: "var(--primary-soft)",
                color: "var(--primary)",
                fontWeight: 800,
                fontSize: "1.1rem",
              }}
            >
              Response Strength: {feedback.score} / 100
            </div>
            {feedback.tips.map((t, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  gap: "8px",
                  fontSize: "0.83rem",
                  padding: "10px",
                  borderRadius: "9px",
                  background: "var(--bg-main)",
                }}
              >
                <FiCheckCircle style={{ color: "var(--primary)", marginTop: "2px", flexShrink: 0 }} />
                <span>{t}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InterviewPrep;