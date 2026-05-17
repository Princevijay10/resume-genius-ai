import { useState } from "react";

function QuestionList({ title, items = [] }) {
  const [openIndex, setOpenIndex] = useState(null);

  if (!items.length) return null;

  return (
    <section className="card interview-section">
      <h3>{title}</h3>
      <ul className="question-list">
        {items.map((q, i) => (
          <li key={i} className="question-item">
            <button
              type="button"
              className="question-toggle"
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
            >
              {q.question}
            </button>
            {openIndex === i && q.hint && (
              <p className="question-hint">💡 {q.hint}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function InterviewQCard({ questions }) {
  if (!questions) return null;

  return (
    <div className="interview-grid">
      <QuestionList title="Technical" items={questions.technical} />
      <QuestionList title="HR / Behavioral" items={questions.hr} />
      <QuestionList title="Situational" items={questions.situational} />
    </div>
  );
}

export default InterviewQCard;
