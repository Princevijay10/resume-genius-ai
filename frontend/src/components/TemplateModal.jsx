import { useNavigate } from "react-router-dom";

function TemplateModal({
  open,
  onClose,
  template
}) {
  const navigate =
    useNavigate();

  if (!open) return null;

  const handleCreate =
    () => {
      navigate(
        "/resume-builder",
        {
          state: {
            template:
              template?.id
          }
        }
      );
    };

  const handleUpload =
    () => {
      navigate(
        "/resume-builder",
        {
          state: {
            template:
              template?.id,
            openUpload:
              true
          }
        }
      );
    };

  return (
    <div className="template-modal-backdrop">

      <div className="template-modal">

        <button
          className="close-modal"
          onClick={onClose}
        >
          ✕
        </button>

        <h2>
          {template?.name}
        </h2>

        <p>
          Choose how you
          want to create
          your resume
        </p>

        <div
          style={{
            display: "flex",
            gap: "15px",
            marginTop: "20px"
          }}
        >
          <button
            className="btn btn-primary"
            onClick={
              handleCreate
            }
          >
            Create Resume
          </button>

          <button
            className="btn btn-secondary"
            onClick={
              handleUpload
            }
          >
            Upload Resume
          </button>
        </div>

      </div>

    </div>
  );
}

export default TemplateModal;