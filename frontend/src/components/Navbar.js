import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiBell,
  FiMoon,
  FiSun,
  FiCheckCircle,
  FiCloudOff,
  FiChevronDown,
  FiGrid,
  FiUser,
  FiSettings,
  FiGift,
  FiLogOut,
  FiLogIn,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import "./Navbar.css";

const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/resume-builder": "Resume Builder",
  "/my-resumes": "My Resumes",
  "/templates": "Resume Templates",
  "/ats-score": "ATS Insights & Optimizer",
  "/jobs": "Recommended Jobs",
  "/career": "AI Career Roadmap",
  "/interview-prep": "Interview Prep",
  "/referrals": "Refer & Earn",
  "/profile": "My Profile",
  "/settings": "Workspace Settings",
  "/notifications": "Notifications",
  "/admin": "Admin Analytics",
};

const Navbar = () => {
  const { user, isGuest, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifications, setNotifications] = useState([]);

  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  const pageTitle = PAGE_TITLES[location.pathname] || "ResumeGeniusAI";

  const notifStorageKey = isGuest
    ? "rg_notifications_guest"
    : `rg_notifications_${user?.id || user?._id || "member"}`;

  useEffect(() => {
    const syncNotifs = () => {
      try {
        const list = JSON.parse(localStorage.getItem(notifStorageKey) || "[]");
        setNotifications(Array.isArray(list) ? list : []);
      } catch {
        setNotifications([]);
      }
    };
    syncNotifs();
    window.addEventListener("rg_notif_updated", syncNotifs);
    return () => window.removeEventListener("rg_notif_updated", syncNotifs);
  }, [notifStorageKey]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    localStorage.setItem(notifStorageKey, JSON.stringify(updated));
    window.dispatchEvent(new Event("rg_notif_updated"));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/templates?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const initials = (user?.name || "G")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="rg-topbar">
      <div className="rg-topbar-left">
        <h1 className="rg-page-title">{pageTitle}</h1>
        {isGuest ? (
          <span
            className="rg-sync-pill"
            style={{ background: "rgba(217, 119, 6, 0.12)", color: "#d97706" }}
            title="Saved locally in browser. Sign in to sync across devices."
          >
            <FiCloudOff /> Guest Mode (Local Save)
          </span>
        ) : (
          <span className="rg-sync-pill">
            <FiCheckCircle /> Synced
          </span>
        )}
      </div>

      <form className="rg-search-box" onSubmit={handleSearchSubmit}>
        <FiSearch className="rg-search-icon" />
        <input
          type="text"
          placeholder="Search resumes, templates, skills..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </form>

      <div className="rg-topbar-right">
        {/* Notification Popup Trigger */}
        <div className="rg-notif-wrapper" ref={notifRef}>
          <button
            className="rg-icon-btn"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setDropdownOpen(false);
            }}
            title="Notifications"
          >
            <FiBell />
            {unreadCount > 0 && <span className="rg-notif-dot" />}
          </button>

          {notifOpen && (
            <div className="rg-notif-popover">
              <div className="rg-notif-popover-header">
                <strong>Notifications ({unreadCount})</strong>
                {notifications.length > 0 && (
                  <button className="rg-notif-mark-btn" onClick={handleMarkAllRead}>
                    Mark all read
                  </button>
                )}
              </div>

              <div className="rg-notif-popover-body">
                {notifications.length === 0 ? (
                  <div className="rg-notif-empty">
                    No new notifications yet. Your resume & ATS updates will show here.
                  </div>
                ) : (
                  notifications.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className={`rg-notif-item ${!item.read ? "unread" : ""}`}
                    >
                      <span className="rg-notif-item-title">{item.title}</span>
                      <p className="rg-notif-item-msg">{item.message}</p>
                      <span className="rg-notif-item-time">{item.time}</span>
                    </div>
                  ))
                )}
              </div>

              <button
                className="rg-notif-view-all"
                onClick={() => {
                  setNotifOpen(false);
                  navigate("/notifications");
                }}
              >
                View All Notifications →
              </button>
            </div>
          )}
        </div>

        {/* Light / Dark Theme Toggle */}
        <button
          className="rg-icon-btn"
          onClick={toggleTheme}
          title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
        >
          {theme === "light" ? <FiMoon /> : <FiSun />}
        </button>

        {/* Guest vs Logged-in Profile */}
        {isGuest ? (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              onClick={() => navigate("/login")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                borderRadius: "10px",
                border: "1px solid var(--border-color)",
                background: "var(--bg-main)",
                color: "var(--text-main)",
                fontSize: "0.84rem",
                fontWeight: 600,
              }}
            >
              <FiLogIn /> Sign In
            </button>
            <button
              onClick={() => navigate("/signup")}
              style={{
                padding: "8px 15px",
                borderRadius: "10px",
                border: "none",
                background: "var(--primary)",
                color: "#ffffff",
                fontSize: "0.84rem",
                fontWeight: 600,
              }}
            >
              Save Free
            </button>
          </div>
        ) : (
          <div className="rg-profile-wrapper" ref={dropdownRef}>
            <button
              className="rg-profile-trigger"
              onClick={() => {
                setDropdownOpen((prev) => !prev);
                setNotifOpen(false);
              }}
            >
              <div className="rg-avatar">{initials}</div>
              <div className="rg-user-meta">
                <span className="rg-user-name">{user?.name}</span>
                <span className="rg-user-plan">
                  {user?.isAdmin ? "Admin" : "Pro Member"}
                </span>
              </div>
              <FiChevronDown />
            </button>

            {dropdownOpen && (
              <div className="rg-dropdown-menu">
                <div className="rg-dropdown-header">
                  <strong>{user?.name}</strong>
                  <small>{user?.email}</small>
                </div>
                <button
                  className="rg-dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate("/dashboard");
                  }}
                >
                  <FiGrid /> Dashboard
                </button>
                <button
                  className="rg-dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate("/profile");
                  }}
                >
                  <FiUser /> My Profile
                </button>
                <button
                  className="rg-dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate("/settings");
                  }}
                >
                  <FiSettings /> Resume Settings
                </button>
                <button
                  className="rg-dropdown-item"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate("/referrals");
                  }}
                >
                  <FiGift /> Refer & Earn
                </button>
                <button
                  className="rg-dropdown-item danger"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                    navigate("/dashboard");
                  }}
                >
                  <FiLogOut /> Log Out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;