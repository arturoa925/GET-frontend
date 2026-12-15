import { useNavigate } from "react-router-dom";
import UserAvatar from "../ui/UserAvatar";
import { displayNameOf } from "../../lib/profile";

function RailSection({ title, children }) {
  return (
    <section className="rounded-lg border border-line p-3.5 dark:border-line-dark">
      <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-muted dark:text-muted-dark">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function FeedSideRail({
  trendingTopics = [],
  contributors = [],
  selectedTopics = [],
  onTopicClick,
  className = "",
}) {
  const navigate = useNavigate();

  return (
    <div className={`space-y-4 ${className}`.trim()}>
      <RailSection title="Trending topics">
        {trendingTopics.length === 0 ? (
          <p className="text-xs text-muted dark:text-muted-dark">
            Topics will show up as insights land.
          </p>
        ) : (
          <ul className="space-y-1">
            {trendingTopics.map(({ topic, count }) => {
              const active = selectedTopics.includes(topic);
              return (
                <li key={topic}>
                  <button
                    type="button"
                    onClick={() => onTopicClick?.(topic)}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors ${
                      active
                        ? "bg-accent/10 text-accent"
                        : "text-ink hover:bg-ink/5 dark:text-ink-dark dark:hover:bg-ink-dark/10"
                    }`}
                  >
                    <span className="truncate font-medium">{topic}</span>
                    <span className="shrink-0 tabular-nums text-xs text-muted dark:text-muted-dark">
                      {count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </RailSection>

      <RailSection title="Top contributors">
        {contributors.length === 0 ? (
          <p className="text-xs text-muted dark:text-muted-dark">
            Contributors appear once the feed has authors.
          </p>
        ) : (
          <ul className="space-y-3">
            {contributors.map((person) => {
              const likes =
                person.reputation?.likesReceived ?? person.likesInFeed ?? 0;
              const insights =
                person.reputation?.insightsCount ?? person.insightsInFeed ?? 0;
              return (
                <li key={person.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/profile/${person.id}`)}
                    className="flex w-full items-start gap-2.5 text-left"
                  >
                    <UserAvatar user={person} size="sm" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink dark:text-ink-dark">
                        {displayNameOf(person)}
                      </span>
                      {person.headline ? (
                        <span className="mt-0.5 block truncate text-[11px] leading-snug text-muted dark:text-muted-dark">
                          {person.headline}
                        </span>
                      ) : null}
                      <span className="mt-1 block text-[11px] tabular-nums text-muted dark:text-muted-dark">
                        {likes} likes · {insights} insights
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </RailSection>

      <RailSection title="Weekly prompt">
        <p className="text-sm leading-relaxed text-ink dark:text-ink-dark">
          What’s one thing you debugged this week that you’d tell a teammate
          sooner next time?
        </p>
        <button
          type="button"
          className="btn-primary mt-3 w-full !py-1.5 text-xs"
          onClick={() => navigate("/compose")}
        >
          Share an insight
        </button>
      </RailSection>
    </div>
  );
}

export default FeedSideRail;
