import { useContext, useEffect, useState } from "react";
import UploadWidget from "./Cloudinary";
import Modal from "./Modal";
import BASE_URL from "./Config";
import UserAvatar from "./ui/UserAvatar";
import CharacterAvatar from "./ui/CharacterAvatar";
import { UserContext } from "./UserContext";
import {
  CHARACTER_PRESETS,
  encodeCharacterSeed,
  isUploadedProfilePic,
  parseCharacterSeed,
  randomCharacterSeed,
} from "../lib/avatar";
import {
  getSessionToken,
  getSessionUserId,
  setSessionUser,
} from "../lib/session";

const EMPTY = {
  email: "",
  userName: "",
  password: "",
  profilePic: "",
  displayName: "",
  headline: "",
  bio: "",
  location: "",
  githubUrl: "",
  linkedinUrl: "",
  twitterUrl: "",
  websiteUrl: "",
};

function ProfileSettingsModal({ isOpen, onClose, onSaved }) {
  const { setUser } = useContext(UserContext);
  const [userData, setUserData] = useState(EMPTY);
  const [originalUserData, setOriginalUserData] = useState(EMPTY);
  const [profilePic, setProfilePic] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const load = async () => {
      const id = getSessionUserId();
      if (!id) {
        setError("Not logged in");
        return;
      }
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${BASE_URL}/users/${id}`);
        if (!response.ok) throw new Error("Could not load profile");
        const data = await response.json();
        setUserData({ ...EMPTY, ...data, password: "" });
        setOriginalUserData({ ...EMPTY, ...data, password: "" });
        setProfilePic(data.profilePic || "");
      } catch (err) {
        setError(err.message || "Could not load profile");
      } finally {
        setLoading(false);
      }
    };
    load();
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const handleImageUpload = (url) => {
    setProfilePic(url);
    setUserData((prev) => ({ ...prev, profilePic: url }));
  };

  const pickCharacter = (seed) => {
    const value = encodeCharacterSeed(seed);
    setProfilePic(value);
    setUserData((prev) => ({ ...prev, profilePic: value }));
  };

  const activeCharacterSeed =
    parseCharacterSeed(userData.profilePic) ??
    parseCharacterSeed(profilePic);

  const handleSave = async (event) => {
    event.preventDefault();
    const updatedData = {};
    if (userData.email !== originalUserData.email) {
      updatedData.email = userData.email;
    }
    if (userData.userName !== originalUserData.userName) {
      updatedData.userName = userData.userName;
    }
    if (userData.password) {
      updatedData.password = userData.password;
    }
    if (userData.profilePic !== originalUserData.profilePic) {
      updatedData.profilePic = userData.profilePic;
    }
    for (const field of [
      "displayName",
      "headline",
      "bio",
      "location",
      "githubUrl",
      "linkedinUrl",
      "twitterUrl",
      "websiteUrl",
    ]) {
      const next = userData[field] ?? "";
      const prev = originalUserData[field] ?? "";
      if (next !== prev) updatedData[field] = next || null;
    }

    if (Object.keys(updatedData).length === 0) {
      onClose?.();
      return;
    }

    const id = getSessionUserId();
    const token = getSessionToken();
    if (!id || !token) {
      setError("Not logged in");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const response = await fetch(`${BASE_URL}/users/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedData),
      });
      if (!response.ok) throw new Error("Could not save profile");
      const data = await response.json();
      const nextUser = data.user || data;
      setSessionUser(nextUser);
      setUser?.(nextUser);
      onSaved?.(nextUser);
      onClose?.();
    } catch (err) {
      setError(err.message || "Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <button
        type="button"
        className="absolute right-4 top-4 text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
        onClick={onClose}
        aria-label="Close"
      >
        ✕
      </button>
      <h2 className="font-display text-lg font-semibold">Edit profile</h2>
      {loading ? (
        <p className="mt-6 text-sm text-muted dark:text-muted-dark">Loading…</p>
      ) : (
        <form
          onSubmit={handleSave}
          className="mt-6 max-h-[70vh] space-y-4 overflow-y-auto pr-1"
        >
          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Display name</span>
            <input
              type="text"
              name="displayName"
              value={userData.displayName || ""}
              onChange={(e) =>
                setUserData({ ...userData, displayName: e.target.value })
              }
              className="input-field"
              placeholder="How you appear on posts"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Headline</span>
            <input
              type="text"
              name="headline"
              value={userData.headline || ""}
              onChange={(e) =>
                setUserData({ ...userData, headline: e.target.value })
              }
              className="input-field"
              placeholder="e.g. Staff engineer at …"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Bio</span>
            <textarea
              name="bio"
              rows={3}
              value={userData.bio || ""}
              onChange={(e) =>
                setUserData({ ...userData, bio: e.target.value })
              }
              className="input-field"
              placeholder="A short note about what you share here"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Location</span>
            <input
              type="text"
              name="location"
              value={userData.location || ""}
              onChange={(e) =>
                setUserData({ ...userData, location: e.target.value })
              }
              className="input-field"
              placeholder="City or region"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["githubUrl", "GitHub", "https://github.com/…"],
              ["linkedinUrl", "LinkedIn", "https://linkedin.com/in/…"],
              ["twitterUrl", "X", "https://x.com/…"],
              ["websiteUrl", "Website", "https://…"],
            ].map(([field, label, placeholder]) => (
              <label key={field} className="block">
                <span className="mb-1.5 block text-sm font-medium">{label}</span>
                <input
                  type="url"
                  name={field}
                  value={userData[field] || ""}
                  onChange={(e) =>
                    setUserData({ ...userData, [field]: e.target.value })
                  }
                  className="input-field"
                  placeholder={placeholder}
                />
              </label>
            ))}
          </div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Email</span>
            <input
              type="email"
              name="email"
              value={userData.email || ""}
              onChange={(e) =>
                setUserData({ ...userData, email: e.target.value })
              }
              className="input-field"
              placeholder="Your email"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Username</span>
            <input
              type="text"
              name="username"
              value={userData.userName || ""}
              onChange={(e) =>
                setUserData({ ...userData, userName: e.target.value })
              }
              className="input-field"
              placeholder="Your username"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Password</span>
            <input
              type="password"
              name="password"
              value={userData.password || ""}
              onChange={(e) =>
                setUserData({ ...userData, password: e.target.value })
              }
              className="input-field"
              placeholder="New password"
            />
          </label>
          <div>
            <span className="mb-2 block text-sm font-medium">
              Your character
            </span>
            <div className="flex items-center gap-4">
              <UserAvatar user={userData} profilePic={profilePic} size={56} />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted dark:text-muted-dark">
                  Friendly mascots render locally — no upload required.
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn-ghost !px-3 !py-1.5 text-xs"
                    onClick={() => pickCharacter(randomCharacterSeed())}
                  >
                    Shuffle
                  </button>
                  {isUploadedProfilePic(profilePic) && (
                    <button
                      type="button"
                      className="btn-ghost !px-3 !py-1.5 text-xs"
                      onClick={() =>
                        pickCharacter(
                          randomCharacterSeed()
                        )
                      }
                    >
                      Use character instead
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-6 gap-2 sm:grid-cols-8">
              {CHARACTER_PRESETS.map((seed) => {
                const selected = activeCharacterSeed === seed;
                return (
                  <button
                    key={seed}
                    type="button"
                    onClick={() => pickCharacter(seed)}
                    className={`rounded-full p-0.5 transition ring-offset-2 ring-offset-canvas dark:ring-offset-canvas-dark ${
                      selected
                        ? "ring-2 ring-accent"
                        : "ring-1 ring-transparent hover:ring-line dark:hover:ring-line-dark"
                    }`}
                    aria-label={`Character preset ${seed}`}
                    aria-pressed={selected}
                  >
                    <CharacterAvatar seed={seed} size={40} />
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <span className="mb-2 block text-sm font-medium">
              Or upload a photo
            </span>
            <div className="flex items-center gap-4">
              <UploadWidget onUpload={handleImageUpload} />
              {isUploadedProfilePic(profilePic) ? (
                <img
                  alt="Uploaded preview"
                  className="h-14 w-14 rounded-full object-cover ring-1 ring-line dark:ring-line-dark"
                  src={profilePic}
                />
              ) : (
                <p className="text-xs text-muted dark:text-muted-dark">
                  Optional — characters are the default.
                </p>
              )}
            </div>
          </div>
          <button type="submit" className="btn-primary w-full" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </form>
      )}
    </Modal>
  );
}

export default ProfileSettingsModal;
