import ReactDOM from "react-dom";

function Modal({ isOpen, onClose, children }) {
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 z-[9998] flex items-center justify-center bg-ink/50 p-4 dark:bg-black/70"
      onClick={onClose}
    >
      <div
        className="modal-surface relative z-[9999] w-full max-w-lg animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.getElementById("modal-root")
  );
}

export default Modal;
