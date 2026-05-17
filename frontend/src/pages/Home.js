import { Link } from "react-router-dom";
import { Googlesignup } from "@react-oauth/google";

function Home() {
  return (
    <div className="landing">
      <section className="hero">
        <p className="hero-badge"></p>
        <h1>ResumGeniusAI</h1>
        <p className="hero-sub">
          Build ATS-friendly resumes, get smart job matches, and prepare for
          interviews — all in one place.
        </p>
        <div className="hero-actions">
          <Link to="/signup" className="btn btn-primary">Get Started</Link>
          <Link to="/login" className="btn btn-secondary">Login</Link>
        </div>
      </section>

      <section className="features-grid">
        {[
          { icon: "📄", title: "Resume Builder", desc: "Manual form or upload PDF, DOCX, or image" },
          { icon: "📊", title: "ATS Score", desc: "Weighted scoring with actionable feedback" },
          { icon: "💼", title: "Job Matching", desc: "Skill-based recommendations from your profile" },
          { icon: "🎤", title: "Interview Prep", desc: "AI questions tailored to each job role" }
        ].map((f) => (
          <div key={f.title} className="card feature-card">
            <span className="feature-icon">{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </div>
        ))}
      </section>

      <p className="privacy-note">
        Your resume data is stored securely. AI outputs are suggestions — always review before sharing.
      </p>
    </div>
  );
}

export default Home;
