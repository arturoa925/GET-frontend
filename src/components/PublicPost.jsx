import { useEffect, useState } from "react";
import { CSSTransition, TransitionGroup } from "react-transition-group";
import "./animation.css";
import { Filter } from "bad-words";
import DOMPurify from "dompurify";
import LinkPreview from "./LinkPreview";
import AuthPromptModal from "./AuthPromptModal";
import BASE_URL from "./Config";
import DeckPager from "./post/DeckPager";
import AuthorCard from "./ui/AuthorCard";
import { documentToPlainText, parseDocument } from "../lib/postDocument";
import { getLayoutChrome } from "../lib/postLayouts";
import {
  getSessionToken,
  getSessionUser,
  isLoggedIn,
} from "../lib/session";

function formatRelativeTime(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.round(diffMs / 1000);
  if (diffSec < 60) return "just now";
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay < 14) return `${diffDay}d ago`;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function PublicPost({
  id,
  author,
  userName,
  userId,
  title,
  content,
  imageUrl,
  topics,
  topicsPosts,
  likes,
  dislikes,
  createdAt,
  date,
  likeUpdate,
  dislikeUpdate,
  commentUpdate,
  likedCommentUpdate,
  finalComments,
  className = "",
  compact = false,
}) {
  const postedAt = formatRelativeTime(date || createdAt);
  const [likeCount, setLikeCount] = useState(likes);
  const [authPrompt, setAuthPrompt] = useState({ open: false, message: "" });

  const requireAuth = (message) => {
    if (isLoggedIn()) return true;
    setAuthPrompt({
      open: true,
      message:
        message || "Log in or create an account to continue.",
    });
    return false;
  };
  const [isLiked, setIsLiked] = useState(false);
  const [likedPosts, setLikedPosts] = useState([]);

  const [dislikeCount, setDislikeCount] = useState(dislikes);
  const [isDisliked, setIsDisliked] = useState(false);
  const [dislikedPosts, setDislikedPosts] = useState([]);

  useEffect(() => {
    const storedLikedPosts = localStorage.getItem("likedPosts");
    const parsedLikedPosts = storedLikedPosts
      ? JSON.parse(storedLikedPosts)
      : [];

    const liked = parsedLikedPosts.includes(id);
    setIsLiked(liked);
    setLikedPosts(parsedLikedPosts);
  }, [id]);

  useEffect(() => {
    const storedDislikedPosts = localStorage.getItem("dislikedPosts");
    const parsedDislikedPosts = storedDislikedPosts
      ? JSON.parse(storedDislikedPosts)
      : [];

    const disliked = parsedDislikedPosts.includes(id);
    setIsDisliked(disliked);
    setDislikedPosts(parsedDislikedPosts);
  }, [id]);

  const handleLike = async () => {
    if (!requireAuth("Log in or create an account to like posts.")) return;
    try {
      const token = getSessionToken();

      const response = await fetch(`${BASE_URL}/posts/like/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const data = await response.json();

      setLikeCount(data.likes);
      likeUpdate(id, data.likes);
      const newLikedPosts = [...likedPosts, id];
      setLikedPosts(newLikedPosts);
      localStorage.setItem("likedPosts", JSON.stringify(newLikedPosts));
      setIsLiked(true);
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };

  const handleDislike = async () => {
    if (!requireAuth("Log in or create an account to dislike posts.")) return;
    try {
      const token = getSessionToken();

      const response = await fetch(`${BASE_URL}/posts/dislike/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const data = await response.json();

      setDislikeCount(data.dislikes);
      dislikeUpdate(id, data.dislikes);

      const newDislikedPosts = [...dislikedPosts, id];
      setDislikedPosts(newDislikedPosts);

      localStorage.setItem("dislikedPosts", JSON.stringify(newDislikedPosts));
      setIsDisliked(true);
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };

  const [isComposing, setIsComposing] = useState(false);
  const [comContent, setComContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const filter = new Filter();

  const openComposer = () => {
    if (!requireAuth("Log in or create an account to leave a comment.")) return;
    setIsComposing(true);
    setCommentsVisible(true);
    if (!loaded) {
      loadComments();
    }
  };

  const closeComposer = () => {
    setIsComposing(false);
    setComContent("");
  };

  const handleComment = async () => {
    if (!comContent.trim() || submitting) return;
    if (!requireAuth("Log in or create an account to leave a comment.")) return;

    try {
      setSubmitting(true);
      const token = getSessionToken();
      const user = getSessionUser();

      const filteredComment = filter.clean(comContent);
      const sanitizedComment = DOMPurify.sanitize(filteredComment);

      const payload = {
        user_id: user.id,
        post_id: id,
        date: new Date().toISOString(),
        content: sanitizedComment,
        likes: 0,
      };

      const response = await fetch(`${BASE_URL}/comments/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const data = await response.json();
      const commentId = data.id;
      commentUpdate(commentId, data.Comments);
      setIsComposing(false);
      setComContent("");
      window.location.reload();
    } catch (error) {
      console.error("Error liking post:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const [loaded, setLoaded] = useState(false);
  const [commentsVisible, setCommentsVisible] = useState(false);
  const commentCount = (finalComments || []).length;
  const commentsLabel = commentsVisible
    ? "Hide comments"
    : commentCount === 0
      ? "No comments"
      : commentCount === 1
        ? "1 comment"
        : `${commentCount} comments`;

  const loadComments = async () => {
    try {
      const response = await fetch(`${BASE_URL}/comments/${id}`);
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      await response.json();
      setLoaded(true);
    } catch (error) {
      console.error("Error fetching comment data:", error);
    }
  };

  const toggleComments = () => {
    if (!loaded) {
      loadComments();
    }
    setCommentsVisible(!commentsVisible);
  };

  useEffect(() => {
    const storedLikedComments = localStorage.getItem("likedComments");
    const parsedLikedComments = storedLikedComments
      ? JSON.parse(storedLikedComments)
      : [];
    setLikedComments(parsedLikedComments);
  }, []);

  const [comLikes, setComLikes] = useState(() => {
    const next = {};
    for (const comment of finalComments || []) {
      next[comment.id] = comment.likes;
    }
    return next;
  });
  const [likedComments, setLikedComments] = useState([]);

  useEffect(() => {
    setComLikes((prev) => {
      const next = { ...prev };
      for (const comment of finalComments || []) {
        if (next[comment.id] == null) {
          next[comment.id] = comment.likes;
        }
      }
      return next;
    });
  }, [finalComments]);

  const handleCommentLike = async (commentId) => {
    if (likedComments[commentId]) {
      return;
    }
    if (!requireAuth("Log in or create an account to like comments.")) return;

    try {
      const token = getSessionToken();

      const response = await fetch(`${BASE_URL}/comments/like/${commentId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        const errorText = await response.text();
        console.error(
          "Network response was not ok:",
          response.status,
          errorText
        );
        throw new Error("Network response was not ok");
      }
      const data = await response.json();

      if (data.likes !== undefined) {
        setComLikes((prev) => ({ ...prev, [commentId]: data.likes }));

        likedCommentUpdate(commentId, data);

        setLikedComments((prevLikedComments) => {
          const updatedLikedComments = {
            ...prevLikedComments,
            [commentId]: true,
          };
          localStorage.setItem(
            "likedComments",
            JSON.stringify(updatedLikedComments)
          );
          return updatedLikedComments;
        });
      }
    } catch (error) {
      console.error("Error liking comment:", error);
    }
  };

  const authorPerson =
    author ||
    {
      id: userId,
      userName,
      displayName: author?.displayName,
      profilePic: imageUrl,
      topics,
    };

  const doc = parseDocument(content);
  const plainContent = documentToPlainText(doc);
  const chrome = getLayoutChrome(doc.layout);
  const stackAuthor = Boolean(chrome.stackAuthor);
  const shellClass = compact ? chrome.articleCompact : chrome.article;

  return (
    <>
      <AuthPromptModal
        isOpen={authPrompt.open}
        onClose={() => setAuthPrompt({ open: false, message: "" })}
        message={authPrompt.message}
      />
      <article className={`${shellClass} ${className}`.trim()}>
        {chrome.pageRule && (
          <span
            className="absolute inset-y-0 left-0 w-1 bg-accent"
            aria-hidden="true"
          />
        )}
        <div
          className={`${chrome.inner} ${compact ? "h-full" : ""} ${
            stackAuthor ? "" : ""
          }`}
        >
          <div
            className={`min-w-0 flex-1 ${compact ? "flex h-full flex-col" : ""} ${
              chrome.pageRule ? "pl-3 sm:pl-4" : ""
            }`}
          >
            {chrome.showKicker && (
              <p className={chrome.meta}>{chrome.kicker}</p>
            )}

            <div className={stackAuthor ? "mt-3" : ""}>
              <AuthorCard author={authorPerson} imageUrl={imageUrl} />
              {Array.isArray(topicsPosts) && topicsPosts.length > 0 && (
                <p className={`mt-1 ${chrome.meta}`}>{topicsPosts.join(" · ")}</p>
              )}
            </div>

            <h2 className={chrome.title}>{title}</h2>
            <div className={chrome.bodyWrap}>
              <DeckPager content={content} postId={id} />
            </div>
            {plainContent && (
              <div className="mt-3">
                <LinkPreview url={plainContent} />
              </div>
            )}

            <div className={`mt-5 flex flex-wrap items-center gap-3 sm:mt-6 sm:gap-5 ${compact ? "mt-auto pt-4" : ""}`}>
              <div className="flex items-center gap-3 text-sm text-muted dark:text-muted-dark sm:gap-4">
                {postedAt && (
                  <time
                    dateTime={new Date(date || createdAt).toISOString()}
                    className="text-xs text-muted dark:text-muted-dark"
                    title={new Date(date || createdAt).toLocaleString()}
                  >
                    {postedAt}
                  </time>
                )}
                <button
                  type="button"
                  className={`inline-flex items-center gap-1.5 transition-colors ${
                    isLiked ? "text-accent" : "hover:text-ink dark:hover:text-ink-dark"
                  }`}
                  disabled={isLiked}
                  onClick={handleLike}
                  title="Like"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill={isLiked ? "currentColor" : "none"}
                    stroke="currentColor"
                    className="h-4 w-4"
                    viewBox="0 0 16 16"
                  >
                    <path d="M6.956 1.745C7.021.81 7.908.087 8.864.325l.261.066c.463.116.874.456 1.012.965.22.816.533 2.511.062 4.51a10 10 0 0 1 .443-.051c.713-.065 1.669-.072 2.516.21.518.173.994.681 1.2 1.273.184.532.16 1.162-.234 1.733q.086.18.138.363c.077.27.113.567.113.856s-.036.586-.113.856c-.039.135-.09.273-.16.404.169.387.107.819-.003 1.148a3.2 3.2 0 0 1-.488.901c.054.152.076.312.076.465 0 .305-.089.625-.253.912C13.1 15.522 12.437 16 11.5 16H8c-.605 0-1.07-.081-1.466-.218a4.8 4.8 0 0 1-.97-.484l-.048-.03c-.504-.307-.999-.609-2.068-.722C2.682 14.464 2 13.846 2 13V9c0-.85.685-1.432 1.357-1.615.849-.232 1.574-.787 2.132-1.41.56-.627.914-1.28 1.039-1.639.199-.575.356-1.539.428-2.59z" />
                  </svg>
                  <span>{likeCount}</span>
                </button>

                <button
                  type="button"
                  className={`inline-flex items-center gap-1.5 transition-colors ${
                    isDisliked
                      ? "text-red-500"
                      : "hover:text-ink dark:hover:text-ink-dark"
                  }`}
                  disabled={isDisliked}
                  onClick={handleDislike}
                  title="Dislike"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill={isDisliked ? "currentColor" : "none"}
                    stroke="currentColor"
                    className="h-4 w-4"
                    viewBox="0 0 16 16"
                  >
                    <path d="M6.956 14.534c.065.936.952 1.659 1.908 1.42l.261-.065a1.38 1.38 0 0 0 1.012-.965c.22-.816.533-2.512.062-4.51q.205.03.443.051c.713.065 1.669.071 2.516-.211.518-.173.994-.68 1.2-1.272a1.9 1.9 0 0 0-.234-1.734c.058-.118.103-.242.138-.362.077-.27.113-.568.113-.856 0-.29-.036-.586-.113-.857a2 2 0 0 0-.16-.403c.169-.387.107-.82-.003-1.149a3.2 3.2 0 0 0-.488-.9c.054-.153.076-.313.076-.465a1.86 1.86 0 0 0-.253-.912C13.1.757 12.437.28 11.5.28H8c-.605 0-1.07.08-1.466.217a4.8 4.8 0 0 0-.97.485l-.048.029c-.504.308-.999.61-2.068.723C2.682 1.815 2 2.434 2 3.279v4c0 .851.685 1.433 1.357 1.616.849.232 1.574.787 2.132 1.41.56.626.914 1.28 1.039 1.638.199.575.356 1.54.428 2.591" />
                  </svg>
                  <span>{dislikeCount}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={toggleComments}
                className="text-sm text-muted transition-colors hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
                disabled={commentCount === 0 && !commentsVisible}
              >
                {commentsLabel}
              </button>
              <button
                type="button"
                className="btn-primary !py-1.5 !text-xs"
                onClick={openComposer}
              >
                {isComposing ? "Writing…" : "Comment"}
              </button>
            </div>

            {(isComposing || commentsVisible) && (
              <div className="mt-5 border-t border-line pt-3 dark:border-line-dark">
                {isComposing && (
                  <div className="mb-3 animate-fade-up">
                    <textarea
                      placeholder="Add a comment…"
                      className="input-field min-h-[88px] resize-y text-sm"
                      value={comContent}
                      onChange={(e) => setComContent(e.target.value)}
                      autoFocus
                      rows={3}
                    />
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        className="btn-primary !py-1.5 !text-xs"
                        onClick={handleComment}
                        disabled={!comContent.trim() || submitting}
                      >
                        {submitting ? "Posting…" : "Post comment"}
                      </button>
                      <button
                        type="button"
                        className="btn-ghost !py-1.5 !text-xs"
                        onClick={closeComposer}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {commentsVisible && (
                  <div className="max-h-[28rem] overflow-y-auto">
                    <ul className="divide-y divide-line dark:divide-line-dark">
                      <TransitionGroup>
                        {[...(finalComments || [])]
                          .sort(
                            (a, b) =>
                              new Date(a.date || a.createdAt) -
                              new Date(b.date || b.createdAt)
                          )
                          .map((comment) => {
                            const commentAt = formatRelativeTime(
                              comment.date || comment.createdAt
                            );
                            return (
                          <CSSTransition
                            key={comment.id}
                            timeout={500}
                            classNames="comment"
                          >
                            <li className="flex gap-3 py-3.5 first:pt-1">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-3">
                                  <AuthorCard
                                    author={comment.User}
                                    size="sm"
                                    showHeadline
                                    className="min-w-0"
                                  />
                                  <div className="flex shrink-0 items-center gap-2 pt-1">
                                    {commentAt && (
                                      <time
                                        dateTime={new Date(
                                          comment.date || comment.createdAt
                                        ).toISOString()}
                                        className="text-xs text-muted dark:text-muted-dark"
                                        title={new Date(
                                          comment.date || comment.createdAt
                                        ).toLocaleString()}
                                      >
                                        {commentAt}
                                      </time>
                                    )}
                                    <button
                                      type="button"
                                      className={`inline-flex items-center gap-1 text-xs transition-colors ${
                                        likedComments[comment.id]
                                          ? "text-accent"
                                          : "text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
                                      }`}
                                      onClick={() =>
                                        handleCommentLike(comment.id)
                                      }
                                      disabled={likedComments[comment.id]}
                                      aria-label="Like comment"
                                    >
                                      <span>
                                        {comLikes[comment.id] ?? comment.likes}
                                      </span>
                                      <span aria-hidden="true">♥</span>
                                    </button>
                                  </div>
                                </div>
                                <p className="mt-1 text-sm leading-relaxed text-muted dark:text-muted-dark">
                                  {comment.content}
                                </p>
                              </div>
                            </li>
                          </CSSTransition>
                            );
                          })}
                      </TransitionGroup>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </article>
    </>
  );
}

export default PublicPost;
