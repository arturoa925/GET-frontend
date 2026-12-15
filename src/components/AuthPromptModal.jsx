import { useNavigate } from "react-router-dom";
import Modal from "./Modal";

function AuthPromptModal({
  isOpen,
  onClose,
  title = "Sign in to continue",
  message = "Log in or create an account to do that.",
}) {
  const navigate = useNavigate();

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <button
        type="button"
        className="absolute right-3 top-3 text-sm text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
        onClick={onClose}
        aria-label="Close"
      >
        ✕
      </button>
      <h2 className="pr-8 font-display text-xl font-semibold tracking-tight text-ink dark:text-ink-dark">
        {title}
      </h2>
      <p className="mt-2 text-sm text-muted dark:text-muted-dark">{message}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            onClose();
            navigate("/login");
          }}
        >
          Log in
        </button>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            onClose();
            navigate("/register");
          }}
        >
          Create account
        </button>
      </div>
    </Modal>
  );
}

export default AuthPromptModal;
