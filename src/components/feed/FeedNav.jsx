function FeedNav({ mode, onModeChange, className = "" }) {
  const items = [
    { id: "foryou", label: "For you" },
    { id: "following", label: "Following" },
    { id: "topics", label: "Topics" },
  ];

  return (
    <nav
      className={`space-y-1 ${className}`.trim()}
      aria-label="Feed navigation"
    >
      {items.map((item) => {
        const active = mode === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onModeChange?.(item.id)}
            className={`block w-full rounded-md px-2.5 py-2 text-left text-sm font-medium transition-colors ${
              active
                ? "bg-ink text-canvas dark:bg-ink-dark dark:text-canvas-dark"
                : "text-muted hover:bg-ink/5 hover:text-ink dark:text-muted-dark dark:hover:bg-ink-dark/10 dark:hover:text-ink-dark"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

export default FeedNav;
