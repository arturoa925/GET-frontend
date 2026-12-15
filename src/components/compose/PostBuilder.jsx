import { useMemo, useRef, useState } from "react";
import FormatToolbar from "./FormatToolbar";
import LayoutPicker from "./LayoutPicker";
import PageStrip from "./PageStrip";
import PollEditor from "./PollEditor";
import DeckPager from "../post/DeckPager";
import TopicPosts from "../TopicPosts";
import {
  createComposerPage,
  createEmptyPoll,
  documentFromComposer,
  documentToPlainText,
  pollIsReadyToPublish,
  resolvePollType,
  serializeDocument,
} from "../../lib/postDocument";
import { getLayoutChrome } from "../../lib/postLayouts";

function ToolSection({ title, description, children, className = "" }) {
  return (
    <section className={`space-y-3 ${className}`.trim()}>
      <header className="space-y-1">
        <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">
          {title}
        </h2>
        {description ? (
          <p className="text-xs text-muted dark:text-muted-dark">{description}</p>
        ) : null}
      </header>
      {children}
    </section>
  );
}

function PollFeedPreview({ title, draftDoc, pollType }) {
  const chrome = getLayoutChrome("standard");
  const displayTitle = title.trim() || draftDoc?.poll?.question || "Untitled poll";

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted dark:text-muted-dark">
        Live preview · same controls as the feed
      </p>
      <article className={chrome.articleCompact}>
        <div className={`${chrome.inner} h-full`}>
          <div className="min-w-0 flex-1">
            <h2 className={chrome.title}>{displayTitle}</h2>
            <div className={chrome.bodyWrap}>
              <DeckPager
                content={draftDoc}
                postId={`preview:${pollType}`}
                interactivePoll
              />
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

function PostBuilder({
  title,
  onTitleChange,
  topics,
  onTopicsChange,
  onPublish,
  publishing = false,
  oEmbedData,
  linkPreview,
  onBodyChange,
}) {
  const textareaRef = useRef(null);
  const [type, setType] = useState("note");
  const [layout, setLayout] = useState("standard");
  const [pages, setPages] = useState(() => [createComposerPage()]);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [poll, setPoll] = useState(() => createEmptyPoll("single"));
  const [showPreview, setShowPreview] = useState(true);

  const isPoll = type === "poll";
  const pollType = resolvePollType(poll);
  const safeIndex = Math.min(activePageIndex, Math.max(pages.length - 1, 0));
  const activePage = pages[safeIndex] || pages[0];
  const effectiveLayout = isPoll ? "standard" : layout;

  const draftDoc = useMemo(
    () =>
      documentFromComposer({
        type,
        layout: effectiveLayout,
        pages: isPoll
          ? [{ id: "poll-preview", title: "", markdown: "" }]
          : pages,
        poll: isPoll ? poll : null,
      }),
    [type, effectiveLayout, pages, poll, isPoll]
  );

  const chrome = getLayoutChrome(layout);

  const notifyBodyChange = (nextPages) => {
    onBodyChange?.(
      documentToPlainText(
        documentFromComposer({
          type,
          layout: effectiveLayout,
          pages: nextPages,
          poll: isPoll ? poll : null,
        })
      )
    );
  };

  const updateActivePage = (patch) => {
    setPages((prev) => {
      const next = prev.map((page, index) =>
        index === safeIndex ? { ...page, ...patch } : page
      );
      notifyBodyChange(next);
      return next;
    });
  };

  const handleMarkdownChange = (nextMarkdown) => {
    updateActivePage({ markdown: nextMarkdown });
  };

  const handleAddPage = () => {
    const page = createComposerPage({ title: "" });
    setPages((prev) => {
      const next = [...prev, page];
      notifyBodyChange(next);
      setActivePageIndex(next.length - 1);
      return next;
    });
  };

  const handleDeletePage = (index) => {
    if (pages.length <= 1) return;
    setPages((prev) => {
      const next = prev.filter((_, i) => i !== index);
      notifyBodyChange(next);
      return next;
    });
    setActivePageIndex((current) => {
      if (index < current) return current - 1;
      if (index === current) return Math.max(0, current - 1);
      return current;
    });
  };

  const handleMovePage = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      notifyBodyChange(next);
      return next;
    });
    setActivePageIndex(target);
  };

  const handleDuplicatePage = (index) => {
    const source = pages[index];
    if (!source) return;
    const copy = createComposerPage({
      title: source.title ? `${source.title} copy` : "",
      markdown: source.markdown,
    });
    setPages((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      notifyBodyChange(next);
      return next;
    });
    setActivePageIndex(index + 1);
  };

  const resolvePublishTitle = () => {
    const trimmed = title.trim();
    if (trimmed) return trimmed;
    if (isPoll) return (poll?.question || "").trim();
    return "";
  };

  const handlePublish = () => {
    const publishTitle = resolvePublishTitle();
    if (!publishTitle) return;
    if (isPoll) {
      if (!pollIsReadyToPublish(poll)) return;
    } else {
      const hasBody = pages.some((page) => page.markdown.trim());
      if (!hasBody) return;
    }

    const content = serializeDocument(
      documentFromComposer({
        type,
        layout: effectiveLayout,
        pages: isPoll
          ? [{ id: "poll-body", title: "", markdown: "" }]
          : pages,
        poll: isPoll ? poll : null,
      })
    );

    onPublish({ title: publishTitle, content, topics });
  };

  const canPublish = isPoll
    ? pollIsReadyToPublish(poll) && Boolean(resolvePublishTitle())
    : Boolean(title.trim()) && pages.some((page) => page.markdown.trim());

  return (
    <div className="space-y-8">
      <ToolSection
        title="1. Post type"
        description="Choose what you are writing. Notes are freeform; polls ask readers to vote."
      >
        <div className="flex flex-wrap gap-2">
          {[
            { id: "note", label: "Note", hint: "Text insight or write-up" },
            { id: "poll", label: "Poll", hint: "Question with options" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setType(tab.id)}
              className={`min-w-[9rem] rounded-md border px-3 py-2.5 text-left transition-colors ${
                type === tab.id
                  ? "border-accent bg-accent/5 ring-1 ring-accent/25"
                  : "border-line hover:border-ink/30 dark:border-line-dark dark:hover:border-ink-dark/40"
              }`}
            >
              <span className="block text-sm font-medium text-ink dark:text-ink-dark">
                {tab.label}
              </span>
              <span className="mt-0.5 block text-xs text-muted dark:text-muted-dark">
                {tab.hint}
              </span>
            </button>
          ))}
        </div>
      </ToolSection>

      {!isPoll && (
        <>
          <ToolSection
            title="2. Layout"
            description="How this post looks in the feed. You can change this anytime."
          >
            <LayoutPicker value={layout} onChange={setLayout} />
          </ToolSection>

          <ToolSection
            title="3. Pages"
            description="Split a longer post into slides. Write one page at a time, then add another."
          >
            <PageStrip
              pages={pages}
              activeIndex={safeIndex}
              onSelect={setActivePageIndex}
              onAdd={handleAddPage}
              onDelete={handleDeletePage}
              onMove={handleMovePage}
              onDuplicate={handleDuplicatePage}
            />
          </ToolSection>
        </>
      )}

      {isPoll && (
        <ToolSection
          title="2. Poll"
          description="Pick a poll type, write the question, then check the live preview — it uses the same controls as the feed."
        >
          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted dark:text-muted-dark">
                Post title (optional)
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="Defaults to your poll question if left blank"
                value={title}
                onChange={(e) => onTitleChange(e.target.value)}
              />
            </div>

            <PollEditor
              poll={poll}
              onChange={(next) => {
                setPoll(next);
              }}
            />

            <PollFeedPreview
              title={title}
              draftDoc={draftDoc}
              pollType={pollType}
            />
          </div>
        </ToolSection>
      )}

      {!isPoll && (
        <ToolSection
          title="4. Write"
          description="Add a post title, then write the active page. Use the formatting buttons to style selected text."
        >
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted dark:text-muted-dark">
                Post title
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="Give the whole post a clear title"
                value={title}
                onChange={(e) => onTitleChange(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted dark:text-muted-dark">
                Page {safeIndex + 1} title (optional)
              </label>
              <input
                type="text"
                className="input-field"
                placeholder={`e.g. Part ${safeIndex + 1}`}
                value={activePage?.title || ""}
                onChange={(e) => updateActivePage({ title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-muted dark:text-muted-dark">
                  Text formatting
                </p>
                <button
                  type="button"
                  className="text-xs font-medium text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
                  onClick={() => setShowPreview((v) => !v)}
                >
                  {showPreview ? "Hide preview" : "Show preview"}
                </button>
              </div>
              <FormatToolbar
                textareaRef={textareaRef}
                value={activePage?.markdown || ""}
                onChange={handleMarkdownChange}
              />
            </div>

            <div
              className={`grid gap-4 ${
                showPreview ? "lg:grid-cols-2" : "grid-cols-1"
              }`}
            >
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted dark:text-muted-dark">
                  Page {safeIndex + 1} body
                </label>
                <textarea
                  ref={textareaRef}
                  key={activePage?.id || safeIndex}
                  className="input-field min-h-[240px] resize-y font-body"
                  placeholder="Write this page… Select text, then use Bold, Heading, or lists above."
                  value={activePage?.markdown || ""}
                  onChange={(e) => handleMarkdownChange(e.target.value)}
                />
              </div>

              {showPreview && (
                <div className="min-h-[240px]">
                  <p className="mb-2 text-xs font-medium text-muted dark:text-muted-dark">
                    Live preview · {layout}
                    {pages.length > 1
                      ? ` · page ${safeIndex + 1} of ${pages.length}`
                      : ""}
                  </p>
                  <div
                    className={`relative ${
                      layout === "standard"
                        ? "surface-panel p-4"
                        : chrome.articleCompact
                    }`}
                  >
                    {chrome.pageRule && (
                      <span
                        className="absolute inset-y-0 left-0 w-1 bg-accent"
                        aria-hidden="true"
                      />
                    )}
                    <div className={chrome.pageRule ? "pl-3 sm:pl-4" : ""}>
                      {chrome.showKicker && (
                        <p className={chrome.meta}>{chrome.kicker}</p>
                      )}
                      <h3 className={chrome.titlePreview}>
                        {title || "Untitled"}
                      </h3>
                      <div className={chrome.bodyWrap}>
                        <DeckPager
                          content={draftDoc}
                          postId="preview"
                          interactivePoll
                          pageIndex={safeIndex}
                          onPageIndexChange={setActivePageIndex}
                        />
                      </div>
                      {!pages.some((p) => p.markdown.trim()) && (
                        <p className="mt-3 text-sm text-muted dark:text-muted-dark">
                          Start writing this page — add more pages from the Pages
                          section above.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </ToolSection>
      )}

      {!isPoll && (oEmbedData || linkPreview) && (
        <ToolSection
          title="Link preview"
          description="Detected from a URL in your writing."
        >
          <div className="space-y-3">
            {oEmbedData && (
              <div className="surface-panel p-4">
                <h3 className="font-display text-base font-semibold">
                  {oEmbedData.title}
                </h3>
                <img
                  src={oEmbedData.thumbnail_url}
                  alt={oEmbedData.title}
                  className="mt-3 w-full rounded-md"
                />
              </div>
            )}
            {linkPreview && (
              <div className="surface-panel p-4">
                <h3 className="font-display text-base font-semibold">
                  {linkPreview.title}
                </h3>
                {linkPreview.image && (
                  <img
                    src={linkPreview.image}
                    alt={linkPreview.title}
                    className="mt-3 w-full rounded-md"
                  />
                )}
                <p className="mt-2 text-sm text-muted dark:text-muted-dark">
                  {linkPreview.description}
                </p>
              </div>
            )}
          </div>
        </ToolSection>
      )}

      <section className="space-y-4 rounded-lg border border-line p-5 dark:border-line-dark">
        <header className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted dark:text-muted-dark">
            Final step
          </p>
          <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">
            Tag topics, then publish
          </h2>
          <p className="text-xs text-muted dark:text-muted-dark">
            {isPoll
              ? "Optional: tag topics, then publish. No body text is required for polls."
              : "Optional: pick topics after you finish writing so readers can find this post. Then publish to the feed."}
          </p>
        </header>

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted dark:text-muted-dark">
            Topics
          </p>
          <TopicPosts
            topics={topics}
            setTopics={(next) => onTopicsChange(next)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4 dark:border-line-dark">
          <button
            type="button"
            className="btn-primary"
            onClick={handlePublish}
            disabled={!canPublish || publishing}
          >
            {publishing ? "Publishing…" : "Publish post"}
          </button>
          {!canPublish && (
            <p className="text-xs text-muted dark:text-muted-dark">
              {isPoll
                ? "Add a poll question (and options when the type needs them)."
                : "Add a title and at least one page with body text first."}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default PostBuilder;
