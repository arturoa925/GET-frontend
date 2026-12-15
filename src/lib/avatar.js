/** Profile pic helpers: uploaded URLs vs local character seeds. */

const CHARACTER_PREFIX = "character:";

export function hashSeed(value) {
  const str = String(value || "get");
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function isUploadedProfilePic(value) {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith(CHARACTER_PREFIX)) return false;
  if (trimmed === "/avatar.png" || trimmed === "./avatar.png") return false;
  if (/dicebear\.com/i.test(trimmed)) return false;
  return /^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:image/");
}

export function encodeCharacterSeed(seed) {
  return `${CHARACTER_PREFIX}${Number(seed) >>> 0}`;
}

export function parseCharacterSeed(value) {
  if (!value || typeof value !== "string") return null;
  if (!value.startsWith(CHARACTER_PREFIX)) return null;
  const n = Number(value.slice(CHARACTER_PREFIX.length));
  return Number.isFinite(n) ? n >>> 0 : null;
}

/** Resolve the seed used to draw a character for this user. */
export function characterSeedFor(user, explicitPic) {
  const pic = explicitPic ?? user?.profilePic;
  const parsed = parseCharacterSeed(pic);
  if (parsed != null) return parsed;
  return hashSeed(user?.id || user?.userId || user?.userName || "guest");
}

export const CHARACTER_PRESETS = [
  3, 11, 19, 27, 41, 53, 67, 89, 101, 127, 149, 173,
];

export function randomCharacterSeed() {
  return (Math.floor(Math.random() * 900) + 7) >>> 0;
}
