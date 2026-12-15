import Chip from "./ui/Chip";

const Filters = ({
  topics,
  selectedTopics,
  handleTopicChange,
  onClear,
  layout = "horizontal",
}) => {
  const isVertical = layout === "vertical";

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <label
          htmlFor="topic-filters"
          className="block text-sm font-medium text-ink dark:text-ink-dark"
        >
          Topics
        </label>
        {selectedTopics.length > 0 && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-muted transition-colors hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
          >
            Clear
          </button>
        )}
      </div>
      <div
        id="topic-filters"
        className={
          isVertical
            ? "flex flex-col gap-1.5"
            : "flex flex-wrap gap-2"
        }
      >
        {topics.map((topic) => (
          <Chip
            key={topic}
            active={selectedTopics.includes(topic)}
            onClick={() => handleTopicChange(topic)}
            className={isVertical ? "w-full justify-start !rounded-md" : ""}
          >
            {topic}
          </Chip>
        ))}
      </div>
    </div>
  );
};

export default Filters;
