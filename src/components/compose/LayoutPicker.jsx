import { LAYOUT_OPTIONS } from "../../lib/postLayouts";

function LayoutPicker({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {LAYOUT_OPTIONS.map((option) => {
        const active = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            className={`min-w-[8.5rem] flex-1 rounded-md border px-3 py-2.5 text-left transition-colors sm:flex-none ${
              active
                ? "border-accent bg-accent/5 ring-1 ring-accent/25"
                : "border-line hover:border-ink/30 dark:border-line-dark dark:hover:border-ink-dark/40"
            }`}
          >
            <span className="block text-sm font-medium text-ink dark:text-ink-dark">
              {option.label}
            </span>
            <span className="mt-0.5 block text-xs text-muted dark:text-muted-dark">
              {option.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default LayoutPicker;
