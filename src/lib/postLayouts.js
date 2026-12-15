/** Visual layout presets for rich posts (composer + feed). */

export const LAYOUT_OPTIONS = [
  {
    id: "standard",
    label: "Standard",
    hint: "Balanced feed card",
  },
  {
    id: "spotlight",
    label: "Spotlight",
    hint: "Bold title emphasis",
  },
  {
    id: "compact",
    label: "Compact",
    hint: "Dense, scannable",
  },
  {
    id: "article",
    label: "Article",
    hint: "Long-form reading column",
  },
  {
    id: "page",
    label: "Page",
    hint: "Editorial full page",
  },
];

export const LAYOUT_IDS = LAYOUT_OPTIONS.map((o) => o.id);

/** Shell chrome around title + body (feed card & compose preview). */
export function getLayoutChrome(layout) {
  switch (layout) {
    case "spotlight":
      return {
        article:
          "relative overflow-hidden rounded-xl border border-line bg-canvas px-5 py-8 sm:px-8 sm:py-10 dark:border-line-dark dark:bg-canvas-dark",
        articleCompact:
          "relative flex flex-col overflow-hidden rounded-xl border border-line bg-canvas p-6 sm:p-8 dark:border-line-dark",
        inner: "flex items-start gap-3 sm:gap-4",
        meta: "text-xs uppercase tracking-[0.14em] text-muted dark:text-muted-dark",
        title:
          "mt-3 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl dark:text-ink-dark",
        titlePreview:
          "mt-2 font-display text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark",
        bodyWrap: "mt-5 border-t border-line/80 pt-5 dark:border-line-dark/80",
        avatar: "h-10 w-10 sm:h-11 sm:w-11",
        showKicker: true,
        kicker: "Spotlight",
      };
    case "compact":
      return {
        article: "border-b border-line py-3.5 dark:border-line-dark",
        articleCompact:
          "flex h-full flex-col rounded-md border border-line p-3.5 dark:border-line-dark",
        inner: "flex items-start gap-2.5",
        meta: "text-[11px] text-muted dark:text-muted-dark",
        title:
          "mt-0.5 font-display text-base font-semibold leading-snug tracking-tight text-ink dark:text-ink-dark",
        titlePreview:
          "font-display text-base font-semibold leading-snug tracking-tight text-ink dark:text-ink-dark",
        bodyWrap: "mt-1.5",
        avatar: "h-7 w-7",
        showKicker: false,
        kicker: null,
      };
    case "article":
      return {
        article:
          "mx-auto max-w-[720px] border-b border-line px-1 py-8 sm:py-10 dark:border-line-dark",
        articleCompact:
          "mx-auto flex max-w-[720px] flex-col rounded-lg border border-line px-5 py-7 sm:px-7 sm:py-8 dark:border-line-dark",
        inner: "flex flex-col",
        meta: "text-xs text-muted dark:text-muted-dark",
        title:
          "mt-4 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl dark:text-ink-dark",
        titlePreview:
          "mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-ink dark:text-ink-dark",
        bodyWrap: "mt-6",
        avatar: "h-8 w-8",
        showKicker: true,
        kicker: "Article",
        stackAuthor: true,
      };
    case "page":
      return {
        article:
          "relative border border-line bg-canvas px-5 py-8 sm:px-8 sm:py-10 dark:border-line-dark dark:bg-canvas-dark",
        articleCompact:
          "relative flex h-full flex-col border border-line bg-canvas p-5 sm:p-6 dark:border-line-dark",
        inner: "flex flex-col",
        meta: "text-xs uppercase tracking-[0.18em] text-accent",
        title:
          "mt-3 max-w-3xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-[2.35rem] sm:leading-[1.15] dark:text-ink-dark",
        titlePreview:
          "mt-2 font-display text-3xl font-semibold tracking-tight text-ink dark:text-ink-dark",
        bodyWrap:
          "mt-6 grid gap-6 border-t border-line pt-6 sm:grid-cols-[minmax(0,1fr)] dark:border-line-dark",
        avatar: "h-9 w-9",
        showKicker: true,
        kicker: "Page",
        pageRule: true,
        stackAuthor: true,
      };
    default:
      return {
        article:
          "border-b border-line py-6 sm:py-8 dark:border-line-dark",
        articleCompact:
          "flex flex-col rounded-xl border border-line px-5 py-6 sm:px-6 sm:py-7 dark:border-line-dark",
        inner: "flex items-start gap-3 sm:gap-4",
        meta: "text-xs text-muted dark:text-muted-dark",
        title:
          "mt-2.5 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl sm:leading-snug dark:text-ink-dark",
        titlePreview:
          "mt-2 font-display text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark",
        bodyWrap: "mt-4",
        avatar: "h-10 w-10 sm:h-11 sm:w-11",
        showKicker: false,
        kicker: null,
      };
  }
}

export const BODY_LAYOUT_CLASSES = {
  standard:
    "space-y-4 text-[15px] leading-[1.7] text-ink/90 sm:text-base sm:leading-relaxed dark:text-ink-dark/90",
  spotlight:
    "space-y-4 text-base leading-relaxed first:[&>p]:text-base first:[&>p]:sm:text-lg sm:text-[1.05rem]",
  compact: "space-y-1.5 text-[13px] leading-snug",
  article:
    "space-y-5 text-[15px] leading-[1.75] first:[&>p]:text-lg first:[&>p]:leading-relaxed sm:text-base sm:first:[&>p]:text-xl",
  page: "space-y-4 text-sm leading-relaxed sm:text-[15px] sm:leading-[1.7]",
};

export const HEADING_LAYOUT_CLASSES = {
  standard: {
    2: "font-display text-xl font-semibold tracking-tight text-ink dark:text-ink-dark",
    3: "font-display text-lg font-semibold tracking-tight text-ink dark:text-ink-dark",
  },
  spotlight: {
    2: "font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl dark:text-ink-dark",
    3: "font-display text-lg font-semibold tracking-tight text-ink dark:text-ink-dark",
  },
  compact: {
    2: "font-display text-sm font-semibold tracking-tight text-ink dark:text-ink-dark",
    3: "font-display text-sm font-medium tracking-tight text-ink dark:text-ink-dark",
  },
  article: {
    2: "font-display text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark",
    3: "font-display text-lg font-semibold tracking-tight text-ink dark:text-ink-dark",
  },
  page: {
    2: "font-display text-xl font-semibold tracking-tight text-ink dark:text-ink-dark",
    3: "border-l-2 border-accent pl-3 font-display text-base font-semibold tracking-tight text-ink dark:text-ink-dark",
  },
};
