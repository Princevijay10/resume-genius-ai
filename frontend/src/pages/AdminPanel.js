import { useEffect, useState } from "react";
import Layout from "../components/Layout";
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
        api.getAdminResumes()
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
      <Layout title="Admin Panel">
        <p className="error-msg">{error}</p>
        <p className="muted">Set your email in ADMIN_EMAILS in backend .env</p>
      </Layout>
    );
  }

  return (
    <Layout title="Admin Panel" subtitle="Users, resumes, and platform usage">
      {stats && (
        <div className="stats-row">
          <div className="card stat-card">
            <h2>{stats.userCount}</h2>
            <p>Total Users</p>
          </div>
          <div className="card stat-card">
            <h2>{stats.resumeCount}</h2>
            <p>Resumes Saved</p>
          </div>
          <div className="card stat-card">
            <h2>{stats.totalActions}</h2>
            <p>Tracked Actions</p>
          </div>
        </div>
      )}

      {stats?.actionCounts && (
        <section className="card">
          <h2>Usage by Feature</h2>
          <ul className="usage-list">
            {Object.entries(stats.actionCounts).map(([action, count]) => (
              <li key={action}>
                <span>{action}</span>
                <strong>{count}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <h2>Registered Users</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => deleteUser(u._id)}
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

      <section className="card">
        <h2>Recent Resumes</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>User</th>
                <th>ATS Score</th>
              </tr>
            </thead>
            <tbody>
              {resumes.slice(0, 20).map((r) => (
                <tr key={r._id}>
                  <td>{r.name}</td>
                  <td>{r.userId?.email || "—"}</td>
                  <td>{r.atsScore ?? 0}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Layout>
  );
}

export default AdminPanel;
