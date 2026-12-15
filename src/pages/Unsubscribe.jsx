import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import BASE_URL from "../components/Config";
import Container from "../components/ui/Container";

function Unsubscribe() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const errorParam = params.get("error");

  const [status, setStatus] = useState(
    errorParam === "invalid" ? "invalid" : token ? "loading" : "missing"
  );
  const [detail, setDetail] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token || errorParam === "invalid") return;

    const load = async () => {
      try {
        const response = await fetch(
          `${BASE_URL}/unsubscribe/${encodeURIComponent(token)}`,
          { headers: { Accept: "application/json" } }
        );
        const data = await response.json();
        if (!response.ok || !data.ok) {
          setStatus("invalid");
          return;
        }
        setDetail(data);
        setStatus(data.alreadyUnsubscribed ? "already" : "ready");
      } catch (error) {
        console.error("Failed to load unsubscribe link:", error);
        setStatus("invalid");
      }
    };

    load();
  }, [token, errorParam]);

  const confirmUnsubscribe = async () => {
    if (!token || busy) return;
    setBusy(true);
    try {
      const response = await fetch(
        `${BASE_URL}/unsubscribe/${encodeURIComponent(token)}`,
        { method: "POST", headers: { Accept: "application/json" } }
      );
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setStatus("invalid");
        return;
      }
      setDetail((prev) => ({
        ...prev,
        subscribedTo: data.subscribedTo || prev?.subscribedTo,
      }));
      setStatus("done");
    } catch (error) {
      console.error("Failed to unsubscribe:", error);
      setStatus("invalid");
    } finally {
      setBusy(false);
    }
  };

  const name =
    detail?.subscribedTo?.displayName ||
    detail?.subscribedTo?.userName ||
    "this account";

  return (
    <Container className="py-16">
      <div className="mx-auto max-w-md animate-fade-up">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-muted dark:text-muted-dark">
          Email alerts
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Unsubscribe
        </h1>

        {status === "loading" && (
          <p className="mt-4 text-sm text-muted dark:text-muted-dark">
            Checking your subscription…
          </p>
        )}

        {status === "missing" && (
          <p className="mt-4 text-sm text-muted dark:text-muted-dark">
            This unsubscribe link is missing a token. Open the link from your
            email, or manage alerts from your account settings.
          </p>
        )}

        {status === "invalid" && (
          <p className="mt-4 text-sm text-red-600">
            This unsubscribe link is invalid or expired. Sign in and manage
            subscriptions from your account settings instead.
          </p>
        )}

        {status === "ready" && (
          <div className="mt-6 space-y-4">
            <p className="text-sm leading-relaxed text-muted dark:text-muted-dark">
              Stop email alerts for new posts from{" "}
              <span className="font-medium text-ink dark:text-ink-dark">
                {name}
              </span>
              ?
            </p>
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              onClick={confirmUnsubscribe}
              disabled={busy}
            >
              {busy ? "Unsubscribing…" : "Confirm unsubscribe"}
            </button>
          </div>
        )}

        {(status === "done" || status === "already") && (
          <p className="mt-4 text-sm leading-relaxed text-muted dark:text-muted-dark">
            {status === "already"
              ? `You're already unsubscribed from ${name}.`
              : `You're unsubscribed from email alerts for ${name}.`}
          </p>
        )}

        <p className="mt-8 text-sm">
          <Link
            to="/"
            className="text-accent underline-offset-2 hover:underline"
          >
            Back to feed
          </Link>
          {" · "}
          <Link
            to={(() => {
              try {
                const user = JSON.parse(localStorage.getItem("user") || "null");
                const id = user?.user?.id;
                return id ? `/profile/${id}` : "/login";
              } catch {
                return "/login";
              }
            })()}
            className="text-accent underline-offset-2 hover:underline"
          >
            Account settings
          </Link>
        </p>
      </div>
    </Container>
  );
}

export default Unsubscribe;
