export default function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div
      id="globalToast"
      className={`toast show ${toast.tone === "error" ? "toast--error" : ""}`}
      role="status"
      aria-live="polite"
    >
      {toast.message}
    </div>
  );
}
