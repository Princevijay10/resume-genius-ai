function InterviewQCard({ questions }) {
  if (!questions) return null;

  const renderSection = (title, items = []) => {
    if (!items.length) return null;

    return (
      <div className="card" style={{ marginTop: "20px" }}>
        <h3 style={{ marginBottom: "15px" }}>
          {title}
        </h3>

        {items.map((q, index) => (
          <div
            key={index}
            style={{
              marginBottom: "24px",
              paddingBottom: "16px",
              borderBottom:
                "1px solid rgba(255,255,255,0.1)"
            }}
          >
            <p>
              <strong>
                Q{index + 1}. {q.question}
              </strong>
            </p>

            <div style={{ marginTop: "10px" }}>
              <strong>
                Suggested Answer:
              </strong>

              <p
                style={{
                  marginTop: "8px",
                  lineHeight: "1.7"
                }}
              >
                {q.answer}
              </p>
            </div>

            <div style={{ marginTop: "12px" }}>
              <strong>
                Interview Tip:
              </strong>

              <p
                style={{
                  marginTop: "8px",
                  color: "#9ca3af"
                }}
              >
                {q.interviewTip ||
                  "Answer confidently with practical examples."}
              </p>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      {renderSection(
        "Technical Questions",
        questions.technical
      )}

      {renderSection(
        "HR / Behavioral Questions",
        questions.hr
      )}

      {renderSection(
        "Situational Questions",
        questions.situational
      )}
    </>
  );
}

export default InterviewQCard;