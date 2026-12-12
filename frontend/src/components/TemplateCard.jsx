import { useState } from "react";

function TemplateCard({
  template,
  onUse
}) {
  const [hovered, setHovered] =
    useState(false);

  return (
    <div
      className="template-card"
      onMouseEnter={() =>
        setHovered(true)
      }
      onMouseLeave={() =>
        setHovered(false)
      }
    >
      <div className="template-preview">
        <img
          src={template.image}
          alt={template.name}
        />

        {hovered && (
          <div className="template-overlay">

            <button
              className="btn btn-primary"
              onClick={() =>
                onUse(template)
              }
            >
              Use This Template
            </button>

          </div>
        )}
      </div>

      <div className="template-info">
        <h3>
          {template.name}
        </h3>

        <p>
          {template.category}
        </p>
      </div>
    </div>
  );
}

export default TemplateCard;