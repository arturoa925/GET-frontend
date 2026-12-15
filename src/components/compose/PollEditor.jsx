import {
  POLL_TYPE_OPTIONS,
  createEmptyPoll,
  resolvePollType,
} from "../../lib/postDocument";

function newOptionId() {
  return `opt${Math.random().toString(36).slice(2, 8)}`;
}

function PollEditor({ poll, onChange }) {
  const pollType = resolvePollType(poll);
  const options = poll?.options || [];
  const needsOptions = pollType === "single" || pollType === "multiple";

  const update = (patch) => {
    onChange({ ...poll, ...patch });
  };

  const setPollType = (nextType) => {
    const next = createEmptyPoll(nextType);
    onChange({
      ...next,
      question: poll?.question || "",
      options:
        nextType === "single" || nextType === "multiple"
          ? options.length >= 2
            ? options
            : next.options
          : next.options,
      maxRating: poll?.maxRating || next.maxRating,
    });
  };

  const updateOption = (id, label) => {
    update({
      options: options.map((opt) =>
        opt.id === id ? { ...opt, label } : opt
      ),
    });
  };

  const addOption = () => {
    if (options.length >= 6) return;
    update({
      options: [...options, { id: newOptionId(), label: "" }],
    });
  };

  const removeOption = (id) => {
    if (options.length <= 2) return;
    update({
      options: options.filter((opt) => opt.id !== id),
    });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted dark:text-muted-dark">
          Poll type
        </p>
        <div className="flex flex-wrap gap-2">
          {POLL_TYPE_OPTIONS.map((option) => {
            const active = pollType === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setPollType(option.id)}
                className={`min-w-[9.5rem] flex-1 rounded-md border px-3 py-2.5 text-left transition-colors sm:flex-none ${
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
      </div>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-muted dark:text-muted-dark">
          Question
        </span>
        <input
          type="text"
          className="input-field"
          placeholder={
            pollType === "rating"
              ? "How would you rate this?"
              : pollType === "yesno"
                ? "Ask a yes-or-no question…"
                : pollType === "text"
                  ? "What should people answer?"
                  : "Ask the community…"
          }
          value={poll?.question || ""}
          onChange={(e) => update({ question: e.target.value })}
        />
      </label>

      {needsOptions && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted dark:text-muted-dark">
            Answer options
          </p>
          {options.map((option, index) => (
            <div key={option.id} className="flex items-center gap-2">
              <input
                type="text"
                className="input-field"
                placeholder={`Option ${index + 1}`}
                value={option.label}
                onChange={(e) => updateOption(option.id, e.target.value)}
              />
              <button
                type="button"
                className="shrink-0 rounded-md border border-line px-2.5 py-2 text-xs font-medium text-muted hover:text-ink disabled:opacity-40 dark:border-line-dark dark:text-muted-dark dark:hover:text-ink-dark"
                onClick={() => removeOption(option.id)}
                disabled={options.length <= 2}
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            className="rounded-md border border-dashed border-line px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-40 dark:border-line-dark dark:text-muted-dark"
            onClick={addOption}
            disabled={options.length >= 6}
          >
            Add option
          </button>
        </div>
      )}

      {pollType === "rating" && (
        <p className="text-xs text-muted dark:text-muted-dark">
          Voters pick a number from 1 to 5. Results show the average rating.
        </p>
      )}

      {pollType === "yesno" && (
        <p className="text-xs text-muted dark:text-muted-dark">
          Voters choose Yes or No. Results show the split as percentages.
        </p>
      )}

      {pollType === "text" && (
        <p className="text-xs text-muted dark:text-muted-dark">
          Voters submit a short written answer. Answers are listed under the
          question (demo data stays on this device).
        </p>
      )}
    </div>
  );
}

export default PollEditor;
