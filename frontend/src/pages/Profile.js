import React, { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

function Profile() {
  const { user, token, login } = useAuth();
  const { showToast } = useTheme();
  const [form, setForm] = useState({ name: "", email: "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user && !user.isGuest) {
      setForm({ name: user.name || "", email: user.email || "" });
    } else {
      api
        .getProfile()
        .then((data) => {
          const u = data.user || data;
          setForm({ name: u.name || "", email: u.email || "" });
        })
        .catch((err) => {
          setMessage(err.message);
          setMessageType("error");
        });
    }
  }, [user]);

  const showMsg = (msg, type = "success") => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(""), 4000);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await api.updateProfile(form);
      const updatedUser = data.user || { ...user, ...form };
      login(updatedUser, token);
      showMsg("Profile updated successfully!", "success");
      showToast("Profile updated!");
    } catch (err) {
      showMsg(err.message || "Failed to update profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) {
      showMsg("New password must be at least 6 characters.", "error");
      return;
    }
    try {
      const data = await api.changePassword(passwords);
      showMsg(data.message || "Password changed successfully!", "success");
      showToast("Password changed!");
      setPasswords({ currentPassword: "", newPassword: "" });
    } catch (err) {
      showMsg(err.message || "Failed to change password.", "error");
    }
  };

  const msgColors = {
    success: { bg: "#D1FAE5", color: "#065F46", border: "#6EE7B7" },
    error: { bg: "#FEE2E2", color: "#991B1B", border: "#FCA5A5" },
  };
  const mc = msgColors[messageType] || msgColors.success;

  return (
    <div style={styles.wrapper}>
      <h2 style={styles.pageTitle}>My Profile</h2>
      <p style={styles.pageSubtitle}>Manage your account details and security settings</p>

      {message && (
        <div
          style={{
            ...styles.msgBanner,
            background: mc.bg,
            color: mc.color,
            border: `1px solid ${mc.border}`,
          }}
        >
          {message}
        </div>
      )}

      <div style={styles.grid}>
        {/* Profile Form */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Account Details</h3>
          <div style={styles.avatarBox}>
            <div style={styles.avatar}>
              {form.name ? form.name.charAt(0).toUpperCase() : "U"}
            </div>
            <div>
              <p style={styles.avatarName}>{form.name || "User"}</p>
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
                required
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
                required
                style={styles.input}
              />
            </div>
            <button type="submit" style={styles.primaryBtn} disabled={saving}>
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </div>

        {/* Password Form */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Change Password</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "16px" }}>
            Choose a strong password with at least 6 characters.
          </p>
          <form onSubmit={changePassword} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Current Password</label>
              <input
                type="password"
                placeholder="Current password"
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, currentPassword: e.target.value })
                }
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
                onChange={(e) =>
                  setPasswords({ ...passwords, newPassword: e.target.value })
                }
                required
                style={styles.input}
              />
            </div>
            <button type="submit" style={styles.secondaryBtn}>
              Change Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { padding: "4px", maxWidth: "960px" },
  pageTitle: { fontSize: "1.45rem", fontWeight: 800, color: "var(--text-main)", margin: "0 0 4px" },
  pageSubtitle: { fontSize: "0.86rem", color: "var(--text-muted)", margin: "0 0 20px" },
  msgBanner: {
    padding: "12px 16px",
    borderRadius: "10px",
    fontSize: "13px",
    fontWeight: "600",
    textAlign: "center",
    marginBottom: "16px",
  },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" },
  card: {
    background: "var(--bg-card)",
    borderRadius: "14px",
    padding: "24px",
    border: "1px solid var(--border-color)",
  },
  cardTitle: { fontSize: "1.05rem", fontWeight: 700, color: "var(--text-main)", margin: "0 0 16px" },
  avatarBox: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    marginBottom: "20px",
    padding: "12px",
    background: "var(--bg-main)",
    borderRadius: "12px",
    border: "1px solid var(--border-color)",
  },
  avatar: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    background: "var(--primary)",
    color: "#fff",
    fontWeight: 700,
    fontSize: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarName: { margin: 0, fontWeight: 700, fontSize: "15px", color: "var(--text-main)" },
  avatarEmail: { margin: "2px 0 0", fontSize: "12px", color: "var(--text-muted)" },
  form: { display: "flex", flexDirection: "column", gap: "14px" },
  inputGroup: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontSize: "13px", fontWeight: 600, color: "var(--text-main)" },
  input: {
    padding: "10px 13px",
    borderRadius: "9px",
    border: "1px solid var(--border-color)",
    background: "var(--bg-main)",
    color: "var(--text-main)",
    fontSize: "14px",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  },
  primaryBtn: {
    padding: "11px",
    background: "var(--primary)",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: "14px",
  },
  secondaryBtn: {
    padding: "11px",
    background: "var(--bg-main)",
    color: "var(--text-main)",
    border: "1px solid var(--border-color)",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: "14px",
  },
};

export default Profile;