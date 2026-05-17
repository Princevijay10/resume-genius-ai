import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      alert("Fill all fields");
      return;
    }
    setLoading(true);
    try {
      const data = await api.signup(form);
      alert(data.message);
      navigate("/login");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const googleSuccess = async (credentialResponse) => {
    try {
      const data = await api.googleLogin(credentialResponse.credential);
      login(data.token, data.user);
      navigate("/dashboard");
    } catch (err) {
      alert(err.message || "Google signup failed");
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>Create Account</h1>
        <form onSubmit={submit} className="form-card">
          <input
            type="text"
            placeholder="Full Name"
            required
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            type="email"
            placeholder="Email"
            required
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password"
            placeholder="Password"
            required
            minLength={6}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Creating..." : "Signup"}
          </button>
        </form>

        <p className="muted">
          Already have an account? <Link to="/login">Login</Link>
        </p>

        {process.env.REACT_APP_GOOGLE_CLIENT_ID &&
          process.env.REACT_APP_GOOGLE_CLIENT_ID !== "YOUR_GOOGLE_CLIENT_ID" && (
          <>
            <div className="divider" />
            <GoogleLogin onSuccess={googleSuccess} onError={() => alert("Google Login Failed")} />
          </>
        )}
      </div>
    </div>
  );
}

export default Signup;
