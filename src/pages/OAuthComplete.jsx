import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../components/UserContext";
import TopicSelector from "../components/TopicSelector";
import BASE_URL from "../components/Config";
import Container from "../components/ui/Container";
import { setSessionUser } from "../lib/session";

function parseHash() {
  const raw = window.location.hash.replace(/^#/, "");
  const params = new URLSearchParams(raw);
  return {
    token: params.get("token"),
    provider: params.get("provider"),
    isNew: params.get("isNew") === "1",
  };
}

function OAuthComplete() {
  const { setUser } = useContext(UserContext);
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null); // { user, token }
  const [showInterests, setShowInterests] = useState(false);
  const [topics, setTopics] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function finish() {
      const { token, isNew } = parseHash();
      if (!token) {
        setError("Missing sign-in token. Try again.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${BASE_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (!response.ok || !data.user) {
          throw new Error(data.message || "Could not finish sign-in");
        }

        if (cancelled) return;

        localStorage.setItem("token", token);
        localStorage.setItem(
          "user",
          JSON.stringify({ user: data.user, token })
        );
        setUser(data.user);
        setSession({ user: data.user, token });
        window.history.replaceState(null, "", "/oauth-complete");

        const hasTopics =
          Array.isArray(data.user.topics) && data.user.topics.length > 0;

        if (isNew && !hasTopics) {
          setShowInterests(true);
          setLoading(false);
          return;
        }

        navigate("/", { replace: true });
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Sign-in failed");
          setLoading(false);
        }
      }
    }

    finish();
    return () => {
      cancelled = true;
    };
  }, [navigate, setUser]);

  const goHome = () => navigate("/", { replace: true });

  const saveInterests = async () => {
    if (!session?.user?.id) return;
    setSaving(true);
    try {
      if (topics.length > 0) {
        const response = await fetch(
          `${BASE_URL}/users/${session.user.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.token}`,
            },
            body: JSON.stringify({ topics }),
          }
        );
        if (response.ok) {
          const updated = await response.json();
          const nextUser = { ...session.user, ...updated, topics };
          setSessionUser(nextUser);
          setUser(nextUser);
        }
      }
      goHome();
    } catch (err) {
      console.error(err);
      goHome();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md animate-fade-up">
        {error ? (
          <div className="text-center">
            <h1 className="font-display text-2xl font-semibold tracking-tight">
              Sign-in failed
            </h1>
            <p className="mt-2 text-sm text-muted dark:text-muted-dark">
              {error}
            </p>
            <button
              type="button"
              className="btn-primary mt-6"
              onClick={() => navigate("/login")}
            >
              Back to log in
            </button>
          </div>
        ) : showInterests ? (
          <>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark">
              Pick your interests
            </h1>
            <p className="mt-2 text-sm text-muted dark:text-muted-dark">
              Optional — helps tailor your feed. You can change these later.
            </p>
            <div className="mt-6">
              <TopicSelector setTopics={setTopics} />
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row-reverse">
              <button
                type="button"
                className="btn-primary w-full sm:w-auto sm:flex-1"
                disabled={saving}
                onClick={saveInterests}
              >
                {saving
                  ? "Saving…"
                  : topics.length
                    ? "Continue"
                    : "Continue without interests"}
              </button>
              <button
                type="button"
                className="btn-ghost w-full sm:w-auto"
                disabled={saving}
                onClick={goHome}
              >
                Skip
              </button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <h1 className="font-display text-2xl font-semibold tracking-tight">
              {loading ? "Finishing sign-in…" : "Almost there…"}
            </h1>
            <p className="mt-2 text-sm text-muted dark:text-muted-dark">
              One moment while we set up your account.
            </p>
          </div>
        )}
      </div>
    </Container>
  );
}

export default OAuthComplete;
