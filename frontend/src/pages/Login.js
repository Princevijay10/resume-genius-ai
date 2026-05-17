import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });

  useEffect(() => {
    if (localStorage.getItem("token")) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      const data = await api.login(form);
      login(data.token, data.user);
      navigate("/dashboard");
    } catch (err) {
      alert(err.message);
    }
  };

  const googleSuccess = async (credentialResponse) => {
    try {
      const data = await api.googleLogin(credentialResponse.credential);
      login(data.token, data.user || { email: "google user" });
      navigate("/dashboard");
    } catch {
      alert("Google login failed");
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>Welcome Back</h1>
        <form onSubmit={submit} className="form-card">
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
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button type="submit" className="btn btn-primary">Login</button>
        </form>

        <Link to="/forgot-password">Forgot Password?</Link>
        <p className="muted">
          New user? <Link to="/signup">Signup</Link>
        </p>

        <div className="divider" />
        <GoogleLogin onSuccess={googleSuccess} onError={() => alert("Google Login Failed")} />
      </div>
    </div>
  );
}

export default Login;
