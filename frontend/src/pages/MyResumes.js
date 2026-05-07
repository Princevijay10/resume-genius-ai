import { useEffect, useState } from "react";

function MyResumes() {

  const [resumes, setResumes] = useState([]);

  useEffect(() => {

    const token = localStorage.getItem("token");

    fetch("http://localhost:5000/api/resume/my-resumes", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(data => {
        setResumes(data);
      })
      .catch(() => {
        alert("Failed to fetch resumes");
      });

  }, []);

  return (
    <div style={styles.container}>

      <h1 style={styles.heading}>
        My Resumes
      </h1>

      <div style={styles.grid}>

        {resumes.length === 0 ? (

          <p>No resumes found</p>

        ) : (

          resumes.map((resume) => (

            <div key={resume._id} style={styles.card}>

              <h2>{resume.name}</h2>

              <p>{resume.email}</p>

              <p>{resume.phone}</p>

              <hr />

              <h3>Skills</h3>
              <p>{resume.skills}</p>

              <h3>Education</h3>
              <p>{resume.education}</p>

              <h3>Experience</h3>
              <p>{resume.experience}</p>

            </div>
          ))
        )}

      </div>
    </div>
  );
}

const styles = {

  container: {
    padding: "40px",
    background: "#f4f4f4",
    minHeight: "100vh"
  },

  heading: {
    marginBottom: "30px"
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "20px"
  },

  card: {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0px 0px 10px rgba(0,0,0,0.08)"
  }
};

export default MyResumes;