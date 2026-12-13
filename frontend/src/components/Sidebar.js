import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FiGrid,
  FiPlusCircle,
  FiFileText,
  FiLayout,
  FiBarChart2,
  FiBriefcase,
  FiCompass,
  FiMic,
  FiGift,
  FiUser,
  FiSettings,
  FiShield,
  FiLock,
  FiLogOut,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import "./Sidebar.css";

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, isGuest, logout } = useAuth();
  const { showToast } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/dashboard");
  };

  const handleAccountNavClick = (e, item) => {
    if (isGuest) {
      e.preventDefault();
      showToast(`Please Sign In or Create a Free Account to access ${item.label}.`);
      navigate("/login", { state: { from: item.path } });
    }
  };

  const mainMenu = [
    { label: "Dashboard", path: "/dashboard", icon: <FiGrid /> },
    { label: "Create Resume", path: "/resume-builder", icon: <FiPlusCircle /> },
    { label: "My Resumes", path: "/my-resumes", icon: <FiFileText /> },
    { label: "Templates", path: "/templates", icon: <FiLayout /> },
    { label: "ATS Insights", path: "/ats-score", icon: <FiBarChart2 /> },
  ];

  const aiCareerMenu = [
    { label: "Job Matches", path: "/jobs", icon: <FiBriefcase /> },
    { label: "Career Roadmap", path: "/career", icon: <FiCompass /> },
    { label: "Interview Prep", path: "/interview-prep", icon: <FiMic /> },
  ];

  const accountMenu = [
    { label: "Refer & Earn", path: "/referrals", icon: <FiGift /> },
    { label: "My Profile", path: "/profile", icon: <FiUser /> },
    { label: "Settings", path: "/settings", icon: <FiSettings /> },
  ];

  return (
    <aside className={`rg-sidebar ${collapsed ? "collapsed" : ""}`}>
      <div>
        <div className="rg-sidebar-header">
          <div
            className="rg-brand"
            onClick={() => navigate("/dashboard")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate("/dashboard");
              }
            }}
            role="button"
            tabIndex={0}
            title="Go to Home / Dashboard"
            style={{ cursor: "pointer" }}
          >
            <div className="rg-brand-icon">RG</div>
            {!collapsed && (
              <div className="rg-brand-text">
                <h2>ResumeGeniusAI</h2>
                <span>Smart Career Studio</span>
              </div>
            )}
          </div>
          <button
            type="button"
            className="rg-collapse-btn"
            onClick={(e) => {
              e.stopPropagation();
              setCollapsed(!collapsed);
            }}
            title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
          </button>
        </div>

        <div className="rg-nav-scroll">
          <div>
            {!collapsed && <div className="rg-nav-group-label">Resume Studio</div>}
            <nav className="rg-nav-list">
              {mainMenu.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `rg-nav-item ${isActive ? "active" : ""}`
                  }
                >
                  <span className="rg-nav-icon">{item.icon}</span>
                  {!collapsed && <span>{item.label}</span>}
                  {collapsed && <span className="rg-tooltip">{item.label}</span>}
                </NavLink>
              ))}
            </nav>
          </div>

          <div>
            {!collapsed && <div className="rg-nav-group-label">AI Career Suite</div>}
            <nav className="rg-nav-list">
              {aiCareerMenu.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `rg-nav-item ${isActive ? "active" : ""}`
                  }
                >
                  <span className="rg-nav-icon">{item.icon}</span>
                  {!collapsed && <span>{item.label}</span>}
                  {collapsed && <span className="rg-tooltip">{item.label}</span>}
                </NavLink>
              ))}
            </nav>
          </div>

          <div>
            {!collapsed && <div className="rg-nav-group-label">Account</div>}
            <nav className="rg-nav-list">
              {accountMenu.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={(e) => handleAccountNavClick(e, item)}
                  className={({ isActive }) =>
                    `rg-nav-item ${!isGuest && isActive ? "active" : ""}`
                  }
                  style={isGuest ? { opacity: 0.78 } : undefined}
                >
                  <span className="rg-nav-icon">{item.icon}</span>
                  {!collapsed && (
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flex: 1,
                      }}
                    >
                      <span>{item.label}</span>
                      {isGuest && (
                        <FiLock
                          style={{ fontSize: "0.78rem", opacity: 0.75 }}
                          title="Sign in required"
                        />
                      )}
                    </span>
                  )}
                  {collapsed && (
                    <span className="rg-tooltip">
                      {isGuest ? `${item.label} (Sign In Required)` : item.label}
                    </span>
                  )}
                </NavLink>
              ))}
              {user?.isAdmin && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `rg-nav-item ${isActive ? "active" : ""}`
                  }
                >
                  <span className="rg-nav-icon">
                    <FiShield />
                  </span>
                  {!collapsed && <span>Admin Panel</span>}
                  {collapsed && <span className="rg-tooltip">Admin Panel</span>}
                </NavLink>
              )}
            </nav>
          </div>
        </div>
      </div>

      <div className="rg-sidebar-footer">
        {!collapsed && (
          <div className="rg-pro-badge-card">
            <div className="rg-pro-badge-title">
              {isGuest ? "Guest Workspace" : "AI Career Workspace"}
            </div>
            <div className="rg-pro-badge-desc">
              {isGuest
                ? "Sign in or create a free account to unlock Profile, Settings & Cloud Sync."
                : "All ATS checks, templates & AI tools active on your account."}
            </div>
          </div>
        )}
        {isGuest ? (
          <button
            className="rg-nav-item"
            style={{
              width: "100%",
              background: "rgba(16, 185, 129, 0.18)",
              color: "#6ee7b7",
              border: "none",
            }}
            onClick={() => navigate("/login")}
          >
            <span className="rg-nav-icon">
              <FiUser />
            </span>
            {!collapsed && <span>Sign In to Sync</span>}
            {collapsed && <span className="rg-tooltip">Sign In to Sync</span>}
          </button>
        ) : (
          <button className="rg-logout-btn" onClick={handleLogout}>
            <span className="rg-nav-icon">
              <FiLogOut />
            </span>
            {!collapsed && <span>Log Out</span>}
            {collapsed && <span className="rg-tooltip">Log Out</span>}
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;