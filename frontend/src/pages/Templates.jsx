import React from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';

const templateImages = [
  '/templates/1.jpg',
  '/templates/2.png',
  '/templates/3.jpg',
  '/templates/4.jpg',
  '/templates/5.jpg',
  '/templates/6.jpg',
  '/templates/7.jpg',
  '/templates/8.jpg',
  '/templates/9.jpg',
  '/templates/10.jpg',
];

const templateNames = [
  'Dark Modern', 'Classic White', 'Bold Dark', 'Fresh Green', 'Warm Yellow',
  'Executive Blue', 'Creative Purple', 'Minimal Clean', 'Corporate Pro', 'Tech Stack',
];

const templates = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  title: templateNames[i] || `Professional Template ${i + 1}`,
  image: templateImages[i % templateImages.length],
}));

function Templates() {
  const navigate = useNavigate();

  const selectTemplate = (template) => {
    localStorage.setItem('selectedTemplate', template.id);
    navigate('/resume-builder', {
      state: { selectedTemplate: template.id },
    });
  };

  return (
    <Layout>
      <div style={styles.wrapper}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>Resume Templates</h1>
          <p style={styles.subtitle}>
            Choose from ATS-friendly professional templates. Click <strong>Use This Template</strong> to start building instantly.
          </p>
        </div>

        {/* Grid */}
        <div style={styles.grid}>
          {templates.map((template) => (
            <div key={template.id} style={styles.card}>
              <div style={styles.imgWrapper}>
                <img
                  src={template.image}
                  alt={template.title}
                  style={styles.img}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://via.placeholder.com/280x380?text=Template+Preview';
                  }}
                />
                <div style={styles.overlay}>
                  <button
                    style={styles.previewBtn}
                    onClick={() => selectTemplate(template)}
                  >
                    👁️ Preview
                  </button>
                </div>
              </div>
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>{template.title}</h3>
                <p style={styles.atsTag}>✅ ATS Friendly</p>
                <button
                  style={styles.useBtn}
                  onClick={() => selectTemplate(template)}
                >
                  Use This Template →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}

const styles = {
  wrapper: {
    fontFamily: 'Arial, sans-serif',
    padding: '4px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '32px',
  },
  title: {
    fontSize: '28px',
    fontWeight: '800',
    color: '#1F2937',
    margin: '0 0 8px',
  },
  subtitle: {
    fontSize: '15px',
    color: '#6B7280',
    margin: 0,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '24px',
  },
  card: {
    background: '#fff',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    border: '1px solid #E5E7EB',
    transition: '0.3s ease',
  },
  imgWrapper: {
    position: 'relative',
    overflow: 'hidden',
  },
  img: {
    width: '100%',
    height: '360px',
    objectFit: 'cover',
    display: 'block',
    background: '#F9FAFB',
    transition: '0.3s ease',
  },
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(79, 70, 229, 0.0)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0,
    transition: '0.3s ease',
    cursor: 'pointer',
  },
  previewBtn: {
    background: 'rgba(79,70,229,0.9)',
    color: '#fff',
    border: 'none',
    padding: '10px 22px',
    borderRadius: '20px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
  },
  cardBody: {
    padding: '16px',
  },
  cardTitle: {
    margin: '0 0 4px',
    fontSize: '16px',
    fontWeight: '700',
    color: '#1F2937',
  },
  atsTag: {
    margin: '0 0 12px',
    fontSize: '12px',
    color: '#10B981',
    fontWeight: '600',
  },
  useBtn: {
    width: '100%',
    padding: '10px',
    background: 'linear-gradient(135deg, #4F46E5, #7c3aed)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    transition: '0.2s',
  },
};

export default Templates;
