import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function MyResumes() {

  const navigate = useNavigate();

  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);



  // FETCH RESUMES
  useEffect(() => {

    const fetchResumes = async () => {

      try {

        const token = localStorage.getItem("token");

        if (!token) {

          alert("Please login first");

          navigate("/login");

          return;
        }

        const res = await fetch(
          "http://localhost:5000/api/resume/my-resumes",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await res.json();

        if (!res.ok) {

          alert(data.message || "Failed to fetch");

          return;
        }

        setResumes(data);

      } catch (err) {

        console.log(err);

        alert("Server Error");

      } finally {

        setLoading(false);
      }
    };

    fetchResumes();

  }, [navigate]);



  // DELETE RESUME
  const deleteResume = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this resume?"
    );

    if (!confirmDelete) return;

    try {

      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://localhost:5000/api/resume/delete/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await res.json();

      if (!res.ok) {

        alert(data.message || "Delete failed");

        return;
      }

      alert("Resume deleted successfully");

      setResumes(
        resumes.filter((resume) =>
          resume._id !== id
        )
      );

    } catch (err) {

      console.log(err);

      alert("Server Error");
    }
  };



  if (loading) {

    return (
      <h2 style={{ padding: "40px" }}>
        Loading...
      </h2>
    );
  }



  return (

    <div style={styles.container}>

      <h1 style={styles.heading}>
        My Resumes
      </h1>

      {resumes.length === 0 ? (

        <div style={styles.emptyBox}>

          <h2>No resumes found</h2>

        </div>

      ) : (

        <div style={styles.grid}>

          {resumes.map((resume) => (

            <div
              key={resume._id}
              style={styles.card}
            >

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

                            <button
                onClick={() =>
                  navigate(
                    "/resume-builder",
                    {
                      state: resume
                    }
                  )
                }
              >
                Edit
              </button>

              <button
                style={styles.deleteBtn}
                onClick={() =>
                  deleteResume(resume._id)
                }
              >
                Delete Resume
              </button>


            </div>
          ))}

        </div>
      )}

    </div>
  );
}



const styles = {

  container: {
    padding: "40px",
    minHeight: "100vh",
    background: "#f4f4f4"
  },

  heading: {
    marginBottom: "30px",
    fontSize: "32px"
  },

  emptyBox: {
    background: "#fff",
    padding: "40px",
    borderRadius: "12px"
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "25px"
  },

  card: {
    background: "#fff",
    padding: "25px",
    borderRadius: "14px",
    boxShadow: "0 0 10px rgba(0,0,0,0.08)"
  },

  deleteBtn: {
    marginTop: "20px",
    padding: "12px",
    width: "100%",
    border: "none",
    borderRadius: "8px",
    background: "crimson",
    color: "#fff",
    cursor: "pointer",
    fontSize: "16px"
  }
};

export default MyResumes;