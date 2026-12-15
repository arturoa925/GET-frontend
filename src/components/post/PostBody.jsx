import { MarkdownText } from "./markdownInline";
import PollWidget from "./PollWidget";
import { ensurePages, parseDocument } from "../../lib/postDocument";
import {
  BODY_LAYOUT_CLASSES,
  HEADING_LAYOUT_CLASSES,
} from "../../lib/postLayouts";

function PostBody({
  content,
  postId,
  className = "",
  interactivePoll = true,
  pageIndex = null,
  showPoll,
}) {
  const doc = parseDocument(content);
  const pages = ensurePages(doc);
  const layout = doc.layout || "standard";
  const bodyClass = BODY_LAYOUT_CLASSES[layout] || BODY_LAYOUT_CLASSES.standard;
  const headings =
    HEADING_LAYOUT_CLASSES[layout] || HEADING_LAYOUT_CLASSES.standard;

  const resolvedIndex =
    pageIndex == null
      ? 0
      : Math.min(Math.max(pageIndex, 0), Math.max(pages.length - 1, 0));
  const page = pages[resolvedIndex] || pages[0];
  const blocks = page?.blocks || doc.blocks || [];

  const pollOnLast =
    showPoll !== undefined
      ? showPoll
      : doc.type === "poll" &&
        (pages.length <= 1 || resolvedIndex === pages.length - 1);

  return (
    <div
      className={`${bodyClass} ${
        layout === "article" ? "post-layout-article" : ""
      } ${className}`.trim()}
    >
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          const level = block.level === 3 ? 3 : 2;
          const Tag = level === 3 ? "h3" : "h2";
          return (
            <Tag key={index} className={headings[level]}>
              <MarkdownText text={block.text} />
            </Tag>
          );
        }

        if (block.type === "list") {
          const ListTag = block.ordered ? "ol" : "ul";
          return (
            <ListTag
              key={index}
              className={
                block.ordered
                  ? "list-decimal space-y-1 pl-5 text-ink/90 dark:text-ink-dark/90"
                  : "list-disc space-y-1 pl-5 text-ink/90 dark:text-ink-dark/90"
              }
            >
              {(block.items || []).map((item, itemIndex) => (
                <li key={itemIndex}>
                  <MarkdownText text={item} />
                </li>
              ))}
            </ListTag>
          );
        }

        if (block.type === "code") {
          return (
            <pre
              key={index}
              className="overflow-x-auto rounded-md border border-line bg-ink/[0.03] p-4 font-mono text-[13px] leading-relaxed text-ink dark:border-line-dark dark:bg-ink-dark/[0.06] dark:text-ink-dark"
            >
              <code>{block.text || ""}</code>
            </pre>
          );
        }

        if (block.type !== "paragraph") {
          return null;
        }

        const isLead = layout === "article" && index === 0;

        return (
          <p
            key={index}
            className={`whitespace-pre-wrap text-ink/90 dark:text-ink-dark/90 ${
              isLead ? "post-layout-article-lead" : ""
            }`}
          >
            <MarkdownText text={block.text} />
          </p>
        );
      })}

      {pollOnLast && doc.poll && (
        <PollWidget
          postId={postId}
          poll={doc.poll}
          interactive={interactivePoll}
        />
      )}
    </div>
  );
}

export default PostBody;
