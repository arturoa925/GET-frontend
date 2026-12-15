import { useEffect, useState } from "react";
import PostBody from "./PostBody";
import { parseDocument } from "../../lib/postDocument";

function DeckPager({
  content,
  postId,
  interactivePoll = true,
  className = "",
  pageIndex: controlledIndex,
  onPageIndexChange,
}) {
  const doc = parseDocument(content);
  const pages = doc.pages || [];
  const total = pages.length;
  const multi = total > 1;
  const isControlled = controlledIndex != null;
  const [internalIndex, setInternalIndex] = useState(controlledIndex ?? 0);

  useEffect(() => {
    if (!isControlled) {
      setInternalIndex(0);
    }
  }, [postId, total, isControlled]);

  useEffect(() => {
    if (isControlled) return;
    if (internalIndex > total - 1) {
      setInternalIndex(Math.max(0, total - 1));
    }
  }, [internalIndex, total, isControlled]);

  const active = Math.min(
    Math.max(isControlled ? controlledIndex : internalIndex, 0),
    Math.max(total - 1, 0)
  );
  const page = pages[active];
  const isLast = active === total - 1;

  const setActive = (next) => {
    if (isControlled) {
      onPageIndexChange?.(next);
    } else {
      setInternalIndex(next);
    }
  };

  const go = (delta) => {
    const next = active + delta;
    if (next < 0 || next >= total) return;
    setActive(next);
  };

  const onKeyDown = (event) => {
    if (!multi) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    }
  };

  return (
    <div
      className={`outline-none ${className}`.trim()}
      tabIndex={multi ? 0 : undefined}
      onKeyDown={onKeyDown}
      role={multi ? "group" : undefined}
      aria-label={multi ? `Slide ${active + 1} of ${total}` : undefined}
    >
      {multi && (
        <div className="mb-3 flex items-center justify-between gap-3">
          <button
            type="button"
            className="btn-ghost !px-2.5 !py-1 !text-xs disabled:opacity-40"
            onClick={() => go(-1)}
            disabled={active <= 0}
          >
            Prev
          </button>
          <p className="text-xs font-medium tabular-nums text-muted dark:text-muted-dark">
            {active + 1} / {total}
          </p>
          <button
            type="button"
            className="btn-ghost !px-2.5 !py-1 !text-xs disabled:opacity-40"
            onClick={() => go(1)}
            disabled={active >= total - 1}
          >
            Next
          </button>
        </div>
      )}

      {page?.title ? (
        <h4 className="mb-3 font-display text-lg font-semibold tracking-tight text-ink dark:text-ink-dark">
          {page.title}
        </h4>
      ) : null}

      <PostBody
        content={doc}
        postId={postId}
        pageIndex={active}
        showPoll={doc.type === "poll" && isLast}
        interactivePoll={interactivePoll}
      />

      {multi && (
        <div className="mt-4 flex justify-center gap-1.5" aria-hidden="true">
          {pages.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className={`h-1.5 rounded-full transition-all ${
                i === active
                  ? "w-4 bg-accent"
                  : "w-1.5 bg-ink/20 hover:bg-ink/35 dark:bg-ink-dark/30 dark:hover:bg-ink-dark/50"
              }`}
              onClick={() => setActive(i)}
              aria-label={`Go to page ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default DeckPager;
