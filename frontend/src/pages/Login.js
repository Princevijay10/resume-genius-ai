import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  // Auto redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const submit = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      alert("Please fill all fields");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await res.json();

      if (data.token) {
        localStorage.setItem("token", data.token);

        alert("Login successful");

        navigate("/dashboard");
      } else {
        alert(data.message);
      }

    } catch (err) {
      alert("Login failed");
      console.log(err);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.heading}>Welcome Back</h1>

        <form onSubmit={submit} style={styles.form}>
          <input
            style={styles.input}
            type="email"
            placeholder="Email"
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />

          <button style={styles.button} type="submit">
            Login
          </button>
        </form>

        <div style={{ marginTop: "15px" }}>
          <Link to="/forgot-password">
            Forgot Password?
          </Link>
        </div>

        <p style={{ marginTop: "15px" }}>
          New user?
          <Link to="/"> Signup</Link>
        </p>

        <div style={styles.divider}></div>

        <h3>Continue with Google</h3>

        <GoogleLogin
          onSuccess={(credentialResponse) => {
            console.log(credentialResponse);
            alert("Google Login Success");
          }}
          onError={() => {
            alert("Google Login Failed");
          }}
        />
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    paddingTop: "80px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f4f4f4"
  },

  card: {
    width: "400px",
    background: "#fff",
    padding: "40px",
    borderRadius: "12px",
    boxShadow: "0px 0px 10px rgba(0,0,0,0.1)",
    textAlign: "center"
  },

  heading: {
    marginBottom: "20px"
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "15px"
  },

  input: {
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    fontSize: "16px"
  },

  button: {
    padding: "12px",
    background: "#222",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px"
  },

  divider: {
    margin: "20px 0",
    borderTop: "1px solid #ddd"
  }
};

export default Login;