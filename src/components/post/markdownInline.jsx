import DOMPurify from "dompurify";

/** Convert a limited markdown subset to sanitized HTML. */
export function markdownInlineToHtml(text = "") {
  let html = String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
  html = html.replace(
    /`([^`]+)`/g,
    '<code class="rounded bg-ink/5 px-1 py-0.5 font-mono text-[0.9em] dark:bg-ink-dark/10">$1</code>'
  );
  html = html.replace(
    /(https?:\/\/[^\s<]+)/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline break-all">$1</a>'
  );

  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["strong", "em", "a", "br", "code"],
    ALLOWED_ATTR: ["href", "target", "rel", "class"],
  });
}

export function MarkdownText({ text, className = "" }) {
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: markdownInlineToHtml(text) }}
    />
  );
}
