import React from "react";

const Footer = () => {
  return (
    <footer style={styles.footer}>
      <div>
        <h3 style={styles.title}>Resume Genius AI</h3>
        <p style={styles.text}>AI Powered Resume Builder</p>
      </div>
      <small style={styles.copy}>
        (c) 2026 Prince Vijayvargiy | All rights reserved.
      </small>
    </footer>
  );
};

const styles = {
  footer: {
    marginTop: "32px",
    padding: "22px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
    borderRadius: 8,
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.05)"
  },
  title: {
    margin: 0,
    color: "#2563eb",
    fontSize: 18,
    fontWeight: 800
  },
  text: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: 14
  },
  copy: {
    color: "#64748b",
    fontWeight: 600,
    whiteSpace: "nowrap"
  }
};

export default Footer;
