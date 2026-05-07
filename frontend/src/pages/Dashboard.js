import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    fetch("http://localhost:5000/api/dashboard", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(data => {
        setMessage(data.message);
      })
      .catch(() => {
        alert("Unauthorized");
        navigate("/login");
      });

  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div style={styles.container}>

      {/* Sidebar */}
      <div style={styles.sidebar}>
        <h2>ResumeAI</h2>

        <button style={styles.sideBtn}>
          Dashboard
        </button>

        <button
          style={styles.sideBtn}
          onClick={() => navigate("/my-resumes")}
        >
          My Resumes
        </button>

        <button style={styles.sideBtn}>
          Templates
        </button>

        <button style={styles.logoutBtn} onClick={logout}>
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div style={styles.main}>

        {/* Top Section */}
        <div style={styles.topbar}>
          <h1>Dashboard</h1>
        </div>

        {/* Welcome Card */}
        <div style={styles.card}>
          <h2>Welcome Back 👋</h2>
          <p>{message}</p>
        </div>

        {/* Stats */}
        <div style={styles.statsContainer}>

          <div style={styles.statsCard}>
            <h2>12</h2>
            <p>Total Resumes</p>
          </div>

          <div style={styles.statsCard}>
            <h2>5</h2>
            <p>Templates Used</p>
          </div>

          <div style={styles.statsCard}>
            <h2>8</h2>
            <p>Downloads</p>
          </div>

        </div>

        {/* Action Section */}
        <div style={styles.card}>
          <h2>Create New Resume</h2>

          <p>
            Build professional ATS-friendly resumes in minutes.
          </p>

          <button
            style={styles.createBtn}
          onClick={() => navigate("/resume-builder")}>
            + Create Resume
          </button>
        </div>

      </div>
    </div>
  );
}

const styles = {

  container: {
    display: "flex",
    minHeight: "100vh",
    background: "#f4f4f4"
  },

  sidebar: {
    width: "250px",
    background: "#111",
    color: "#fff",
    padding: "30px",
    display: "flex",
    flexDirection: "column",
    gap: "20px"
  },

  sideBtn: {
    padding: "12px",
    border: "none",
    background: "#222",
    color: "#fff",
    borderRadius: "8px",
    cursor: "pointer",
    textAlign: "left"
  },

  logoutBtn: {
    marginTop: "auto",
    padding: "12px",
    border: "none",
    background: "crimson",
    color: "#fff",
    borderRadius: "8px",
    cursor: "pointer"
  },

  main: {
    flex: 1,
    padding: "40px"
  },

  topbar: {
    marginBottom: "30px"
  },

  card: {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0px 0px 10px rgba(0,0,0,0.08)",
    marginBottom: "30px"
  },

  statsContainer: {
    display: "flex",
    gap: "20px",
    marginBottom: "30px"
  },

  statsCard: {
    flex: 1,
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    textAlign: "center",
    boxShadow: "0px 0px 10px rgba(0,0,0,0.08)"
  },

  createBtn: {
    marginTop: "15px",
    padding: "12px 20px",
    border: "none",
    background: "#111",
    color: "#fff",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px"
  }
};

export default Dashboard;