function pageLabel(page, index) {
  const title = (page.title || "").trim();
  if (title) {
    return `Page ${index + 1}: ${title}`;
  }
  return `Page ${index + 1}`;
}

function PageStrip({
  pages,
  activeIndex,
  onSelect,
  onAdd,
  onDelete,
  onMove,
  onDuplicate,
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {pages.map((page, index) => {
          const active = index === activeIndex;
          return (
            <button
              key={page.id}
              type="button"
              onClick={() => onSelect(index)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-ink text-canvas dark:bg-ink-dark dark:text-canvas-dark"
                  : "border border-line text-ink hover:border-ink/40 dark:border-line-dark dark:text-ink-dark dark:hover:border-ink-dark/40"
              }`}
            >
              {pageLabel(page, index)}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onAdd}
          className="rounded-md border border-dashed border-line px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:border-accent hover:text-accent dark:border-line-dark dark:text-muted-dark"
        >
          Add page
        </button>
      </div>

      {pages.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="rounded-md border border-line px-2.5 py-1 text-xs font-medium text-ink disabled:opacity-40 dark:border-line-dark dark:text-ink-dark"
            onClick={() => onMove(activeIndex, -1)}
            disabled={activeIndex <= 0}
          >
            Move earlier
          </button>
          <button
            type="button"
            className="rounded-md border border-line px-2.5 py-1 text-xs font-medium text-ink disabled:opacity-40 dark:border-line-dark dark:text-ink-dark"
            onClick={() => onMove(activeIndex, 1)}
            disabled={activeIndex >= pages.length - 1}
          >
            Move later
          </button>
          <button
            type="button"
            className="rounded-md border border-line px-2.5 py-1 text-xs font-medium text-ink dark:border-line-dark dark:text-ink-dark"
            onClick={() => onDuplicate(activeIndex)}
          >
            Duplicate page
          </button>
          <button
            type="button"
            className="rounded-md border border-line px-2.5 py-1 text-xs font-medium text-red-600 disabled:opacity-40 dark:border-line-dark"
            onClick={() => onDelete(activeIndex)}
            disabled={pages.length <= 1}
          >
            Delete page
          </button>
        </div>
      )}
    </div>
  );
}

export default PageStrip;
