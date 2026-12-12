import React, { useState, useEffect } from "react";
import { FiBell, FiCheck, FiTrash2, FiInfo } from "react-icons/fi";

const Notifications = () => {
  const [items, setItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("rg_notifications") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("rg_notifications", JSON.stringify(items));
    window.dispatchEvent(new Event("rg_notif_updated"));
  }, [items]);

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearAll = () => {
    setItems([]);
  };

  return (
    <div style={{ maxWidth: "820px", margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.3rem", fontWeight: 700 }}>Activity & Notifications</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", marginTop: "4px" }}>
            Real-time updates from your resume builds and ATS scans
          </p>
        </div>

        {items.length > 0 && (
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={markAllRead}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                borderRadius: "8px",
                border: "1px solid var(--border-color)",
                background: "var(--bg-card)",
                color: "var(--text-main)",
                fontSize: "0.82rem",
                fontWeight: 600,
              }}
            >
              <FiCheck /> Mark all read
            </button>
            <button
              onClick={clearAll}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                borderRadius: "8px",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                background: "rgba(239, 68, 68, 0.08)",
                color: "#ef4444",
                fontSize: "0.82rem",
                fontWeight: 600,
              }}
            >
              <FiTrash2 /> Clear
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            borderRadius: "14px",
            padding: "48px 24px",
            textAlign: "center",
          }}
        >
          <FiBell style={{ fontSize: "2rem", color: "var(--text-muted)", marginBottom: "10px" }} />
          <h3 style={{ fontSize: "1.05rem", fontWeight: 600 }}>No notifications yet</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", marginTop: "6px" }}>
            When you create a resume, run an ATS scan, or update your profile, updates will appear here.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {items.map((n) => (
            <div
              key={n.id}
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-color)",
                borderLeft: n.read ? "1px solid var(--border-color)" : "4px solid var(--primary)",
                borderRadius: "12px",
                padding: "16px 18px",
                display: "flex",
                alignItems: "flex-start",
                gap: "12px",
              }}
            >
              <FiInfo style={{ color: "var(--primary)", marginTop: "3px", fontSize: "1.1rem" }} />
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: "0.95rem", display: "block" }}>{n.title}</strong>
                <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "3px" }}>
                  {n.message}
                </p>
                <small style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>{n.time}</small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;