import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = [
  { path: "/dashboard", label: "Dashboard", icon: "📊" },
  { path: "/resume-builder", label: "Build Resume", icon: "📝" },
  { path: "/my-resumes", label: "My Resumes", icon: "📁" },
  { path: "/jobs", label: "Job Matches", icon: "💼" },
  { path: "/career", label: "Career AI", icon: "🎯" },
  { path: "/interview-prep", label: "Interview Prep", icon: "🎤" },
  { path: "/profile", label: "Profile", icon: "👤" }
];

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-icon">✨</span>
        <h2>ResumGeniusAI</h2>
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => (
          <button
            key={link.path}
            type="button"
            className={`sidebar-link ${location.pathname === link.path ? "active" : ""}`}
            onClick={() => navigate(link.path)}
          >
            <span>{link.icon}</span> {link.label}
          </button>
        ))}

        {user?.role === "admin" && (
          <button
            type="button"
            className={`sidebar-link ${location.pathname === "/admin" ? "active" : ""}`}
            onClick={() => navigate("/admin")}
          >
            <span>⚙️</span> Admin Panel
          </button>
        )}
      </nav>

      <button
        type="button"
        className="sidebar-logout"
        onClick={() => {
          logout();
          navigate("/login");
        }}
      >
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;
