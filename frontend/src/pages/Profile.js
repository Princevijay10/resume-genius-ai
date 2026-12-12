import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function Profile() {
  const { setUser, user } = useAuth();
  const [form, setForm] = useState({ name: '', email: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', email: user.email || '' });
    } else {
      api.getProfile().then((data) => {
        setForm({ name: data.user.name, email: data.user.email });
      }).catch((err) => {
        setMessage(err.message);
        setMessageType('error');
      });
    }
  }, [user]);

  const showMsg = (msg, type = 'success') => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(''), 4000);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const data = await api.updateProfile(form);
      setUser(data.user);
      showMsg('Profile updated successfully!', 'success');
    } catch (err) {
      showMsg(err.message || 'Failed to update profile.', 'error');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) {
      showMsg('New password must be at least 6 characters.', 'error');
      return;
    }
    try {
      const data = await api.changePassword(passwords);
      showMsg(data.message || 'Password changed successfully!', 'success');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      showMsg(err.message || 'Failed to change password.', 'error');
    }
  };

  const msgColors = {
    success: { bg: '#D1FAE5', color: '#065F46', border: '#6EE7B7' },
    error:   { bg: '#FEE2E2', color: '#991B1B', border: '#FCA5A5' },
  };
  const mc = msgColors[messageType] || msgColors.success;

  return (
    <Layout>
      <div style={styles.wrapper}>
        <h2 style={styles.pageTitle}>👤 My Profile</h2>
        <p style={styles.pageSubtitle}>Manage your account settings and password</p>

        {message && (
          <div style={{ ...styles.msgBanner, background: mc.bg, color: mc.color, border: `1px solid ${mc.border}` }}>
            {message}
          </div>
        )}

        <div style={styles.grid}>
          {/* Profile Form */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Account Details</h3>
            {/* Avatar */}
            <div style={styles.avatarBox}>
              <div style={styles.avatar}>
                {form.name ? form.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div>
                <p style={styles.avatarName}>{form.name || 'User'}</p>
                <p style={styles.avatarEmail}>{form.email}</p>
              </div>
            </div>
            <form onSubmit={saveProfile} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Full Name</label>
                <input
                  placeholder="Your full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Email Address</label>
                <input
                  type="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  style={styles.input}
                />
              </div>
              <button type="submit" style={styles.primaryBtn}>💾 Save Profile</button>
            </form>
          </div>

          {/* Password Form */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Change Password</h3>
            <p style={{ color: '#6B7280', fontSize: '13px', marginBottom: '16px' }}>
              Choose a strong password with at least 6 characters.
            </p>
            <form onSubmit={changePassword} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Current Password</label>
                <input
                  type="password"
                  placeholder="Current password"
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                  required
                  style={styles.input}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>New Password</label>
                <input
                  type="password"
                  placeholder="New password (min 6 chars)"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  required
                  style={styles.input}
                />
              </div>
              <button type="submit" style={styles.secondaryBtn}>🔑 Change Password</button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}

const styles = {
  wrapper: { fontFamily: 'Arial, sans-serif', padding: '4px' },
  pageTitle: { fontSize: '26px', fontWeight: '800', color: '#1F2937', margin: '0 0 6px' },
  pageSubtitle: { fontSize: '14px', color: '#6B7280', margin: '0 0 20px' },
  msgBanner: { padding: '12px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: '600', textAlign: 'center', marginBottom: '16px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' },
  card: { background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #E5E7EB' },
  cardTitle: { fontSize: '18px', fontWeight: '700', color: '#1F2937', margin: '0 0 16px' },
  avatarBox: { display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px', padding: '12px', background: '#F9FAFB', borderRadius: '12px' },
  avatar: { width: '52px', height: '52px', borderRadius: '14px', background: 'linear-gradient(135deg,#4F46E5,#7c3aed)', color: '#fff', fontWeight: '700', fontSize: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarName: { margin: 0, fontWeight: '700', fontSize: '15px', color: '#1F2937' },
  avatarEmail: { margin: '2px 0 0', fontSize: '12px', color: '#9CA3AF' },
  form: { display: 'flex', flexDirection: 'column', gap: '14px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#374151' },
  input: { padding: '11px 14px', borderRadius: '8px', border: '1.5px solid #E5E7EB', fontSize: '14px', outline: 'none', width: '100%', boxSizing: 'border-box' },
  primaryBtn: { padding: '11px', background: 'linear-gradient(135deg,#4F46E5,#7c3aed)', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' },
  secondaryBtn: { padding: '11px', background: '#F3F4F6', color: '#374151', border: '1px solid #E5E7EB', borderRadius: '10px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' },
};

export default Profile;
