import { useState } from "react";
import Chip from "./ui/Chip";
import { TOPICS } from "../lib/topics";

const TopicSelector = ({ setTopics }) => {
  const [selectedTopics, setSelectedTopics] = useState([]);

  const handleTopicChange = (topic) => {
    let updatedTopics;
    if (selectedTopics.includes(topic)) {
      updatedTopics = selectedTopics.filter((t) => t !== topic);
    } else {
      updatedTopics = [...selectedTopics, topic];
    }
    setSelectedTopics(updatedTopics);
    setTopics(updatedTopics);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {TOPICS.map((topic) => (
        <Chip
          key={topic}
          active={selectedTopics.includes(topic)}
          onClick={() => handleTopicChange(topic)}
        >
          {topic}
        </Chip>
      ))}
    </div>
  );
};

export default TopicSelector;
