export function exportResumeAsPDF() {
  window.print();
}

const SKILL_GROUPS = [
  { category: "Frontend Development", match: ["html", "html5", "css", "css3", "javascript", "typescript", "react", "react 18", "react.js", "next.js", "redux", "redux toolkit", "tailwind css", "bootstrap"] },
  { category: "Backend Development", match: ["node.js", "express", "express.js", "nestjs", "graphql", "rest api", "restful apis", "websockets", "php", "python", "java", "c++", "c"] },
  { category: "Database", match: ["sql", "mysql", "postgresql", "mongodb", "redis", "firebase"] },
  { category: "Development Tools", match: ["git", "github", "github actions", "vs code", "xampp", "docker", "kubernetes", "aws", "ec2", "s3", "lambda", "jest", "playwright", "ci/cd"] },
  { category: "AI Development Tools", match: ["chatgpt", "google gemini", "claude", "blackbox ai"] },
  { category: "Other Skills", match: ["responsive web design", "ui design", "figma", "ms office", "excel", "tally", "data analysis", "cybersecurity"] },
];

function buildSkillCategoryRows(skills = []) {
  const used = new Set();
  const rows = [];
  SKILL_GROUPS.forEach((grp) => {
    const hits = skills.filter((s) => grp.match.includes(s.toLowerCase()));
    if (hits.length > 0) {
      hits.forEach((h) => used.add(h.toLowerCase()));
      rows.push({ category: grp.category, items: hits });
    }
  });
  const rest = skills.filter((s) => !used.has(s.toLowerCase()));
  if (rest.length > 0) rows.push({ category: "Other Skills", items: rest });
  return rows;
}

export function exportResumeAsWord(resume) {
  const accent = resume.accentColor || "#0b3b36";
  const layout = resume.layoutStyle || "split";
  const isTableLayout = layout === "table-academic";
  const isSplitLayout = layout === "split";
  const photoDataUrl =
    resume.photo && /^data:image\/(jpeg|jpg|png);base64,/i.test(resume.photo) ? resume.photo : "";

  const esc = (str = "") =>
    String(str)
      .replace(/₹/g, "Rs. ")
      .replace(/&/g, "&")
      .replace(/</g, "<")
      .replace(/>/g, ">");

  const contactItems = [
    resume.email,
    resume.phone ? `${resume.countryCode || "+91"} ${resume.phone}` : "",
    [resume.city, resume.state, resume.country].filter(Boolean).join(", "),
    resume.linkedin,
    resume.github,
  ].filter(Boolean);

  const contactLine = contactItems.map(esc).join(" | ");

  const experienceHtml = (resume.experience || [])
    .map(
      (exp) => `
      <div style="margin-bottom:8pt;">
        <div style="font-weight:bold;font-size:10.5pt;color:#0f172a;">${esc(exp.role)}</div>
        <div style="font-size:9pt;color:#475569;margin-bottom:2pt;">${esc(exp.company)} ${
        exp.duration ? "• " + esc(exp.duration) : ""
      }</div>
        <div style="font-size:9.5pt;color:#1e293b;">${esc(exp.description)}</div>
      </div>`
    )
    .join("");

  const projectsHtml = (resume.projects || [])
    .map(
      (p) => `
      <div style="margin-bottom:8pt;">
        <div style="font-weight:bold;font-size:10.5pt;color:#0f172a;">${esc(p.name)} ${
        p.tech ? "(" + esc(p.tech) + ")" : ""
      }</div>
        <div style="font-size:9.5pt;color:#1e293b;">${esc(p.description)}</div>
      </div>`
    )
    .join("");

  const educationHtml = isTableLayout
    ? `<table style="width:100%;border-collapse:collapse;margin-bottom:8pt;font-size:9.5pt;">
        <tr>
          <th style="border:1pt solid #cbd5e1;background:#f1f5f9;padding:5pt;text-align:left;">Degree / Course</th>
          <th style="border:1pt solid #cbd5e1;background:#f1f5f9;padding:5pt;text-align:left;">University / Board</th>
          <th style="border:1pt solid #cbd5e1;background:#f1f5f9;padding:5pt;text-align:left;width:14%;">Year</th>
          <th style="border:1pt solid #cbd5e1;background:#f1f5f9;padding:5pt;text-align:left;width:16%;">Score</th>
        </tr>
        ${(resume.education || [])
          .map(
            (ed) => `
          <tr>
            <td style="border:1pt solid #cbd5e1;padding:5pt;font-weight:bold;">${esc(ed.degree)}</td>
            <td style="border:1pt solid #cbd5e1;padding:5pt;">${esc(ed.institution)}</td>
            <td style="border:1pt solid #cbd5e1;padding:5pt;">${esc(ed.year)}</td>
            <td style="border:1pt solid #cbd5e1;padding:5pt;">${esc(ed.score || "-")}</td>
          </tr>`
          )
          .join("")}
       </table>`
    : (resume.education || [])
        .map(
          (ed) => `
        <div style="margin-bottom:6pt;">
          <div style="font-weight:bold;font-size:10pt;color:#0f172a;">${esc(ed.degree)}</div>
          <div style="font-size:9pt;color:#475569;">${esc(ed.institution)}${
            ed.year ? " • " + esc(ed.year) : ""
          }${ed.score ? " (" + esc(ed.score) + ")" : ""}</div>
        </div>`
        )
        .join("");

  const certHtml = (resume.certifications || [])
    .map(
      (c) =>
        `<li style="font-size:9.5pt;margin-bottom:3pt;">${esc(c.title)} ${
          c.issuer ? "(" + esc(c.issuer) + ")" : ""
        }</li>`
    )
    .join("");

  const customHtml = (resume.customSections || [])
    .map(
      (sec) => `
      <p style="font-size:10.5pt;font-weight:bold;color:${accent};border-bottom:1pt solid #cbd5e1;padding-bottom:2pt;margin:10pt 0 5pt;text-transform:uppercase;">${esc(
        sec.heading
      )}</p>
      <ul style="margin:0 0 6pt 16pt;padding:0;">
        ${(sec.items || "")
          .split("\n")
          .filter(Boolean)
          .map((line) => `<li style="font-size:9.5pt;margin-bottom:2pt;">${esc(line)}</li>`)
          .join("")}
      </ul>`
    )
    .join("");

  let bodyInnerHtml = "";

  if (isSplitLayout) {
    bodyInnerHtml = `
      <table style="width:100%;border-collapse:collapse;">
        <tr>
          <td style="width:33%;background:${accent};color:#ffffff;vertical-align:top;padding:16pt 12pt;">
            ${
              photoDataUrl
                ? `<div style="text-align:center;margin-bottom:10pt;">
                     <img src="${photoDataUrl}" width="84" height="84" style="width:84px;height:84px;border-radius:42px;object-fit:cover;border:2pt solid #ffffff;" />
                   </div>`
                : ""
            }
            <div style="font-size:9.5pt;font-weight:bold;text-transform:uppercase;border-bottom:1pt solid rgba(255,255,255,0.3);padding-bottom:3pt;margin-bottom:6pt;color:#a7f3d0;">Contact</div>
            ${contactItems
              .map((c) => `<div style="font-size:8.5pt;margin-bottom:4pt;word-break:break-word;">${esc(c)}</div>`)
              .join("")}

            ${
              resume.skills?.length
                ? `<div style="font-size:9.5pt;font-weight:bold;text-transform:uppercase;border-bottom:1pt solid rgba(255,255,255,0.3);padding-bottom:3pt;margin:12pt 0 6pt;color:#a7f3d0;">Skills</div>
                   <div style="font-size:8.5pt;line-height:1.5;">${resume.skills.map(esc).join("<br/>")}</div>`
                : ""
            }

            ${
              resume.certifications?.length
                ? `<div style="font-size:9.5pt;font-weight:bold;text-transform:uppercase;border-bottom:1pt solid rgba(255,255,255,0.3);padding-bottom:3pt;margin:12pt 0 6pt;color:#a7f3d0;">Achievements</div>
                   ${resume.certifications
                     .map(
                       (c) =>
                         `<div style="font-size:8.5pt;margin-bottom:5pt;">• ${esc(c.title)} ${
                           c.issuer ? "(" + esc(c.issuer) + ")" : ""
                         }</div>`
                     )
                     .join("")}`
                : ""
            }
          </td>

          <td style="width:67%;vertical-align:top;padding:16pt 16pt;">
            <div style="font-size:18pt;font-weight:bold;color:#0f172a;text-transform:uppercase;">${esc(
              resume.fullName || "YOUR NAME"
            )}</div>
            ${
              resume.jobTitle
                ? `<div style="font-size:10.5pt;font-weight:bold;color:${accent};margin-top:2pt;">${esc(
                    resume.jobTitle
                  )}</div>`
                : ""
            }

            ${
              resume.summary
                ? `<p style="font-size:10pt;font-weight:bold;color:${accent};border-bottom:1pt solid #cbd5e1;padding-bottom:2pt;margin:10pt 0 4pt;text-transform:uppercase;">Professional Summary</p>
                   <p style="font-size:9.5pt;margin:0 0 8pt;">${esc(resume.summary)}</p>`
                : ""
            }

            ${
              experienceHtml
                ? `<p style="font-size:10pt;font-weight:bold;color:${accent};border-bottom:1pt solid #cbd5e1;padding-bottom:2pt;margin:10pt 0 4pt;text-transform:uppercase;">Work Experience</p>${experienceHtml}`
                : ""
            }

            ${
              projectsHtml
                ? `<p style="font-size:10pt;font-weight:bold;color:${accent};border-bottom:1pt solid #cbd5e1;padding-bottom:2pt;margin:10pt 0 4pt;text-transform:uppercase;">Projects</p>${projectsHtml}`
                : ""
            }

            ${
              educationHtml
                ? `<p style="font-size:10pt;font-weight:bold;color:${accent};border-bottom:1pt solid #cbd5e1;padding-bottom:2pt;margin:10pt 0 4pt;text-transform:uppercase;">Education</p>${educationHtml}`
                : ""
            }

            ${customHtml}
          </td>
        </tr>
      </table>
    `;
  } else {
    const categorizedRows = buildSkillCategoryRows(resume.skills || []);
    const skillsHtml = isTableLayout
      ? `<table style="width:100%;border-collapse:collapse;margin-bottom:8pt;font-size:9.5pt;">
          <tr>
            <th style="border:1pt solid #cbd5e1;background:#f1f5f9;padding:5pt;text-align:left;width:30%;">Category</th>
            <th style="border:1pt solid #cbd5e1;background:#f1f5f9;padding:5pt;text-align:left;">Skills</th>
          </tr>
          ${categorizedRows
            .map(
              (r) => `
            <tr>
              <td style="border:1pt solid #cbd5e1;padding:5pt;font-weight:bold;">${esc(r.category)}</td>
              <td style="border:1pt solid #cbd5e1;padding:5pt;">${r.items.map(esc).join(", ")}</td>
            </tr>`
            )
            .join("")}
         </table>`
      : `<p style="font-size:9.5pt;margin:0 0 8pt;">${(resume.skills || []).map(esc).join(" • ")}</p>`;

    bodyInnerHtml = `
      <table style="width:100%;border-collapse:collapse;border-bottom:1.5pt solid ${accent};padding-bottom:7pt;margin-bottom:10pt;">
        <tr>
          <td style="vertical-align:middle;">
            <div style="font-size:18pt;font-weight:bold;color:#0f172a;text-transform:uppercase;">${esc(
              resume.fullName || "YOUR NAME"
            )}</div>
            ${
              resume.jobTitle
                ? `<div style="font-size:11pt;font-weight:bold;color:${accent};margin-top:2pt;">${esc(
                    resume.jobTitle
                  )}</div>`
                : ""
            }
            <div style="font-size:9pt;color:#475569;margin-top:4pt;">${contactLine}</div>
          </td>
          ${
            photoDataUrl
              ? `<td style="width:76pt;text-align:right;vertical-align:middle;">
                   <img src="${photoDataUrl}" width="72" height="72" style="width:72px;height:72px;border-radius:8px;object-fit:cover;border:1pt solid #cbd5e1;" />
                 </td>`
              : ""
          }
        </tr>
      </table>

      ${
        resume.summary
          ? `<p style="font-size:10.5pt;font-weight:bold;color:${accent};border-bottom:1pt solid #cbd5e1;padding-bottom:2pt;margin:8pt 0 4pt;text-transform:uppercase;">Professional Summary</p>
             <p style="font-size:9.5pt;margin:0 0 8pt;">${esc(resume.summary)}</p>`
          : ""
      }

      ${
        resume.skills?.length
          ? `<p style="font-size:10.5pt;font-weight:bold;color:${accent};border-bottom:1pt solid #cbd5e1;padding-bottom:2pt;margin:8pt 0 4pt;text-transform:uppercase;">Skills</p>${skillsHtml}`
          : ""
      }

      ${
        experienceHtml
          ? `<p style="font-size:10.5pt;font-weight:bold;color:${accent};border-bottom:1pt solid #cbd5e1;padding-bottom:2pt;margin:8pt 0 4pt;text-transform:uppercase;">Work Experience</p>${experienceHtml}`
          : ""
      }

      ${
        projectsHtml
          ? `<p style="font-size:10.5pt;font-weight:bold;color:${accent};border-bottom:1pt solid #cbd5e1;padding-bottom:2pt;margin:8pt 0 4pt;text-transform:uppercase;">Projects</p>${projectsHtml}`
          : ""
      }

      ${
        educationHtml
          ? `<p style="font-size:10.5pt;font-weight:bold;color:${accent};border-bottom:1pt solid #cbd5e1;padding-bottom:2pt;margin:8pt 0 4pt;text-transform:uppercase;">Education</p>${educationHtml}`
          : ""
      }

      ${
        certHtml
          ? `<p style="font-size:10.5pt;font-weight:bold;color:${accent};border-bottom:1pt solid #cbd5e1;padding-bottom:2pt;margin:8pt 0 4pt;text-transform:uppercase;">Certifications & Achievements</p><ul style="margin:0 0 6pt 16pt;padding:0;">${certHtml}</ul>`
          : ""
      }

      ${customHtml}
    `;
  }

  const htmlContent = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office'
          xmlns:w='urn:schemas-microsoft-com:office:word'
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${esc(resume.title || "Resume")}</title>
      <style>
        @page Section1 {
          size: 210mm 297mm;
          margin: ${isSplitLayout ? "8mm 8mm 8mm 8mm" : "14mm 15mm 14mm 15mm"};
        }
        div.Section1 { page: Section1; }
        body { font-family: Calibri, Arial, sans-serif; color: #1e293b; line-height: 1.38; }
      </style>
    </head>
    <body>
      <div class="Section1">${bodyInnerHtml}</div>
    </body>
    </html>
  `;

  const blob = new Blob(["\ufeff", htmlContent], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${(resume.fullName || resume.title || "Resume").replace(/\s+/g, "_")}_${layout}.doc`;
  link.click();
  URL.revokeObjectURL(url);
}