import { useNavigate } from "react-router-dom";
import UserAvatar from "./UserAvatar";
import { displayNameOf } from "../../lib/profile";

function reputationLabel(reputation) {
  if (!reputation) return null;
  if (reputation.likesReceived > 0) {
    return `${reputation.likesReceived} likes`;
  }
  if (reputation.insightsCount > 0) {
    return `${reputation.insightsCount} insights`;
  }
  return null;
}

/**
 * Compact author identity for posts/comments.
 * Accepts either a User object or legacy flat props.
 */
function AuthorCard({
  author,
  userId,
  userName,
  displayName,
  imageUrl,
  headline,
  reputation,
  topics,
  size = "md",
  showHeadline = true,
  className = "",
}) {
  const navigate = useNavigate();
  const person = author
    ? author
    : {
        id: userId,
        userName,
        displayName: displayName || userName,
        profilePic: imageUrl,
        headline,
        reputation,
        topics,
      };

  const id = person.id || userId;
  const name = displayNameOf(person);
  const line = person.headline || headline || "";
  const rep = reputationLabel(person.reputation || reputation);
  const avatarSize = size === "sm" ? "sm" : size === "lg" ? "lg" : "md";

  const goProfile = () => {
    if (!id) return;
    navigate(`/profile/${id}`, {
      state: {
        userId: id,
        userName: person.userName,
        displayName: person.displayName || name,
        imageUrl: person.profilePic || imageUrl,
        headline: line,
        topics: person.topics,
      },
    });
  };

  return (
    <button
      type="button"
      onClick={goProfile}
      className={`group flex min-w-0 items-center gap-2.5 text-left ${className}`}
    >
      <UserAvatar user={person} profilePic={imageUrl || person.profilePic} size={avatarSize} />
      <span className="min-w-0">
        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="truncate text-sm font-medium text-ink group-hover:text-accent dark:text-ink-dark">
            {name}
          </span>
          {rep && (
            <span className="shrink-0 text-[11px] tabular-nums text-muted dark:text-muted-dark">
              {rep}
            </span>
          )}
        </span>
        {showHeadline && line ? (
          <span className="mt-0.5 block truncate text-xs text-muted dark:text-muted-dark">
            {line}
          </span>
        ) : null}
      </span>
    </button>
  );
}

export default AuthorCard;
export { reputationLabel };
