import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const features = [
    { icon: '📝', title: 'Resume Builder', desc: 'Build professional resumes manually or upload PDF/Image for AI auto-fill.', link: '/resume-builder' },
    { icon: '🎯', title: 'ATS Score', desc: 'Analyze your resume ATS compatibility and get improvement tips.', link: user ? '/ats-score' : '/login' },
    { icon: '💼', title: 'Job Matching', desc: 'Smart AI job recommendations matched to your skills.', link: user ? '/jobs' : '/login' },
    { icon: '🤖', title: 'Career AI', desc: 'Get personalized career guidance and suggestions from AI.', link: user ? '/career-ai' : '/login' },
  ];

  return (
    <Layout>
      <div className="home-page">
        {/* HERO */}
        <div className="hero-section glass-card">
          <div className="hero-left">
            <span className="badge">⚡ AI-Powered Resume Builder</span>
            <h1>
              Build Smart Resumes with
              <span> ResumeGeniusAI</span>
            </h1>
            <p>
              Create ATS-friendly resumes, improve job matching,
              analyze ATS score and land better jobs — powered by AI.
            </p>
            <div className="hero-buttons">
              <button className="gradient-btn" onClick={() => navigate('/resume-builder')}>
                Build Resume →
              </button>
              <button className="outline-btn" onClick={() => navigate('/templates')}>
                View Templates
              </button>
            </div>
          </div>
          <div className="hero-right">
            <div className="stats-card glass-card">
              <h2>10K+</h2>
              <p>Resumes Built</p>
            </div>
            <div className="stats-card glass-card">
              <h2>95%</h2>
              <p>ATS Success Rate</p>
            </div>
            <div className="stats-card glass-card">
              <h2>5K+</h2>
              <p>Jobs Matched</p>
            </div>
          </div>
        </div>

        {/* FEATURES */}
        <div className="feature-section">
          <h2 className="section-title">Powerful Features</h2>
          <div className="feature-grid">
            {features.map((item, index) => (
              <div
                key={index}
                className="feature-card glass-card"
                style={{ cursor: 'pointer' }}
                onClick={() => navigate(item.link)}
              >
                <span style={{ fontSize: '32px' }}>{item.icon}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Templates Preview */}
        <div className="template-preview-section">
          <h2 className="section-title">Popular Resume Templates</h2>
          <div className="template-grid">
            {[
              { src: 'templates/1.jpg', name: 'Modern ATS' },
              { src: 'templates/2.png', name: 'Professional' },
              { src: 'templates/3.jpg', name: 'Creative' },
            ].map((t, i) => (
              <div
                key={i}
                className="template-card glass-card"
                style={{ cursor: 'pointer' }}
                onClick={() => navigate('/templates')}
              >
                <img src={t.src} alt={t.name} />
                <h4>{t.name}</h4>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <button className="outline-btn" onClick={() => navigate('/templates')}>
              Browse All Templates →
            </button>
          </div>
        </div>

        {/* CTA for guests */}
        {!user && (
          <div className="cta-section glass-card" style={{ textAlign: 'center', padding: '40px', marginTop: '20px' }}>
            <h2>Ready to Build Your Dream Career?</h2>
            <p style={{ color: '#6B7280', marginBottom: '20px' }}>
              Create a free account to save resumes, check ATS scores, and get AI career advice.
            </p>
            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center' }}>
              <button className="gradient-btn" onClick={() => navigate('/signup')}>
                Get Started Free
              </button>
              <button className="outline-btn" onClick={() => navigate('/login')}>
                Login
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Home;
