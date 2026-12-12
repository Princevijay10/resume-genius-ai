import React, { useEffect, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import Layout from '../components/Layout';
import JobCard from '../components/JobCard';
import api from '../services/api';

function JobResults() {
  const location = useLocation();
  const initialSkills = location.state?.skills || '';
  const [jobs, setJobs] = useState([]);
  const [skills, setSkills] = useState(initialSkills);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const matchWithSkills = useCallback(async (skillText) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.matchJobs({ skills: skillText });
      setJobs(data.jobs || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch jobs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      if (initialSkills) {
        await matchWithSkills(initialSkills);
        return;
      }
      try {
        const resumes = await api.getMyResumes();
        const skillText = resumes[0]?.skills || '';
        if (skillText) setSkills(skillText);
        await matchWithSkills(skillText);
      } catch (err) {
        setError(err.message || 'Could not load your resume skills.');
        setLoading(false);
      }
    };
    init();
  }, [initialSkills, matchWithSkills]);

  const searchJobs = async (e) => {
    e.preventDefault();
    await matchWithSkills(skills);
  };

  return (
    <Layout>
      <div style={styles.wrapper}>
        <h2 style={styles.pageTitle}>💼 Job Recommendations</h2>
        <p style={styles.pageSubtitle}>Matched to your skills using AI similarity scoring</p>

        {/* Search Form */}
        <div style={styles.card}>
          <form onSubmit={searchJobs} style={styles.form}>
            <label style={styles.label}>Your skills (comma separated)</label>
            <textarea
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="React, Node.js, MongoDB, JavaScript, Python..."
              rows={3}
              style={styles.textarea}
            />
            <button type="submit" style={styles.primaryBtn} disabled={loading}>
              {loading ? '🔍 Matching...' : '🔍 Find Jobs'}
            </button>
          </form>
        </div>

        {error && <div style={styles.errorMsg}>⚠️ {error}</div>}
        {loading && <div style={styles.loadingMsg}>🤖 Finding best job matches for you...</div>}

        {!loading && jobs.length === 0 && !error && (
          <div style={styles.emptyCard}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>💼</div>
            <p>No matches yet. Add your skills above and click <strong>Find Jobs</strong>.</p>
          </div>
        )}

        {jobs.length > 0 && (
          <div style={styles.jobsGrid}>
            {jobs.map((job) => (
              <JobCard key={job.id || job._id} job={job} />
            ))}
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
  card: { background: '#fff', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #E5E7EB', marginBottom: '20px' },
  form: { display: 'flex', flexDirection: 'column', gap: '10px' },
  label: { fontSize: '14px', fontWeight: '600', color: '#374151' },
  textarea: { padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #E5E7EB', fontSize: '14px', outline: 'none', resize: 'vertical', fontFamily: 'Arial' },
  primaryBtn: { padding: '11px', background: '#4F46E5', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' },
  errorMsg: { background: '#FEE2E2', color: '#DC2626', border: '1px solid #FECACA', borderRadius: '10px', padding: '12px 16px', fontSize: '14px', marginBottom: '16px' },
  loadingMsg: { textAlign: 'center', color: '#4F46E5', padding: '20px', fontSize: '15px', fontWeight: '600' },
  emptyCard: { background: '#fff', borderRadius: '16px', padding: '40px', textAlign: 'center', color: '#6B7280', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  jobsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' },
};

export default JobResults;
