function humanizeUsername(userName) {
  if (!userName) return "Developer";
  const spaced = String(userName)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_.-]+/g, " ")
    .trim();
  if (!spaced) return "Developer";
  return spaced.replace(/\b\w/g, (c) => c.toUpperCase());
}

export function displayNameOf(user) {
  if (!user) return "Developer";
  const named = (user.displayName || "").trim();
  if (named) return named;
  return humanizeUsername(user.userName);
}

export function handleOf(user) {
  if (!user) return null;
  return user.userName ? `@${user.userName}` : null;
}

export function formatJoinedDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
  });
}

export function externalLinksOf(user) {
  if (!user) return [];
  return [
    { key: "github", label: "GitHub", href: user.githubUrl },
    { key: "linkedin", label: "LinkedIn", href: user.linkedinUrl },
    { key: "twitter", label: "X", href: user.twitterUrl },
    { key: "website", label: "Website", href: user.websiteUrl },
  ].filter((item) => Boolean(item.href));
}

export { humanizeUsername };
