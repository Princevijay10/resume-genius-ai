import { useState } from "react";
import { Link } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  useEffect(() => {
  const token = localStorage.getItem("token");
  if (token) {
    navigate("/dashboard");
  }
}, []);

  const submit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.password) {
      alert("Fill all fields");
      return;
    }

    const res = await fetch("http://localhost:5000/api/auth/signup", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(form)
    });

    const data = await res.json();
    alert(data.message);

    window.location.href = "/login";
  };

  return (
    <div>
      <form onSubmit={submit}>
        <input placeholder="Name" onChange={e=>setForm({...form,name:e.target.value})}/>
        <input placeholder="Email" onChange={e=>setForm({...form,email:e.target.value})}/>
        <input type="password" placeholder="Password" onChange={e=>setForm({...form,password:e.target.value})}/>
        <button>Signup</button>

        <p>Already have account? <Link to="/login">Login</Link></p>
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

export default Signup;