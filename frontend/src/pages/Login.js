import { useState } from "react";
import { Link } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const navigate = useNavigate();

useEffect(() => {
  const token = localStorage.getItem("token");
  if (token) {
    navigate("/dashboard");
  }
}, []);

  const submit = async (e) => {
    e.preventDefault();

    const res = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(form)
    });

    const data = await res.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
      window.location.href = "/dashboard";
    } else {
      alert(data.message);
    }
  };

  return (
    <div>
      <form onSubmit={submit}>
        <input placeholder="Email" onChange={e=>setForm({...form,email:e.target.value})}/>
        <input type="password" placeholder="Password" onChange={e=>setForm({...form,password:e.target.value})}/>
        <button>Login</button>

        <p><Link to="/forgot-password">Forgot Password?</Link></p>
        <p>New user? <Link to="/">Signup</Link></p>
      </form>

      <GoogleLogin
        onSuccess={async (cred) => {
          const res = await fetch("http://localhost:5000/api/auth/google-login", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ credential: cred.credential })
          });

          const data = await res.json();

          localStorage.setItem("token", data.token);
          window.location.href = "/dashboard";
        }}
      />
    </div>
  );
}

export default Login;