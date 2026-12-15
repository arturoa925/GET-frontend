import { useEffect, useMemo, useState } from "react";
import AuthPromptModal from "../AuthPromptModal";
import { resolvePollType } from "../../lib/postDocument";
import { isLoggedIn } from "../../lib/session";

function storageKey(postId) {
  return `pollVotes:${postId}`;
}

function emptyStore(pollType) {
  if (pollType === "multiple") {
    return {
      pollType,
      selected: [],
      tallies: {},
      submitted: false,
      respondents: 0,
    };
  }
  if (pollType === "rating") {
    return { pollType, selected: null, tallies: {} };
  }
  if (pollType === "text") {
    return { pollType, submitted: false, myResponse: "", responses: [] };
  }
  return { pollType, selected: null, tallies: {} };
}

function readStore(postId, pollType) {
  try {
    const raw = localStorage.getItem(storageKey(postId));
    if (!raw) return emptyStore(pollType);
    const parsed = JSON.parse(raw);
    if (parsed.pollType && parsed.pollType !== pollType) {
      return emptyStore(pollType);
    }
    return { ...emptyStore(pollType), ...parsed, pollType };
  } catch {
    return emptyStore(pollType);
  }
}

function writeStore(postId, value) {
  localStorage.setItem(storageKey(postId), JSON.stringify(value));
}

function pct(count, total) {
  return total ? Math.round((count / total) * 100) : 0;
}

function OptionResultsButton({
  label,
  count,
  total,
  selected,
  voted,
  disabled,
  onClick,
  marker,
}) {
  const share = pct(count, total);
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`relative w-full overflow-hidden rounded-md border px-3 py-2 text-left text-sm transition-colors disabled:opacity-100 ${
        selected
          ? "border-accent bg-accent/10 text-ink ring-1 ring-accent/30 dark:text-ink-dark"
          : voted
            ? "border-line text-ink dark:border-line-dark dark:text-ink-dark"
            : "border-line hover:border-ink/30 dark:border-line-dark dark:hover:border-ink-dark/40"
      } ${voted || disabled ? "cursor-default" : "cursor-pointer"}`}
    >
      {voted && (
        <span
          className={`absolute inset-y-0 left-0 ${
            selected ? "bg-accent/20" : "bg-accent/10"
          }`}
          style={{ width: `${share}%` }}
          aria-hidden="true"
        />
      )}
      <span className="relative flex items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          {marker}
          <span className={selected ? "font-medium" : undefined}>
            {label || "Option"}
          </span>
        </span>
        {voted && (
          <span className="shrink-0 text-xs tabular-nums text-muted dark:text-muted-dark">
            {share}%
          </span>
        )}
      </span>
    </button>
  );
}

function PollWidget({ postId, poll, interactive = true }) {
  const pollType = resolvePollType(poll);
  const options = poll?.options || [];
  const maxRating = Math.min(10, Math.max(3, Number(poll?.maxRating) || 5));
  const canVote = interactive && isLoggedIn();
  const [authOpen, setAuthOpen] = useState(false);

  const requireAuthToVote = () => {
    if (!interactive) return false;
    if (isLoggedIn()) return true;
    setAuthOpen(true);
    return false;
  };

  const [selected, setSelected] = useState(
    pollType === "multiple" ? [] : null
  );
  const [tallies, setTallies] = useState({});
  const [responses, setResponses] = useState([]);
  const [myResponse, setMyResponse] = useState("");
  const [draftText, setDraftText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [respondents, setRespondents] = useState(0);

  const seedTallies = poll?.seedTallies || null;
  const seedResponses = poll?.seedResponses || null;
  const seedRespondents = Number(poll?.seedRespondents) || 0;

  useEffect(() => {
    const seededTallies = seedTallies || {};
    const seededResponses = Array.isArray(seedResponses) ? seedResponses : [];

    if (!postId || !interactive) {
      setSelected(pollType === "multiple" ? [] : null);
      setTallies(seededTallies);
      setResponses(seededResponses);
      setMyResponse("");
      setDraftText("");
      setSubmitted(false);
      setRespondents(seedRespondents);
      return;
    }
    const stored = readStore(postId, pollType);
    const hasLocalVotes =
      stored.selected != null ||
      stored.submitted ||
      (Array.isArray(stored.selected) && stored.selected.length > 0) ||
      Object.keys(stored.tallies || {}).length > 0 ||
      (Array.isArray(stored.responses) && stored.responses.length > 0);

    setSelected(
      pollType === "multiple"
        ? Array.isArray(stored.selected)
          ? stored.selected
          : []
        : stored.selected ?? null
    );
    setTallies(
      hasLocalVotes && Object.keys(stored.tallies || {}).length
        ? stored.tallies
        : { ...seededTallies, ...(stored.tallies || {}) }
    );
    setResponses(
      hasLocalVotes && stored.responses?.length
        ? stored.responses
        : [...seededResponses, ...(stored.responses || [])]
    );
    setMyResponse(stored.myResponse || "");
    setSubmitted(Boolean(stored.submitted));
    setRespondents(
      Number(stored.respondents) ||
        seedRespondents ||
        (pollType === "text" ? seededResponses.length : 0)
    );
    setDraftText("");
  }, [
    postId,
    interactive,
    pollType,
    seedTallies,
    seedResponses,
    seedRespondents,
  ]);

  const totalVotes = useMemo(() => {
    if (pollType === "rating") {
      return Object.values(tallies).reduce((sum, n) => sum + (n || 0), 0);
    }
    if (pollType === "text") {
      return responses.length;
    }
    if (pollType === "multiple") {
      return respondents || (submitted ? 1 : 0);
    }
    return options.reduce((sum, opt) => sum + (tallies[opt.id] || 0), 0);
  }, [options, tallies, responses, pollType, respondents, submitted]);

  const ratingAverage = useMemo(() => {
    let sum = 0;
    let count = 0;
    for (let score = 1; score <= maxRating; score += 1) {
      const n = tallies[score] || 0;
      sum += score * n;
      count += n;
    }
    return count ? sum / count : 0;
  }, [tallies, maxRating]);

  const hasVoted =
    pollType === "multiple"
      ? submitted
      : pollType === "text"
        ? submitted
        : selected != null;

  const showResults =
    hasVoted ||
    Boolean(seedTallies) ||
    (pollType === "text" && (responses.length > 0 || seedResponses?.length));

  const persist = (next) => {
    if (!postId) return;
    writeStore(postId, { pollType, ...next });
  };

  const handleSingleVote = (optionId) => {
    if (!postId || selected != null) return;
    if (!requireAuthToVote()) return;
    const nextTallies = {
      ...tallies,
      [optionId]: (tallies[optionId] || 0) + 1,
    };
    setSelected(optionId);
    setTallies(nextTallies);
    persist({ selected: optionId, tallies: nextTallies });
  };

  const toggleMultiple = (optionId) => {
    if (!postId || hasVoted) return;
    if (!requireAuthToVote()) return;
    setSelected((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      return list.includes(optionId)
        ? list.filter((id) => id !== optionId)
        : [...list, optionId];
    });
  };

  const submitMultiple = () => {
    if (!postId || hasVoted) return;
    if (!requireAuthToVote()) return;
    const picks = Array.isArray(selected) ? selected : [];
    if (!picks.length) return;
    const nextTallies = { ...tallies };
    picks.forEach((id) => {
      nextTallies[id] = (nextTallies[id] || 0) + 1;
    });
    const nextRespondents = (respondents || 0) + 1;
    setTallies(nextTallies);
    setSubmitted(true);
    setRespondents(nextRespondents);
    persist({
      selected: picks,
      tallies: nextTallies,
      submitted: true,
      respondents: nextRespondents,
    });
  };

  const handleRating = (score) => {
    if (!postId || selected != null) return;
    if (!requireAuthToVote()) return;
    const nextTallies = {
      ...tallies,
      [score]: (tallies[score] || 0) + 1,
    };
    setSelected(score);
    setTallies(nextTallies);
    persist({ selected: score, tallies: nextTallies });
  };

  const submitText = () => {
    if (!postId || submitted) return;
    if (!requireAuthToVote()) return;
    const answer = draftText.trim().slice(0, 160);
    if (!answer) return;
    const nextResponses = [...responses, answer];
    setResponses(nextResponses);
    setMyResponse(answer);
    setSubmitted(true);
    setDraftText("");
    persist({
      submitted: true,
      myResponse: answer,
      responses: nextResponses,
    });
  };

  const authModal = (
    <AuthPromptModal
      isOpen={authOpen}
      onClose={() => setAuthOpen(false)}
      title="Sign in to vote"
      message="Log in or create an account to vote on polls."
    />
  );

  const shell = (question, body, footer) => (
    <>
      {authModal}
      <div className="mt-4 rounded-lg border border-line p-4 dark:border-line-dark">
        {question && (
          <p className="font-display text-sm font-semibold text-ink dark:text-ink-dark">
            {question}
          </p>
        )}
        <div className={question ? "mt-3" : undefined}>{body}</div>
        {footer}
      </div>
    </>
  );

  const demoFooter = (message) => (
    <p className="mt-3 text-[11px] text-muted dark:text-muted-dark">{message}</p>
  );

  const guestVoteHint = interactive && !canVote
    ? "Log in to vote"
    : null;

  if (pollType === "text") {
    return shell(
      poll?.question,
      <div className="space-y-3">
        {!submitted && canVote ? (
          <div className="space-y-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-muted dark:text-muted-dark">
                Your answer
              </span>
              <input
                type="text"
                className="input-field"
                maxLength={160}
                placeholder="Type a short response…"
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
              />
            </label>
            <button
              type="button"
              className="btn-primary !py-1.5 !text-xs"
              onClick={submitText}
              disabled={!draftText.trim()}
            >
              Submit answer
            </button>
          </div>
        ) : null}
        {!submitted && guestVoteHint ? (
          <button
            type="button"
            className="btn-ghost !py-1.5 !text-xs"
            onClick={() => setAuthOpen(true)}
          >
            {guestVoteHint}
          </button>
        ) : null}

        {showResults && (
          <ul className="space-y-2">
            {responses.length === 0 ? (
              <li className="text-sm text-muted dark:text-muted-dark">
                No answers yet.
              </li>
            ) : (
              responses.map((answer, index) => (
                <li
                  key={`${index}-${answer.slice(0, 12)}`}
                  className={`rounded-md border px-3 py-2 text-sm ${
                    answer === myResponse
                      ? "border-accent bg-accent/5 dark:border-accent"
                      : "border-line dark:border-line-dark"
                  }`}
                >
                  {answer}
                </li>
              ))
            )}
          </ul>
        )}
      </div>,
      demoFooter(
        submitted
          ? `${responses.length} answer${responses.length === 1 ? "" : "s"} on this device`
          : guestVoteHint || "Answers stay on this device"
      )
    );
  }

  if (pollType === "rating") {
    return shell(
      poll?.question,
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: maxRating }, (_, i) => i + 1).map((score) => {
            const isSelected = selected === score;
            return (
              <button
                key={score}
                type="button"
                onClick={() => handleRating(score)}
                disabled={!interactive || selected != null}
                aria-label={`Rate ${score} out of ${maxRating}`}
                aria-pressed={isSelected}
                className={`flex h-10 w-10 items-center justify-center rounded-md border text-sm font-medium transition-colors disabled:opacity-100 ${
                  isSelected
                    ? "border-accent bg-accent text-white"
                    : hasVoted
                      ? "border-line text-muted dark:border-line-dark dark:text-muted-dark"
                      : "border-line text-ink hover:border-accent hover:text-accent dark:border-line-dark dark:text-ink-dark"
                }`}
              >
                {score}
              </button>
            );
          })}
        </div>
        {showResults && (
          <div className="space-y-2">
            <p className="text-sm text-ink dark:text-ink-dark">
              Average{" "}
              <span className="font-semibold tabular-nums">
                {ratingAverage.toFixed(1)}
              </span>{" "}
              <span className="text-muted dark:text-muted-dark">
                / {maxRating}
              </span>
            </p>
            <ul className="space-y-1.5">
              {Array.from({ length: maxRating }, (_, i) => i + 1).map(
                (score) => {
                  const count = tallies[score] || 0;
                  const share = pct(count, totalVotes);
                  return (
                    <li key={score} className="flex items-center gap-2 text-xs">
                      <span className="w-4 tabular-nums text-muted dark:text-muted-dark">
                        {score}
                      </span>
                      <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-ink/10 dark:bg-ink-dark/20">
                        <span
                          className="absolute inset-y-0 left-0 rounded-full bg-accent/70"
                          style={{ width: `${share}%` }}
                        />
                      </span>
                      <span className="w-10 text-right tabular-nums text-muted dark:text-muted-dark">
                        {share}%
                      </span>
                    </li>
                  );
                }
              )}
            </ul>
          </div>
        )}
      </div>,
      demoFooter(
        showResults
          ? `${totalVotes} rating${totalVotes === 1 ? "" : "s"} so far`
          : guestVoteHint || "Ratings stay on this device"
      )
    );
  }

  if (pollType === "yesno") {
    const yesNo = options.length
      ? options
      : [
          { id: "yes", label: "Yes" },
          { id: "no", label: "No" },
        ];
    return shell(
      poll?.question,
      <div className="grid grid-cols-2 gap-3">
        {yesNo.map((option) => {
          const count = tallies[option.id] || 0;
          const share = pct(count, totalVotes);
          const isSelected = selected === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handleSingleVote(option.id)}
              disabled={!interactive || selected != null}
              aria-pressed={isSelected}
              className={`relative overflow-hidden rounded-lg border px-4 py-6 text-center text-base font-semibold transition-colors disabled:opacity-100 ${
                isSelected
                  ? "border-accent bg-accent/10 text-ink ring-1 ring-accent/30 dark:text-ink-dark"
                  : hasVoted
                    ? "border-line text-ink dark:border-line-dark dark:text-ink-dark"
                    : "border-line text-ink hover:border-accent hover:text-accent dark:border-line-dark dark:text-ink-dark"
              }`}
            >
              {showResults && (
                <span
                  className="absolute inset-y-0 left-0 bg-accent/15"
                  style={{ width: `${share}%` }}
                  aria-hidden="true"
                />
              )}
              <span className="relative block">{option.label}</span>
              {showResults && (
                <span className="relative mt-1 block text-xs font-normal tabular-nums text-muted dark:text-muted-dark">
                  {share}%
                </span>
              )}
            </button>
          );
        })}
      </div>,
      demoFooter(
        showResults
          ? `${totalVotes} vote${totalVotes === 1 ? "" : "s"} so far`
          : guestVoteHint || "Votes stay on this device"
      )
    );
  }

  if (pollType === "multiple") {
    const picks = Array.isArray(selected) ? selected : [];
    return shell(
      poll?.question,
      <div className="space-y-2">
        <ul className="space-y-2">
          {options.map((option) => {
            const count = tallies[option.id] || 0;
            const isSelected = picks.includes(option.id);
            return (
              <li key={option.id}>
                <OptionResultsButton
                  label={option.label}
                  count={count}
                  total={totalVotes}
                  selected={isSelected}
                  voted={showResults}
                  disabled={!interactive || hasVoted}
                  onClick={() => toggleMultiple(option.id)}
                  marker={
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded border text-[10px] ${
                        isSelected
                          ? "border-accent bg-accent text-white"
                          : "border-line dark:border-line-dark"
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected ? "✓" : ""}
                    </span>
                  }
                />
              </li>
            );
          })}
        </ul>
        {canVote && !hasVoted && (
          <button
            type="button"
            className="btn-primary !py-1.5 !text-xs"
            onClick={submitMultiple}
            disabled={!picks.length}
          >
            Submit choices
          </button>
        )}
        {guestVoteHint && !hasVoted && (
          <button
            type="button"
            className="btn-ghost !py-1.5 !text-xs"
            onClick={() => setAuthOpen(true)}
          >
            {guestVoteHint}
          </button>
        )}
      </div>,
      demoFooter(
        showResults
          ? `${totalVotes} respondent${totalVotes === 1 ? "" : "s"} so far`
          : guestVoteHint || "Pick one or more, then submit"
      )
    );
  }

  // single (default / legacy)
  if (!options.length) return null;

  return shell(
    poll?.question,
    <ul className="space-y-2">
      {options.map((option) => {
        const count = tallies[option.id] || 0;
        const isSelected = selected === option.id;
        return (
          <li key={option.id}>
            <OptionResultsButton
              label={option.label}
              count={count}
              total={totalVotes}
              selected={isSelected}
              voted={showResults}
              disabled={!interactive || selected != null}
              onClick={() => handleSingleVote(option.id)}
              marker={
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                    isSelected
                      ? "border-accent bg-accent"
                      : "border-line dark:border-line-dark"
                  }`}
                  aria-hidden="true"
                >
                  {isSelected ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  ) : null}
                </span>
              }
            />
          </li>
        );
      })}
    </ul>,
    demoFooter(
      showResults
        ? `${totalVotes} vote${totalVotes === 1 ? "" : "s"} so far`
        : guestVoteHint || "Votes stay on this device"
    )
  );
}

export default PollWidget;
