import { useEffect, useRef, useState } from "react";
import Modal from "../Modal";
import BASE_URL from "../Config";
import { getSessionToken } from "../../lib/session";

/**
 * Per-post "…" menu for own insights. Delete is never one-click:
 * names the post and requires an explicit confirm in a dialog.
 */
function PostOverflowMenu({ postId, postTitle, onEdit, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (confirmOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [confirmOpen]);

  const handleDelete = async () => {
    const token = getSessionToken();
    if (!token || deleting) return;
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`${BASE_URL}/posts/${postId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error("Failed to delete post.");
      }
      setConfirmOpen(false);
      setOpen(false);
      if (onDeleted) onDeleted(postId);
    } catch (err) {
      setError(err.message || "Could not delete post.");
    } finally {
      setDeleting(false);
    }
  };

  const title = postTitle || "Untitled insight";

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-ink/5 hover:text-ink dark:text-muted-dark dark:hover:bg-ink-dark/10 dark:hover:text-ink-dark"
        aria-label="Post actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true" className="text-lg leading-none">
          ···
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-1 min-w-[10rem] overflow-hidden rounded-md border border-line bg-canvas py-1 shadow-sm dark:border-line-dark dark:bg-canvas-dark"
        >
          <button
            type="button"
            role="menuitem"
            className="block w-full px-3 py-2 text-left text-sm text-ink hover:bg-ink/5 dark:text-ink-dark dark:hover:bg-ink-dark/10"
            onClick={() => {
              setOpen(false);
              onEdit?.();
            }}
          >
            Edit
          </button>
          <button
            type="button"
            role="menuitem"
            className="block w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-500/10"
            onClick={() => {
              setOpen(false);
              setConfirmOpen(true);
            }}
          >
            Delete…
          </button>
        </div>
      )}

      <Modal isOpen={confirmOpen} onClose={() => !deleting && setConfirmOpen(false)}>
        <button
          type="button"
          onClick={() => !deleting && setConfirmOpen(false)}
          className="absolute right-4 top-4 text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
          aria-label="Close"
          disabled={deleting}
        >
          ✕
        </button>
        <h3 className="font-display text-lg font-semibold text-ink dark:text-ink-dark">
          Delete this insight?
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-muted dark:text-muted-dark">
          You’re about to permanently delete{" "}
          <span className="font-medium text-ink dark:text-ink-dark">
            “{title}”
          </span>
          . This cannot be undone.
        </p>
        {error && (
          <p className="mt-3 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setConfirmOpen(false)}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
          >
            {deleting ? "Deleting…" : "Delete insight"}
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default PostOverflowMenu;
