import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav
  style={{
    padding: "15px 30px",
    background: "#111",
    color: "#fff",
    display: "flex",
    gap: "20px",
    alignItems: "center",
    position: "fixed",
    width: "100%",
    top: 0,
    left: 0,
    zIndex: 1000
  }}
>
      <Link to="/" style={{ marginRight: 10, color: "#fff" }}>Home</Link>

      {token ? (
        <>
          <Link to="/dashboard" style={{ marginRight: 10, color: "#fff" }}>
            Dashboard
          </Link>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/login" style={{ marginRight: 10, color: "#fff" }}>
            Login
          </Link>
          <Link
            to="/my-resumes"
            style={{ marginRight: 10, color: "#fff" }}
          >
            My Resumes
          </Link>
          <Link to="/" style={{ color: "#fff" }}>
            Signup
          </Link>
        </>
      )}
    </nav>
  );
}

export default Navbar;