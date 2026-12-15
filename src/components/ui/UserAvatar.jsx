import CharacterAvatar from "./CharacterAvatar";
import {
  characterSeedFor,
  isUploadedProfilePic,
} from "../../lib/avatar";
import { displayNameOf } from "../../lib/profile";

const SIZE_MAP = {
  xs: 24,
  sm: 28,
  md: 36,
  lg: 48,
  xl: 80,
  "2xl": 96,
};

/**
 * Shows an uploaded photo when present; otherwise a deterministic character.
 */
function UserAvatar({
  user,
  userId,
  profilePic,
  size = "md",
  className = "",
  alt,
}) {
  const person = user || { id: userId, profilePic };
  const pic = profilePic ?? person.profilePic;
  const px = typeof size === "number" ? size : SIZE_MAP[size] || SIZE_MAP.md;
  const label = alt || displayNameOf(person);
  const ring =
    "rounded-full object-cover ring-1 ring-line dark:ring-line-dark";

  if (isUploadedProfilePic(pic)) {
    return (
      <img
        src={pic}
        alt={label}
        width={px}
        height={px}
        className={`${ring} ${className}`.trim()}
        style={{ width: px, height: px }}
      />
    );
  }

  const seed = characterSeedFor(person, pic);
  return (
    <span
      className={`inline-flex overflow-hidden rounded-full ring-1 ring-line dark:ring-line-dark ${className}`.trim()}
      style={{ width: px, height: px }}
    >
      <CharacterAvatar seed={seed} size={px} title={label} />
    </span>
  );
}

export default UserAvatar;
