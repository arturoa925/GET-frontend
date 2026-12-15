import { useState } from "react";
import Chip from "./ui/Chip";
import { TOPICS } from "../lib/topics";

function normalizeTopic(value) {
  return String(value || "").trim().replace(/\s+/g, " ").slice(0, 40);
}

const TopicPosts = ({ topics: selectedTopics = [], setTopics }) => {
  const [customDraft, setCustomDraft] = useState("");

  const selected = Array.isArray(selectedTopics) ? selectedTopics : [];
  const customSelected = selected.filter((topic) => !TOPICS.includes(topic));

  const commitTopics = (next) => {
    setTopics(next);
  };

  const handleTopicChange = (topic) => {
    const updatedTopics = selected.includes(topic)
      ? selected.filter((t) => t !== topic)
      : [...selected, topic];
    commitTopics(updatedTopics);
  };

  const addCustomTopic = () => {
    const topic = normalizeTopic(customDraft);
    if (!topic) return;
    if (selected.some((t) => t.toLowerCase() === topic.toLowerCase())) {
      setCustomDraft("");
      return;
    }
    // Post-only tag — never written into TOPICS presets
    commitTopics([...selected, topic]);
    setCustomDraft("");
  };

  const onCustomKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addCustomTopic();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Topic tags">
        {TOPICS.map((topic) => (
          <Chip
            key={topic}
            active={selected.includes(topic)}
            onClick={() => handleTopicChange(topic)}
          >
            {topic}
          </Chip>
        ))}
      </div>

      {customSelected.length > 0 && (
        <div className="flex flex-wrap gap-2" aria-label="Custom topics for this post">
          {customSelected.map((topic) => (
            <Chip
              key={`custom-${topic}`}
              active
              onClick={() => handleTopicChange(topic)}
              title="Remove custom topic"
            >
              {topic}
              <span className="ml-1.5 opacity-70" aria-hidden="true">
                ×
              </span>
            </Chip>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="sr-only" htmlFor="custom-topic">
          Add a custom topic for this post
        </label>
        <input
          id="custom-topic"
          type="text"
          className="input-field sm:flex-1"
          placeholder="Add a custom topic for this post…"
          value={customDraft}
          maxLength={40}
          onChange={(e) => setCustomDraft(e.target.value)}
          onKeyDown={onCustomKeyDown}
        />
        <button
          type="button"
          className="btn-ghost shrink-0 !text-xs"
          onClick={addCustomTopic}
          disabled={!normalizeTopic(customDraft)}
        >
          Add topic
        </button>
      </div>
      <p className="text-[11px] text-muted dark:text-muted-dark">
        Custom topics apply to this insight only — they are not added to the
        preset list.
      </p>
    </div>
  );
};

export default TopicPosts;
