function wrapSelection(value, start, end, before, after = before) {
  const selected = value.slice(start, end) || "text";
  const next =
    value.slice(0, start) + before + selected + after + value.slice(end);
  const cursor = start + before.length + selected.length + after.length;
  return {
    next,
    selectionStart: start + before.length,
    selectionEnd: cursor - after.length,
  };
}

function prefixLines(value, start, end, prefixFn) {
  const lineStart = value.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
  const lineEndIdx = value.indexOf("\n", end);
  const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx;
  const chunk = value.slice(lineStart, lineEnd);
  const replaced = chunk
    .split("\n")
    .map((line, index) => prefixFn(line, index))
    .join("\n");
  const next = value.slice(0, lineStart) + replaced + value.slice(lineEnd);
  return {
    next,
    selectionStart: lineStart,
    selectionEnd: lineStart + replaced.length,
  };
}

function FormatToolbar({ textareaRef, value, onChange }) {
  const apply = (transform) => {
    const el = textareaRef.current;
    const start = el ? el.selectionStart : 0;
    const end = el ? el.selectionEnd : 0;
    const result = transform(value, start, end);
    onChange(result.next);
    requestAnimationFrame(() => {
      if (!textareaRef.current) return;
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(
        result.selectionStart,
        result.selectionEnd
      );
    });
  };

  const actions = [
    {
      id: "bold",
      label: "Bold",
      run: (v, s, e) => wrapSelection(v, s, e, "**"),
    },
    {
      id: "italic",
      label: "Italic",
      run: (v, s, e) => wrapSelection(v, s, e, "*"),
    },
    {
      id: "heading",
      label: "Heading",
      run: (v, s, e) =>
        prefixLines(v, s, e, (line) =>
          line.replace(/^#{1,3}\s+/, "").replace(/^/, "## ")
        ),
    },
    {
      id: "subheading",
      label: "Subheading",
      run: (v, s, e) =>
        prefixLines(v, s, e, (line) =>
          line.replace(/^#{1,3}\s+/, "").replace(/^/, "### ")
        ),
    },
    {
      id: "bullets",
      label: "Bullet list",
      run: (v, s, e) =>
        prefixLines(v, s, e, (line) => {
          const cleaned = line.replace(/^([-*]|\d+\.)\s+/, "");
          return cleaned ? `- ${cleaned}` : "- ";
        }),
    },
    {
      id: "numbered",
      label: "Numbered list",
      run: (v, s, e) =>
        prefixLines(v, s, e, (line, index) => {
          const cleaned = line.replace(/^([-*]|\d+\.)\s+/, "");
          return cleaned ? `${index + 1}. ${cleaned}` : `${index + 1}. `;
        }),
    },
  ];

  return (
    <div
      className="flex flex-wrap gap-1.5"
      role="toolbar"
      aria-label="Text formatting"
    >
      {actions.map((action) => (
        <button
          key={action.id}
          type="button"
          className="rounded-md border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink/30 dark:border-line-dark dark:bg-canvas-dark dark:text-ink-dark dark:hover:border-ink-dark/40"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => apply(action.run)}
        >
          {action.label}
        </button>
      ))}
    </div>
  );
}

export default FormatToolbar;
