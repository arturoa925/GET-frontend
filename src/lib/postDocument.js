import { LAYOUT_IDS } from "./postLayouts";

const LAYOUTS = LAYOUT_IDS;
const TYPES = ["note", "poll"];

/** Interactive poll modes. Missing/unknown → single (legacy). */
export const POLL_TYPE_OPTIONS = [
  {
    id: "single",
    label: "Single choice",
    hint: "Pick one option · results as bars",
  },
  {
    id: "multiple",
    label: "Multiple choice",
    hint: "Select one or more options",
  },
  {
    id: "rating",
    label: "Rating scale",
    hint: "Rate from 1 to 5 · shows average",
  },
  {
    id: "yesno",
    label: "Yes / No",
    hint: "Two clear buttons",
  },
  {
    id: "text",
    label: "Short text",
    hint: "Voters type a short answer",
  },
];

export const POLL_TYPES = POLL_TYPE_OPTIONS.map((o) => o.id);

const DEFAULT_CHOICE_OPTIONS = [
  { id: "opt1", label: "" },
  { id: "opt2", label: "" },
];

const YES_NO_OPTIONS = [
  { id: "yes", label: "Yes" },
  { id: "no", label: "No" },
];

export function resolvePollType(poll) {
  const raw = poll?.pollType || poll?.kind;
  if (POLL_TYPES.includes(raw)) return raw;
  if (poll?.allowMultiple) return "multiple";
  return "single";
}

export function createEmptyPoll(pollType = "single") {
  const type = POLL_TYPES.includes(pollType) ? pollType : "single";
  const base = {
    question: "",
    pollType: type,
    allowMultiple: type === "multiple",
    options: DEFAULT_CHOICE_OPTIONS.map((o) => ({ ...o })),
    maxRating: 5,
  };

  if (type === "yesno") {
    return { ...base, options: YES_NO_OPTIONS.map((o) => ({ ...o })) };
  }
  if (type === "rating" || type === "text") {
    return { ...base, options: [] };
  }
  return base;
}

function normalizePollOptions(poll, pollType) {
  if (pollType === "yesno") {
    return YES_NO_OPTIONS.map((o) => ({ ...o }));
  }

  if (pollType === "rating" || pollType === "text") {
    return [];
  }

  const mapped = Array.isArray(poll?.options)
    ? poll.options
        .filter((opt) => opt && (opt.label || opt.id))
        .map((opt, index) => ({
          id: String(opt.id || `opt${index + 1}`),
          label: String(opt.label || "").trim(),
        }))
    : DEFAULT_CHOICE_OPTIONS.map((o) => ({ ...o }));

  const filled = mapped.filter((opt) => opt.label);
  if (filled.length >= 2) return filled;

  return mapped.length >= 2
    ? mapped
    : [
        { id: "opt1", label: mapped[0]?.label || "" },
        { id: "opt2", label: mapped[1]?.label || "" },
      ];
}

export function normalizePoll(poll) {
  if (!poll || typeof poll !== "object") {
    return createEmptyPoll("single");
  }

  const pollType = resolvePollType(poll);
  const maxRating = Math.min(
    10,
    Math.max(3, Number(poll.maxRating) || 5)
  );

  const seedTallies =
    poll.seedTallies && typeof poll.seedTallies === "object"
      ? Object.fromEntries(
          Object.entries(poll.seedTallies).map(([key, value]) => [
            key,
            Number(value) || 0,
          ])
        )
      : null;
  const seedResponses = Array.isArray(poll.seedResponses)
    ? poll.seedResponses.map((item) => String(item || "").trim()).filter(Boolean)
    : null;

  return {
    question: String(poll.question || "").trim(),
    pollType,
    allowMultiple: pollType === "multiple",
    options: normalizePollOptions(poll, pollType),
    maxRating: pollType === "rating" ? maxRating : 5,
    ...(seedTallies ? { seedTallies } : {}),
    ...(seedResponses?.length ? { seedResponses } : {}),
    ...(poll.seedRespondents != null
      ? { seedRespondents: Number(poll.seedRespondents) || 0 }
      : {}),
  };
}

export function pollIsReadyToPublish(poll) {
  const normalized = normalizePoll(poll);
  if (!normalized.question) return false;
  if (
    normalized.pollType === "single" ||
    normalized.pollType === "multiple"
  ) {
    return normalized.options.filter((o) => o.label.trim()).length >= 2;
  }
  return true;
}

function isRichDocument(value) {
  return (
    value &&
    typeof value === "object" &&
    Number(value.v) >= 1 &&
    (Array.isArray(value.blocks) || Array.isArray(value.pages))
  );
}

function newPageId() {
  return `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Turn markdown-ish body text into structured blocks. */
export function markdownToBlocks(markdown) {
  const source = (markdown || "").replace(/\r\n/g, "\n").trim();
  if (!source) {
    return [{ type: "paragraph", text: "" }];
  }

  const lines = source.split("\n");
  const blocks = [];
  let listBuffer = null;

  const flushList = () => {
    if (listBuffer) {
      blocks.push(listBuffer);
      listBuffer = null;
    }
  };

  for (const line of lines) {
    const heading = line.match(/^(#{2,3})\s+(.*)$/);
    const unordered = line.match(/^[-*]\s+(.*)$/);
    const ordered = line.match(/^\d+\.\s+(.*)$/);

    if (heading) {
      flushList();
      blocks.push({
        type: "heading",
        level: heading[1].length,
        text: heading[2].trim(),
      });
      continue;
    }

    if (unordered) {
      if (!listBuffer || listBuffer.ordered) {
        flushList();
        listBuffer = { type: "list", ordered: false, items: [] };
      }
      listBuffer.items.push(unordered[1].trim());
      continue;
    }

    if (ordered) {
      if (!listBuffer || !listBuffer.ordered) {
        flushList();
        listBuffer = { type: "list", ordered: true, items: [] };
      }
      listBuffer.items.push(ordered[1].trim());
      continue;
    }

    flushList();
    if (line.trim() === "") {
      continue;
    }
    blocks.push({ type: "paragraph", text: line });
  }

  flushList();
  return blocks.length ? blocks : [{ type: "paragraph", text: "" }];
}

/** Flatten blocks back to editable markdown. */
export function blocksToMarkdown(blocks = []) {
  return blocks
    .map((block) => {
      if (block.type === "heading") {
        const hashes = "#".repeat(Math.min(Math.max(block.level || 2, 2), 3));
        return `${hashes} ${block.text || ""}`;
      }
      if (block.type === "list") {
        return (block.items || [])
          .map((item, index) =>
            block.ordered ? `${index + 1}. ${item}` : `- ${item}`
          )
          .join("\n");
      }
      return block.text || "";
    })
    .join("\n\n");
}

export function blocksToPlainText(blocks = []) {
  return blocks
    .map((block) => {
      if (block.type === "list") {
        return (block.items || []).join(" ");
      }
      return block.text || "";
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function createEmptyPage({ title = "", markdown = "" } = {}) {
  return {
    id: newPageId(),
    title: String(title || ""),
    blocks: markdownToBlocks(markdown),
  };
}

export function normalizePage(page, index = 0) {
  const blocks =
    Array.isArray(page?.blocks) && page.blocks.length
      ? page.blocks
      : [{ type: "paragraph", text: "" }];

  return {
    id: String(page?.id || `p${index + 1}`),
    title: String(page?.title || "").trim(),
    blocks,
  };
}

/** Prefer pages[]; legacy docs become one page from root blocks. */
export function ensurePages(doc) {
  if (Array.isArray(doc?.pages) && doc.pages.length > 0) {
    return doc.pages.map((page, index) => normalizePage(page, index));
  }

  const blocks =
    Array.isArray(doc?.blocks) && doc.blocks.length
      ? doc.blocks
      : [{ type: "paragraph", text: "" }];

  return [
    {
      id: "p1",
      title: "",
      blocks,
    },
  ];
}

export function flattenPagesToBlocks(pages = []) {
  if (!pages.length) {
    return [{ type: "paragraph", text: "" }];
  }
  return pages[0].blocks?.length
    ? pages[0].blocks
    : [{ type: "paragraph", text: "" }];
}

/** Plain text across every page (link preview / URL scan). */
export function documentToPlainText(doc) {
  const pages = ensurePages(doc);
  return pages
    .map((page) => {
      const title = page.title ? `${page.title} ` : "";
      return `${title}${blocksToPlainText(page.blocks)}`;
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function createEmptyDocument({
  type = "note",
  layout = "standard",
} = {}) {
  const page = createEmptyPage();
  return {
    v: 1,
    type: TYPES.includes(type) ? type : "note",
    layout: LAYOUTS.includes(layout) ? layout : "standard",
    pages: [page],
    blocks: page.blocks,
    poll: type === "poll" ? createEmptyPoll("single") : null,
  };
}

export function parseDocument(raw) {
  if (raw == null) {
    return createEmptyDocument();
  }

  if (typeof raw === "object") {
    if (isRichDocument(raw)) {
      return normalizeDocument(raw);
    }
    return createEmptyDocument();
  }

  const text = String(raw);
  try {
    const parsed = JSON.parse(text);
    if (isRichDocument(parsed)) {
      return normalizeDocument(parsed);
    }
  } catch {
    // Legacy plain string
  }

  return normalizeDocument({
    v: 1,
    type: "note",
    layout: "standard",
    blocks: [{ type: "paragraph", text }],
    poll: null,
  });
}

function normalizeDocument(doc) {
  const type = TYPES.includes(doc.type) ? doc.type : "note";
  const layout = LAYOUTS.includes(doc.layout) ? doc.layout : "standard";
  const pages = ensurePages(doc);
  const blocks = flattenPagesToBlocks(pages);

  let poll = null;
  if (type === "poll") {
    poll = normalizePoll(doc.poll);
  }

  return {
    v: 1,
    type,
    layout,
    pages,
    blocks,
    poll,
  };
}

export function serializeDocument(doc) {
  return JSON.stringify(normalizeDocument(doc));
}

/**
 * Build a document from the multi-page composer.
 * `composerPages`: [{ id?, title, markdown }]
 * Legacy single-markdown still supported via `markdown`.
 */
export function documentFromComposer({
  type,
  layout,
  markdown,
  pages: composerPages,
  poll,
}) {
  let pages;

  if (Array.isArray(composerPages) && composerPages.length > 0) {
    pages = composerPages.map((page, index) =>
      normalizePage(
        {
          id: page.id || newPageId(),
          title: page.title || "",
          blocks: markdownToBlocks(page.markdown || ""),
        },
        index
      )
    );
  } else {
    pages = [
      normalizePage(
        {
          id: "p1",
          title: "",
          blocks: markdownToBlocks(markdown || ""),
        },
        0
      ),
    ];
  }

  return normalizeDocument({
    v: 1,
    type,
    layout,
    pages,
    blocks: flattenPagesToBlocks(pages),
    poll: type === "poll" ? normalizePoll(poll) : null,
  });
}

export function createComposerPage({ title = "", markdown = "" } = {}) {
  return {
    id: newPageId(),
    title,
    markdown,
  };
}

export { LAYOUTS, TYPES, newPageId, YES_NO_OPTIONS };
