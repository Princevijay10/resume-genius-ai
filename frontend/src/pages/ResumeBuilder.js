import { useState } from "react";

function ResumeBuilder() {

  const [resume, setResume] = useState({
    name: "",
    email: "",
    phone: "",
    skills: "",
    education: "",
    experience: ""
  });

  const saveResume = async () => {

  try {

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first");
      return;
    }

    const res = await fetch(
      "http://localhost:5000/api/resume/save",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify(resume)
      }
    );

    const data = await res.json();

    alert(data.message);

  } catch (err) {

    console.log(err);

    alert("Failed to save resume");
  }
};

  return (
    <div style={styles.container}>

      {/* LEFT FORM */}
      <div style={styles.formSection}>

        <h1>Create Resume</h1>

        <input
          style={styles.input}
          placeholder="Full Name"
          onChange={(e) =>
            setResume({ ...resume, name: e.target.value })
          }
        />

        <input
          style={styles.input}
          placeholder="Email"
          onChange={(e) =>
            setResume({ ...resume, email: e.target.value })
          }
        />

        <input
          style={styles.input}
          placeholder="Phone"
          onChange={(e) =>
            setResume({ ...resume, phone: e.target.value })
          }
        />

        <textarea
          style={styles.textarea}
          placeholder="Skills"
          onChange={(e) =>
            setResume({ ...resume, skills: e.target.value })
          }
        />

        <textarea
          style={styles.textarea}
          placeholder="Education"
          onChange={(e) =>
            setResume({ ...resume, education: e.target.value })
          }
        />

        <textarea
          style={styles.textarea}
          placeholder="Experience"
          onChange={(e) =>
            setResume({ ...resume, experience: e.target.value })
          }
        />

       <button
        style={styles.button}
        onClick={saveResume} >
        Save Resume
        </button>

      </div>

      {/* RIGHT PREVIEW */}
      <div style={styles.previewSection}>

        <h1>{resume.name || "Your Name"}</h1>

        <p>{resume.email}</p>
        <p>{resume.phone}</p>

        <hr />

        <h2>Skills</h2>
        <p>{resume.skills}</p>

        <h2>Education</h2>
        <p>{resume.education}</p>

        <h2>Experience</h2>
        <p>{resume.experience}</p>

      </div>
    </div>
  );
}
const styles = {

  container: {
    display: "flex",
    gap: "30px",
    padding: "40px",
    background: "#f4f4f4",
    minHeight: "100vh"
  },

  formSection: {
    flex: 1,
    background: "#fff",
    padding: "30px",
    borderRadius: "12px",
    boxShadow: "0px 0px 10px rgba(0,0,0,0.08)"
  },

  previewSection: {
    flex: 1,
    background: "#fff",
    padding: "30px",
    borderRadius: "12px",
    boxShadow: "0px 0px 10px rgba(0,0,0,0.08)"
  },

  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    fontSize: "16px"
  },

  textarea: {
    width: "100%",
    height: "100px",
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    fontSize: "16px"
  },

  button: {
    padding: "12px 20px",
    background: "#111",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer"
  }
};

export default ResumeBuilder;