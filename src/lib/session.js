/** Normalize the logged-in user object from localStorage. */
export function getSessionUser() {
  try {
    const raw = JSON.parse(localStorage.getItem("user") || "null");
    if (!raw) return null;
    // Login/register store { user, token }
    if (raw.user && raw.user.id) return raw.user;
    // Some settings paths previously wrote the bare user row
    if (raw.id) return raw;
    return null;
  } catch {
    return null;
  }
}

export function getSessionToken() {
  return localStorage.getItem("token") || "";
}

export function getSessionUserId() {
  return getSessionUser()?.id || null;
}

/** True only when both a user row and a token are present. */
export function isLoggedIn() {
  return Boolean(getSessionUserId() && getSessionToken());
}

/** Persist user while keeping { user, token } shape when possible. */
export function setSessionUser(nextUser) {
  const token = getSessionToken();
  try {
    const raw = JSON.parse(localStorage.getItem("user") || "null");
    if (raw && raw.user) {
      localStorage.setItem(
        "user",
        JSON.stringify({ ...raw, user: nextUser, token: raw.token || token })
      );
      return;
    }
  } catch {
    // fall through
  }
  localStorage.setItem("user", JSON.stringify({ user: nextUser, token }));
}
