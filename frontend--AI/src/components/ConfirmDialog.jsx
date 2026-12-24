import React from "react";
export default function ConfirmDialog({
  title = "Are you sure?",
  message,
  onCancel,
  onConfirm,
  busy = false,
}) {
  return (
    <div className="modal-backdrop-custom" role="presentation">
      <div className="confirm-card" role="dialog" aria-modal="true">
        <div className="confirm-icon">!</div>
        <h5>{title}</h5>
        <p>{message}</p>
        <div className="d-flex justify-content-end gap-2">
          <button className="btn btn-light" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? "Please wait…" : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
