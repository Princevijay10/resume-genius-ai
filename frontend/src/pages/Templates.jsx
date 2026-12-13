import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FiLayout, FiSearch } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";

const TEMPLATES_CATALOG = [
  {
    id: "tabular-academic",
    name: "Tabular Education & Skills Pro",
    category: "Tabular ATS",
    accentColor: "#0f766e",
    layoutStyle: "table-academic",
    atsRating: "100% ATS",
    desc: "Structured bordered tables for Education (Degree, University, Year) & Skills — ideal for Indian campus & IT hiring.",
  },
  {
    id: "corporate-table-navy",
    name: "Corporate Grid & Matrix",
    category: "Tabular ATS",
    accentColor: "#1e3a8a",
    layoutStyle: "table-academic",
    atsRating: "99% ATS",
    desc: "Navy executive header with structured tabular academic records and categorized skills matrix.",
  },
  {
    id: "modern-emerald",
    name: "Modern Emerald Split",
    category: "Modern",
    accentColor: "#0b3b36",
    layoutStyle: "split",
    atsRating: "98% ATS",
    desc: "Two-column layout with deep teal sidebar, skill badges, and clean right-hand timeline.",
  },
  {
    id: "executive-navy",
    name: "Executive Navy Split",
    category: "Executive",
    accentColor: "#1e3a8a",
    layoutStyle: "split",
    atsRating: "97% ATS",
    desc: "Corporate navy left rail designed for software engineers, analysts, and team leads.",
  },
  {
    id: "minimal-slate",
    name: "Minimalist Single Column",
    category: "ATS Classic",
    accentColor: "#334155",
    layoutStyle: "single",
    atsRating: "99% ATS",
    desc: "Clean single-column classic resume with zero sidebar columns for strict ATS parsers.",
  },
  {
    id: "royal-indigo",
    name: "Product & UI Specialist",
    category: "Creative",
    accentColor: "#4c1d95",
    layoutStyle: "split",
    atsRating: "95% ATS",
    desc: "Balanced visual hierarchy for frontend, UI/UX, and full-stack portfolio showcase.",
  },
];

const Templates = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useTheme();

  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState(searchParams.get("q") || "");

  const filtered = TEMPLATES_CATALOG.filter((tpl) => {
    const matchCat = category === "All" || tpl.category === category;
    const q = query.toLowerCase().trim();
    const matchQ =
      !q ||
      tpl.name.toLowerCase().includes(q) ||
      tpl.desc.toLowerCase().includes(q) ||
      tpl.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const handleUseTemplate = (tpl) => {
    try {
      const existingDraft = JSON.parse(localStorage.getItem("rg_draft_resume") || "{}");
      const updated = {
        ...existingDraft,
        accentColor: tpl.accentColor,
        layoutStyle: tpl.layoutStyle,
      };
      localStorage.setItem("rg_draft_resume", JSON.stringify(updated));
    } catch {
      // ignore
    }
    showToast(`Applied "${tpl.name}" (${tpl.category})`);
    navigate(`/resume-builder?template=${tpl.id}`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "14px",
          padding: "22px 24px",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "14px",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 800 }}>ATS-Optimized Resume Templates</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.86rem", marginTop: "4px" }}>
            Choose between Tabular Education/Skills layouts, Two-Column Split, or Classic Single-Column designs.
          </p>
        </div>

        <div style={{ position: "relative", width: "260px" }}>
          <FiSearch
            style={{
              position: "absolute",
              left: "12px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
            }}
          />
          <input
            type="text"
            placeholder="Search templates..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "9px 12px 9px 34px",
              borderRadius: "9px",
              border: "1px solid var(--border-color)",
              background: "var(--bg-main)",
              color: "var(--text-main)",
              fontSize: "0.84rem",
            }}
          />
        </div>
      </div>

      {/* Category Pills */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        {["All", "Tabular ATS", "Modern", "ATS Classic", "Executive", "Creative"].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            style={{
              padding: "7px 15px",
              borderRadius: "999px",
              border: "1px solid var(--border-color)",
              background: category === cat ? "var(--primary)" : "var(--bg-card)",
              color: category === cat ? "#ffffff" : "var(--text-muted)",
              fontSize: "0.82rem",
              fontWeight: 600,
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Template Cards Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(305px, 1fr))",
          gap: "18px",
        }}
      >
        {filtered.map((tpl) => (
          <div
            key={tpl.id}
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-color)",
              borderRadius: "14px",
              padding: "18px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "14px",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <div>
              {/* Visual Mini Wireframe */}
              <div
                style={{
                  height: "155px",
                  borderRadius: "10px",
                  border: "1px solid var(--border-color)",
                  background: "#ffffff",
                  overflow: "hidden",
                  display: "flex",
                  marginBottom: "14px",
                }}
              >
                {tpl.layoutStyle === "split" && (
                  <>
                    <div style={{ width: "34%", background: tpl.accentColor, padding: "12px" }}>
                      <div style={{ height: "8px", width: "80%", background: "rgba(255,255,255,0.4)", borderRadius: "4px", marginBottom: "8px" }} />
                      <div style={{ height: "5px", width: "65%", background: "rgba(255,255,255,0.25)", borderRadius: "4px", marginBottom: "5px" }} />
                      <div style={{ height: "5px", width: "75%", background: "rgba(255,255,255,0.25)", borderRadius: "4px" }} />
                    </div>
                    <div style={{ flex: 1, padding: "14px" }}>
                      <div style={{ height: "10px", width: "60%", background: tpl.accentColor, borderRadius: "4px", marginBottom: "10px" }} />
                      <div style={{ height: "6px", width: "90%", background: "#e2e8f0", borderRadius: "4px", marginBottom: "6px" }} />
                      <div style={{ height: "6px", width: "82%", background: "#e2e8f0", borderRadius: "4px", marginBottom: "12px" }} />
                      <div style={{ height: "6px", width: "70%", background: "#cbd5e1", borderRadius: "4px" }} />
                    </div>
                  </>
                )}

                {tpl.layoutStyle === "table-academic" && (
                  <div style={{ width: "100%", padding: "12px" }}>
                    <div style={{ height: "10px", width: "48%", background: tpl.accentColor, borderRadius: "4px", marginBottom: "5px" }} />
                    <div style={{ height: "2px", width: "100%", background: tpl.accentColor, marginBottom: "8px" }} />
                    {/* Mini Table Wireframe */}
                    <div style={{ border: "1px solid #cbd5e1", borderRadius: "4px", overflow: "hidden", marginBottom: "8px" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr", background: "#f1f5f9", padding: "4px 6px", gap: "4px" }}>
                        <div style={{ height: "5px", background: tpl.accentColor, borderRadius: "2px" }} />
                        <div style={{ height: "5px", background: tpl.accentColor, borderRadius: "2px" }} />
                        <div style={{ height: "5px", background: tpl.accentColor, borderRadius: "2px" }} />
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr", padding: "4px 6px", gap: "4px", borderTop: "1px solid #e2e8f0" }}>
                        <div style={{ height: "4px", background: "#cbd5e1", borderRadius: "2px" }} />
                        <div style={{ height: "4px", background: "#cbd5e1", borderRadius: "2px" }} />
                        <div style={{ height: "4px", background: "#cbd5e1", borderRadius: "2px" }} />
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr", padding: "4px 6px", gap: "4px", borderTop: "1px solid #e2e8f0" }}>
                        <div style={{ height: "4px", background: "#cbd5e1", borderRadius: "2px" }} />
                        <div style={{ height: "4px", background: "#cbd5e1", borderRadius: "2px" }} />
                        <div style={{ height: "4px", background: "#cbd5e1", borderRadius: "2px" }} />
                      </div>
                    </div>
                    <div style={{ height: "5px", width: "85%", background: "#e2e8f0", borderRadius: "3px" }} />
                  </div>
                )}

                {tpl.layoutStyle === "single" && (
                  <div style={{ width: "100%", padding: "14px" }}>
                    <div style={{ height: "11px", width: "50%", background: tpl.accentColor, borderRadius: "4px", marginBottom: "6px" }} />
                    <div style={{ height: "2px", width: "100%", background: tpl.accentColor, marginBottom: "10px" }} />
                    <div style={{ height: "6px", width: "92%", background: "#e2e8f0", borderRadius: "4px", marginBottom: "6px" }} />
                    <div style={{ height: "6px", width: "85%", background: "#e2e8f0", borderRadius: "4px", marginBottom: "6px" }} />
                    <div style={{ height: "6px", width: "78%", background: "#e2e8f0", borderRadius: "4px" }} />
                  </div>
                )}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--primary)" }}>
                  {tpl.category}
                </span>
                <span
                  style={{
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: "999px",
                    background: "var(--primary-soft)",
                    color: "var(--primary)",
                  }}
                >
                  {tpl.atsRating}
                </span>
              </div>

              <h3 style={{ fontSize: "1.02rem", fontWeight: 700, marginTop: "5px" }}>{tpl.name}</h3>
              <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: "4px" }}>
                {tpl.desc}
              </p>
            </div>

            <button
              onClick={() => handleUseTemplate(tpl)}
              style={{
                width: "100%",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "7px",
                padding: "10px",
                borderRadius: "9px",
                border: "none",
                background: "var(--primary)",
                color: "#ffffff",
                fontSize: "0.85rem",
                fontWeight: 600,
              }}
            >
              <FiLayout /> Use This Template
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Templates;