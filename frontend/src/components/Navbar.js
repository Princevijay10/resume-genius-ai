import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav style={{ padding: 10, background: "#222", color: "#fff" }}>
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
          <Link to="/" style={{ color: "#fff" }}>
            Signup
          </Link>
        </>
      )}
    </nav>
  );
}

export default Navbar;