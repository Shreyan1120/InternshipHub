import { useApp } from "../context/useApp.js";

export function Toast() {
  const { toast } = useApp();
  return (
    <div
      className={`toast-banner ${toast.visible ? "visible" : ""}`}
      role="status"
      aria-live="polite"
    >
      {toast.message}
    </div>
  );
}
