import { useEffect } from "react";

/* Generic modal — uses the vanilla .es-modal-backdrop / .es-modal styles. */
export default function Modal({ onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("es-modal-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("es-modal-open");
    };
  }, [onClose]);

  return (
    <div
      className="es-modal-backdrop"
      onClick={(e) => { if (e.target === e.currentTarget || e.target.closest("[data-close]")) onClose(); }}
    >
      <div className="es-modal" role="dialog" aria-modal="true" style={wide ? { width: "min(720px, 100%)" } : undefined}>
        {children}
      </div>
    </div>
  );
}
