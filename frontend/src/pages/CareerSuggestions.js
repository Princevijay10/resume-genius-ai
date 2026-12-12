import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';

function CareerSuggestions() {
  const [profile, setProfile] = useState({ name: '', skills: '', education: '', experience: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadProfile = async () => {
    try {
      const resumes = await api.getMyResumes();
      if (resumes[0]) {
        setProfile({
          name: resumes[0].name || '',
          skills: resumes[0].skills || '',
          education: resumes[0].education || '',
          experience: resumes[0].experience || '',
        });
      }
    } catch { /* ignore if no resumes */ }
  };

  useEffect(() => { loadProfile(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await api.getCareerSuggestions(profile);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to get career suggestions.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div style={styles.wrapper}>
        <h2 style={styles.pageTitle}>🤖 AI Career Suggestions</h2>
        <p style={styles.pageSubtitle}>Get personalized career paths and skills recommendations based on your profile</p>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Your Profile</h3>
          <form onSubmit={submit} style={styles.form}>
            <input
              placeholder="Your Name"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              style={styles.input}
            />
            <textarea
              placeholder="Skills (comma separated) e.g. React, Python, Machine Learning"
              value={profile.skills}
              onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
              rows={3}
              style={styles.textarea}
            />
            <textarea
              placeholder="Education e.g. B.Tech Computer Science, XYZ University 2023"
              value={profile.education}
              onChange={(e) => setProfile({ ...profile, education: e.target.value })}
              rows={2}
              style={styles.textarea}
            />
            <textarea
              placeholder="Experience e.g. 2 years as Software Developer at ABC Corp"
              value={profile.experience}
              onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
              rows={3}
              style={styles.textarea}
            />
            <button type="submit" style={{ ...styles.primaryBtn, opacity: loading ? 0.7 : 1 }} disabled={loading}>
              {loading ? '🤖 Analyzing with AI...' : '🚀 Get AI Career Suggestions'}
            </button>
          </form>
        </div>

        {error && <div style={styles.errorMsg}>⚠️ {error}</div>}

        {result && (
          <div style={styles.resultsWrapper}>
            {/* Career Paths */}
            {result.careerPaths && result.careerPaths.length > 0 && (
              <div style={styles.card}>
                <h3 style={styles.cardTitle}>🎯 Recommended Career Paths</h3>
                <div style={styles.careerGrid}>
                  {result.careerPaths.map((c, i) => (
                    <div key={i} style={styles.careerCard}>
                      <div style={styles.careerHeader}>
                        <h4 style={styles.careerTitle}>{c.title}</h4>
                        <span style={styles.matchBadge}>{c.matchPercent}% fit</span>
                      </div>
                      <p style={styles.careerReason}>{c.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills to Learn */}
            {result.skillsToLearn && result.skillsToLearn.length > 0 && (
              <div style={styles.card}>
                <h3 style={styles.cardTitle}>📚 Skills to Learn Next</h3>
                <div style={styles.skillsList}>
                  {result.skillsToLearn.map((s, i) => (
                    <div key={i} style={styles.skillItem}>
                      <span style={styles.skillName}>{s.skill}</span>
                      <span style={styles.skillReason}>{s.reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}

const styles = {
  wrapper: { fontFamily: 'Arial, sans-serif', padding: '4px' },
  pageTitle: { fontSize: '26px', fontWeight: '800', color: '#1F2937', margin: '0 0 6px' },
  pageSubtitle: { fontSize: '14px', color: '#6B7280', margin: '0 0 20px' },
  card: { background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #E5E7EB', marginBottom: '20px' },
  cardTitle: { fontSize: '18px', fontWeight: '700', color: '#1F2937', margin: '0 0 16px' },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  input: { padding: '11px 14px', borderRadius: '8px', border: '1.5px solid #E5E7EB', fontSize: '14px', outline: 'none', width: '100%', boxSizing: 'border-box' },
  textarea: { padding: '11px 14px', borderRadius: '8px', border: '1.5px solid #E5E7EB', fontSize: '14px', outline: 'none', resize: 'vertical', width: '100%', boxSizing: 'border-box', fontFamily: 'Arial' },
  primaryBtn: { padding: '13px', background: 'linear-gradient(135deg,#4F46E5,#7c3aed)', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '700', fontSize: '15px' },
  errorMsg: { background: '#FEE2E2', color: '#DC2626', border: '1px solid #FECACA', borderRadius: '10px', padding: '12px 16px', fontSize: '14px', marginBottom: '16px' },
  resultsWrapper: { display: 'flex', flexDirection: 'column', gap: '0' },
  careerGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '14px' },
  careerCard: { background: '#F9FAFB', borderRadius: '12px', padding: '16px', border: '1px solid #E5E7EB' },
  careerHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' },
  careerTitle: { margin: 0, fontSize: '15px', fontWeight: '700', color: '#1F2937' },
  matchBadge: { background: '#D1FAE5', color: '#065F46', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap', marginLeft: '8px' },
  careerReason: { margin: 0, fontSize: '13px', color: '#6B7280', lineHeight: '1.5' },
  skillsList: { display: 'flex', flexDirection: 'column', gap: '10px' },
  skillItem: { display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '10px 14px', background: '#F9FAFB', borderRadius: '10px', border: '1px solid #E5E7EB' },
  skillName: { fontWeight: '700', color: '#4F46E5', fontSize: '14px', minWidth: '120px', flexShrink: 0 },
  skillReason: { fontSize: '13px', color: '#6B7280', lineHeight: '1.5' },
};

export default CareerSuggestions;
