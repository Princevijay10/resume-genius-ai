function ATSScoreCard({ result }) {
  if (!result) return null;

  const score = result.atsScore ?? 0;
  const color =
    score >= 80 ? "#16a34a" : score >= 60 ? "#ca8a04" : "#dc2626";

  return (
    <div className="card ats-card">
      <div className="ats-header">
        <h3>ATS Compatibility Score</h3>
        <div className="ats-circle" style={{ borderColor: color }}>
          <span style={{ color }}>{score}%</span>
        </div>
      </div>

      {result.breakdown && (
        <div className="ats-breakdown">
          {Object.entries(result.breakdown).map(([key, val]) => (
            <div key={key} className="breakdown-item">
              <span>{key}</span>
              <strong>{val} pts</strong>
            </div>
          ))}
        </div>
      )}

      <ul className="ats-suggestions">
        {(result.suggestions || []).map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>

      <p className="ai-disclaimer">
        AI suggestions are guidance only — review before applying.
      </p>
    </div>
  );
}

export default ATSScoreCard;
