import React from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  return (
    <div className={`toast-note ${toast.type || "success"}`} role="status">
      {toast.type === "error" ? (
        <AlertCircle size={18} />
      ) : (
        <CheckCircle2 size={18} />
      )}
      <span>{toast.message}</span>
      <button onClick={onClose} aria-label="Close">
        <X size={16} />
      </button>
    </div>
  );
}
