import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [s, u, r] = await Promise.all([
        api.getAdminStats(),
        api.getAdminUsers(),
        api.getAdminResumes(),
      ]);
      setStats(s);
      setUsers(u.users || []);
      setResumes(r.resumes || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user and their resumes?")) return;
    await api.deleteAdminUser(id);
    load();
  };

  if (error) {
    return (
      <div style={cardStyle}>
        <p style={{ color: "#dc2626", fontWeight: 600 }}>{error}</p>
        <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "6px" }}>
          Set your email in ADMIN_EMAILS in backend .env
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div>
        <h2 style={{ fontSize: "1.4rem", fontWeight: 800 }}>Admin Panel</h2>
        <p style={{ color: "var(--text-muted)", fontSize: "0.86rem" }}>
          Platform users, saved resumes, and feature analytics
        </p>
      </div>

      {stats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
          <div style={cardStyle}>
            <h2 style={{ fontSize: "1.6rem", fontWeight: 800 }}>{stats.userCount}</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Total Users</p>
          </div>
          <div style={cardStyle}>
            <h2 style={{ fontSize: "1.6rem", fontWeight: 800 }}>{stats.resumeCount}</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Resumes Saved</p>
          </div>
          <div style={cardStyle}>
            <h2 style={{ fontSize: "1.6rem", fontWeight: 800 }}>{stats.totalActions}</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Tracked Actions</p>
          </div>
        </div>
      )}

      <section style={cardStyle}>
        <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "12px" }}>Registered Users</h3>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.86rem" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-color)" }}>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Email</th>
                <th style={thStyle}>Role</th>
                <th style={thStyle}>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                  <td style={tdStyle}>{u.name}</td>
                  <td style={tdStyle}>{u.email}</td>
                  <td style={tdStyle}>{u.role}</td>
                  <td style={tdStyle}>
                    <button
                      type="button"
                      onClick={() => deleteUser(u._id)}
                      style={{
                        padding: "5px 10px",
                        borderRadius: "7px",
                        border: "1px solid #fecaca",
                        background: "#fef2f2",
                        color: "#dc2626",
                        fontSize: "0.78rem",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section style={cardStyle}>
        <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "12px" }}>Recent Resumes</h3>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.86rem" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-color)" }}>
                <th style={thStyle}>Resume Title</th>
                <th style={thStyle}>User</th>
                <th style={thStyle}>ATS Score</th>
              </tr>
            </thead>
            <tbody>
              {resumes.slice(0, 20).map((r) => (
                <tr key={r._id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                  <td style={tdStyle}>{r.title || r.name || "Untitled"}</td>
                  <td style={tdStyle}>{r.userId?.email || "—"}</td>
                  <td style={tdStyle}>{r.atsScore ?? 0}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

const cardStyle = {
  background: "var(--bg-card)",
  border: "1px solid var(--border-color)",
  borderRadius: "14px",
  padding: "20px",
};

const thStyle = { padding: "10px 8px", color: "var(--text-muted)", fontWeight: 700 };
const tdStyle = { padding: "10px 8px" };

export default AdminPanel;