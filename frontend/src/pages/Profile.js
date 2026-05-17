import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Profile() {
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: "", email: "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.getProfile().then((data) => {
      setForm({ name: data.user.name, email: data.user.email });
    }).catch((err) => setMessage(err.message));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const data = await api.updateProfile(form);
      setUser(data.user);
      setMessage("Profile updated successfully");
    } catch (err) {
      setMessage(err.message);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      const data = await api.changePassword(passwords);
      setMessage(data.message);
      setPasswords({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <Layout title="My Profile" subtitle="Update your account details">
      {message && <p className={message.includes("success") ? "success-msg" : "error-msg"}>{message}</p>}

      <form className="card form-card" onSubmit={saveProfile}>
        <h3>Profile</h3>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <button type="submit" className="btn btn-primary">Save Profile</button>
      </form>

      <form className="card form-card" onSubmit={changePassword} style={{ marginTop: "1rem" }}>
        <h3>Change Password</h3>
        <input
          type="password"
          placeholder="Current password"
          value={passwords.currentPassword}
          onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
        />
        <input
          type="password"
          placeholder="New password"
          value={passwords.newPassword}
          onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
        />
        <button type="submit" className="btn btn-secondary">Change Password</button>
      </form>
    </Layout>
  );
}

export default Profile;
