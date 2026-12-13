import React, { useState } from "react";
import { FiGift, FiCopy, FiCheck, FiUsers, FiAward } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const Referrals = () => {
  const { user } = useAuth();
  const { showToast } = useTheme();
  const [copied, setCopied] = useState(false);

  const code = (user?.name || "PRINCE2026")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 8) + "AI";
  const inviteUrl = `${window.location.origin}/login?ref=${code}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(inviteUrl);
    setCopied(true);
    showToast("Referral invite link copied!");
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "860px" }}>
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "14px",
          padding: "24px",
        }}
      >
        <h2 style={{ fontSize: "1.28rem", fontWeight: 800, marginBottom: "6px" }}>
          <FiGift style={{ verticalAlign: "middle", marginRight: "8px", color: "var(--primary)" }} />
          Refer & Earn AI Studio Credits
        </h2>
        <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: "18px" }}>
          Share your invite link with classmates and colleagues. Both of you unlock premium templates and unlimited ATS audits.
        </p>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input
            type="text"
            readOnly
            value={inviteUrl}
            style={{
              flex: 1,
              minWidth: "240px",
              padding: "11px 14px",
              borderRadius: "10px",
              border: "1px solid var(--border-color)",
              background: "var(--bg-main)",
              color: "var(--text-main)",
              fontSize: "0.85rem",
              fontWeight: 600,
            }}
          />
          <button
            onClick={handleCopy}
            style={{
              padding: "11px 18px",
              borderRadius: "10px",
              border: "none",
              background: "var(--primary)",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.85rem",
              display: "flex",
              alignItems: "center",
              gap: "7px",
              cursor: "pointer",
            }}
          >
            {copied ? <FiCheck /> : <FiCopy />} {copied ? "Copied" : "Copy Invite Link"}
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
        <div style={statCardStyle}>
          <FiUsers style={{ fontSize: "1.4rem", color: "var(--primary)" }} />
          <strong style={{ fontSize: "1.3rem" }}>Referral Code: {code}</strong>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Active personal invite code</span>
        </div>
        <div style={statCardStyle}>
          <FiAward style={{ fontSize: "1.4rem", color: "var(--primary)" }} />
          <strong style={{ fontSize: "1.3rem" }}>Pro Workspace Active</strong>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>All templates & ATS checks unlocked</span>
        </div>
      </div>
    </div>
  );
};

const statCardStyle = {
  background: "var(--bg-card)",
  border: "1px solid var(--border-color)",
  borderRadius: "14px",
  padding: "20px",
  display: "flex",
  flexDirection: "column",
  gap: "6px",
};

export default Referrals;