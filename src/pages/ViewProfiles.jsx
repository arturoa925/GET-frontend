import { useEffect, useMemo, useState } from "react";
import React from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { CSSTransition, TransitionGroup } from "react-transition-group";
import "../components/animation.css";
import Modal from "../components/Modal";
import BASE_URL from "../components/Config";
import LinkPreview from "../components/LinkPreview";
import ProfileSettingsModal from "../components/ProfileSettingsModal";
import Container from "../components/ui/Container";
import Chip from "../components/ui/Chip";
import DeckPager from "../components/post/DeckPager";
import PostOverflowMenu from "../components/ui/PostOverflowMenu";
import AuthorCard from "../components/ui/AuthorCard";
import UserAvatar from "../components/ui/UserAvatar";
import {
  blocksToMarkdown,
  documentToPlainText,
  ensurePages,
  parseDocument,
} from "../lib/postDocument";
import {
  getSessionToken,
  getSessionUserId,
} from "../lib/session";
import {
  displayNameOf,
  externalLinksOf,
  formatJoinedDate,
  handleOf,
} from "../lib/profile";

const TABS = [
  { id: "insights", label: "Insights" },
  { id: "activity", label: "Activity" },
  { id: "subscriptions", label: "Subscriptions", ownOnly: true },
];

function ViewProfile() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { id: routeUserId } = useParams();
  const initial =
    location.state?.userId
      ? location.state
      : routeUserId
        ? { userId: routeUserId }
        : {};
  const [userData, setUserData] = useState(initial);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState({});
  const [commentsVisible, setCommentsVisible] = useState({});
  const [activity, setActivity] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [subscriptions, setSubscriptions] = useState([]);
  const [subscriptionsLoading, setSubscriptionsLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(
    () => searchParams.get("settings") === "1"
  );
  const [activeTab, setActiveTab] = useState(
    () => searchParams.get("tab") || "insights"
  );
  const [editingPostId, setEditingPostId] = useState(null);
  const [editedPost, setEditedPost] = useState({ title: "", content: "" });

  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(getSessionUserId()));
  const [subActionPending, setSubActionPending] = useState(false);

  const profileId = routeUserId || location.state?.userId || userData?.userId;
  const isOwnProfile =
    Boolean(profileId) &&
    String(getSessionUserId() || "") === String(profileId);

  useEffect(() => {
    if (searchParams.get("settings") === "1" && isOwnProfile) {
      setSettingsOpen(true);
    }
  }, [searchParams, isOwnProfile]);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && TABS.some((item) => item.id === tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const refreshProfile = async (targetId) => {
    if (!targetId) return;
    try {
      const response = await fetch(`${BASE_URL}/users/${targetId}`);
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();
      setProfile(data);
      setUserData({
        userId: data.id,
        userName: data.userName,
        displayName: data.displayName,
        headline: data.headline,
        imageUrl: data.profilePic,
        topics: data.topics,
      });
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  useEffect(() => {
    refreshProfile(profileId);
  }, [profileId]);

  useEffect(() => {
    if (!profileId) return;
    const getPosts = async () => {
      try {
        const response = await fetch(`${BASE_URL}/posts/user/${profileId}`);
        if (!response.ok) throw new Error("Network response was not ok");
        const data = await response.json();
        setPosts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching user posts:", error);
      }
    };
    getPosts();
  }, [profileId]);

  useEffect(() => {
    if (!posts.length) {
      setComments({});
      return;
    }
    const getComments = async (postId) => {
      try {
        const response = await fetch(`${BASE_URL}/comments/${postId}`);
        if (!response.ok) throw new Error("Network response was not ok");
        const data = await response.json();
        setComments((prev) => ({ ...prev, [postId]: data }));
      } catch (error) {
        console.error("Error fetching user comments:", error);
      }
    };
    posts.forEach((post) => getComments(post.id));
  }, [posts]);

  useEffect(() => {
    if (activeTab !== "activity" || !profileId) return;
    const loadActivity = async () => {
      setActivityLoading(true);
      try {
        const response = await fetch(`${BASE_URL}/comments/user/${profileId}`);
        if (!response.ok) throw new Error("Network response was not ok");
        const data = await response.json();
        setActivity(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching activity:", error);
        setActivity([]);
      } finally {
        setActivityLoading(false);
      }
    };
    loadActivity();
  }, [activeTab, profileId]);

  const loadSubscriptions = async () => {
    const token = getSessionToken();
    const viewerId = getSessionUserId();
    if (!token || !viewerId || !isOwnProfile) return;
    setSubscriptionsLoading(true);
    try {
      const response = await fetch(
        `${BASE_URL}/users/${viewerId}/subscriptions`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();
      setSubscriptions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading subscriptions:", error);
      setSubscriptions([]);
    } finally {
      setSubscriptionsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "subscriptions" && isOwnProfile) {
      loadSubscriptions();
    }
  }, [activeTab, isOwnProfile]);

  const visibleTabs = useMemo(
    () => TABS.filter((tab) => !tab.ownOnly || isOwnProfile),
    [isOwnProfile]
  );

  const setTab = (tabId) => {
    setActiveTab(tabId);
    const next = new URLSearchParams(searchParams);
    next.set("tab", tabId);
    setSearchParams(next, { replace: true });
  };

  const openSettings = () => {
    setSettingsOpen(true);
    const next = new URLSearchParams(searchParams);
    next.set("settings", "1");
    setSearchParams(next, { replace: true });
  };

  const closeSettings = () => {
    setSettingsOpen(false);
    const next = new URLSearchParams(searchParams);
    next.delete("settings");
    setSearchParams(next, { replace: true });
  };

  const toggleComments = (postId) => {
    setCommentsVisible((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const toggleModal = () => {
    if (!getSessionUserId()) {
      window.location.href = "/login";
      return;
    }
    setModalVisible(!modalVisible);
  };

  const checkSubscription = async (targetUserId) => {
    const viewerId = getSessionUserId();
    const token = getSessionToken();
    setIsLoggedIn(Boolean(token && viewerId));
    if (!viewerId || !token || !targetUserId) {
      setIsSubscribed(false);
      return;
    }
    if (String(viewerId) === String(targetUserId)) {
      setIsSubscribed(false);
      return;
    }
    try {
      const response = await fetch(
        `${BASE_URL}/users/${viewerId}/subscriptions`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();
      const target = String(targetUserId);
      setIsSubscribed(
        (Array.isArray(data) ? data : []).some(
          (sub) =>
            String(sub.subscribedToId) === target ||
            String(sub.SubscribedTo?.id || "") === target
        )
      );
    } catch (error) {
      console.error("Error fetching subscription data:", error);
      setIsSubscribed(false);
    }
  };

  useEffect(() => {
    if (profileId && !isOwnProfile) {
      checkSubscription(profileId);
    }
  }, [profileId, isOwnProfile]);

  const handleSubscribe = async () => {
    const subscribedTo = profileId;
    const token = getSessionToken();
    if (!subscribedTo || !token || subActionPending) return;
    setSubActionPending(true);
    try {
      const response = await fetch(
        `${BASE_URL}/users/subscribe/${subscribedTo}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ subscribed: true }),
        }
      );
      const payload = await response.json().catch(() => ({}));
      if (
        response.ok ||
        /already subscribed/i.test(String(payload?.message || ""))
      ) {
        setIsSubscribed(true);
        setModalVisible(false);
        await checkSubscription(subscribedTo);
      }
    } catch (error) {
      console.error("Error subscribing user:", error);
    } finally {
      setSubActionPending(false);
    }
  };

  const handleUnsubscribe = async () => {
    const subscribedTo = profileId;
    const token = getSessionToken();
    if (!subscribedTo || !token || subActionPending) return;
    setSubActionPending(true);
    try {
      const response = await fetch(
        `${BASE_URL}/users/unsubscribe/${subscribedTo}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response.ok) {
        setIsSubscribed(false);
        setModalVisible(false);
        await checkSubscription(subscribedTo);
      }
    } catch (error) {
      console.error("Error unsubscribing user:", error);
    } finally {
      setSubActionPending(false);
    }
  };

  const handleSettingsUnsubscribe = async (subscribedToId) => {
    const token = getSessionToken();
    if (!token || !subscribedToId) return;
    try {
      const response = await fetch(
        `${BASE_URL}/users/unsubscribe/${subscribedToId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!response.ok) throw new Error("Network response was not ok");
      setSubscriptions((prev) =>
        prev.filter(
          (sub) => String(sub.subscribedToId) !== String(subscribedToId)
        )
      );
    } catch (error) {
      console.error("Error unsubscribing:", error);
    }
  };

  const startEditPost = (entry) => {
    const doc = parseDocument(entry.content);
    const pages = ensurePages(doc);
    const markdown = pages
      .map((page, index) => {
        const slideTitle = page.title
          ? `## ${page.title}\n\n`
          : pages.length > 1
            ? `## Page ${index + 1}\n\n`
            : "";
        return `${slideTitle}${blocksToMarkdown(page.blocks)}`;
      })
      .join("\n\n");
    setEditingPostId(entry.id);
    setEditedPost({ title: entry.title, content: markdown });
  };

  const handleSavePost = async (id) => {
    const token = getSessionToken();
    try {
      const response = await fetch(`${BASE_URL}/posts/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editedPost.title,
          content: editedPost.content,
          date: new Date().toISOString(),
        }),
      });
      if (!response.ok) throw new Error("Network response was not ok");
      setPosts((prev) =>
        prev.map((post) =>
          post.id === id
            ? { ...post, title: editedPost.title, content: editedPost.content }
            : post
        )
      );
      setEditingPostId(null);
    } catch (error) {
      console.error("Error updating post:", error);
    }
  };

  useEffect(() => {
    if (modalVisible) {
      document.body.style.overflow = "hidden";
    } else if (!settingsOpen) {
      document.body.style.overflow = "auto";
    }
  }, [modalVisible, settingsOpen]);

  if (!userData?.userId && !profile) {
    return (
      <Container className="py-16">
        <p className="text-sm text-muted dark:text-muted-dark">Loading…</p>
      </Container>
    );
  }

  const person = {
    ...(profile || {}),
    ...(userData || {}),
    id: profile?.id || userData?.userId,
    profilePic: profile?.profilePic || userData?.imageUrl,
  };
  const name = displayNameOf(person);
  const handle = handleOf(person) || handleOf({ userName: userData.userName });
  const reputation = person.reputation || {};
  const joined = formatJoinedDate(person.createdAt);
  const links = externalLinksOf(person);

  const topicList = reputation.topTopics?.length
    ? reputation.topTopics.map((item) => item.topic)
    : person.topics || [];
  const badgeList = Array.isArray(reputation.badges) ? reputation.badges : [];

  const sideMeta = (
    <div className="space-y-4">
      {badgeList.length > 0 && (
        <section className="rounded-lg border border-line p-3.5 dark:border-line-dark">
          <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-muted dark:text-muted-dark">
            Badges
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {badgeList.map((badge) => (
              <Chip key={badge.id} active className="pointer-events-none">
                {badge.label}
              </Chip>
            ))}
          </div>
        </section>
      )}
      {topicList.length > 0 && (
        <section className="rounded-lg border border-line p-3.5 dark:border-line-dark">
          <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-muted dark:text-muted-dark">
            Topics
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {topicList.map((topic) => (
              <Chip key={topic} className="pointer-events-none">
                {topic}
              </Chip>
            ))}
          </div>
        </section>
      )}
    </div>
  );

  return (
    <Container wide className="py-6 sm:py-8">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-6 xl:grid-cols-[minmax(0,720px)_250px] xl:justify-center">
        <div className="min-w-0 xl:max-w-[720px]">
      <header className="relative mb-5 overflow-hidden rounded-lg border border-line bg-canvas animate-fade-up dark:border-line-dark dark:bg-canvas-dark">
        <span
          className="absolute inset-y-0 left-0 w-1 bg-accent"
          aria-hidden="true"
        />
        <div className="flex flex-col gap-4 p-4 pl-5 sm:flex-row sm:items-start sm:justify-between sm:p-5 sm:pl-6">
          <div className="flex min-w-0 items-start gap-3.5">
            <UserAvatar user={person} size={80} />
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                {name}
              </h1>
              <p className="mt-1 text-sm text-muted dark:text-muted-dark">
                {handle || ""}
                {person.location ? ` · ${person.location}` : ""}
                {joined ? ` · Joined ${joined}` : ""}
              </p>
              {person.headline && (
                <p className="mt-2.5 text-sm leading-relaxed text-ink dark:text-ink-dark">
                  {person.headline}
                </p>
              )}
              {person.bio && (
                <p className="mt-2 text-sm leading-relaxed text-muted dark:text-muted-dark">
                  {person.bio}
                </p>
              )}
              {links.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {links.map((link) => (
                    <a
                      key={link.key}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-accent underline-offset-2 hover:underline"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          {isOwnProfile ? (
            <button
              type="button"
              className="btn-ghost shrink-0 self-start"
              onClick={openSettings}
            >
              Edit profile
            </button>
          ) : (
            <button
              type="button"
              className={`${isSubscribed ? "btn-primary" : "btn-ghost"} shrink-0 self-start`}
              onClick={toggleModal}
              disabled={subActionPending}
            >
              {!isLoggedIn
                ? "Follow · email alerts"
                : isSubscribed
                  ? "Following · email alerts"
                  : "Follow · email alerts"}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-line px-4 py-3.5 dark:border-line-dark sm:grid-cols-4 sm:px-5">
          {[
            ["Insights", reputation.insightsCount ?? posts.length],
            ["Likes received", reputation.likesReceived ?? 0],
            ["Followers", reputation.followersCount ?? 0],
            [
              "Top topic",
              reputation.topTopics?.[0]?.topic ||
                (Array.isArray(person.topics) && person.topics[0]) ||
                "—",
            ],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-xs uppercase tracking-[0.14em] text-muted dark:text-muted-dark">
                {label}
              </p>
              <p className="mt-1 text-sm font-medium text-ink dark:text-ink-dark">
                {value}
              </p>
            </div>
          ))}
        </div>
      </header>

      <div className="mb-4 lg:hidden animate-fade-up animate-delay-1">
        {sideMeta}
      </div>

      <div className="mb-5 flex gap-1 border-b border-line dark:border-line-dark animate-fade-up animate-delay-1">
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTab(tab.id)}
            className={`-mb-px border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "border-accent text-ink dark:text-ink-dark"
                : "border-transparent text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Modal isOpen={modalVisible} onClose={() => setModalVisible(false)}>
        <button
          type="button"
          className="absolute right-4 top-4 text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
          onClick={() => setModalVisible(false)}
          aria-label="Close"
        >
          ✕
        </button>
        {!isSubscribed ? (
          <div>
            <h2 className="font-display text-lg font-semibold">
              Follow with email alerts
            </h2>
            <p className="mt-2 text-sm text-muted dark:text-muted-dark">
              Get an email when {name} publishes a new insight.
            </p>
            <button
              type="button"
              onClick={handleSubscribe}
              className="btn-primary mt-6"
              disabled={subActionPending}
            >
              Follow · email alerts
            </button>
          </div>
        ) : (
          <div>
            <h2 className="font-display text-lg font-semibold">
              Following · email alerts
            </h2>
            <p className="mt-2 text-sm text-muted dark:text-muted-dark">
              You’re getting email alerts for new posts from {name}.
            </p>
            <button
              type="button"
              onClick={handleUnsubscribe}
              className="mt-6 inline-flex items-center justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              disabled={subActionPending}
            >
              Unfollow / unsubscribe
            </button>
          </div>
        )}
      </Modal>

      {isOwnProfile && (
        <ProfileSettingsModal
          isOpen={settingsOpen}
          onClose={closeSettings}
          onSaved={(updated) => {
            setProfile((prev) => ({ ...(prev || {}), ...updated }));
            refreshProfile(profileId);
          }}
        />
      )}

      {activeTab === "insights" && (
        <section className="animate-fade-up animate-delay-2">
          <div className="space-y-1 sm:space-y-1.5">
            {posts.length === 0 ? (
              <p className="text-sm text-muted dark:text-muted-dark">
                No insights yet.
              </p>
            ) : (
              posts.map((post) => (
                <React.Fragment key={post.id}>
                  <article className="border-b border-line py-6 sm:py-8 dark:border-line-dark">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-muted dark:text-muted-dark">
                          {Array.isArray(post.topics)
                            ? post.topics.join(" · ")
                            : "No topics"}
                        </p>
                        {editingPostId === post.id ? (
                          <input
                            type="text"
                            name="title"
                            value={editedPost.title}
                            onChange={(e) =>
                              setEditedPost((prev) => ({
                                ...prev,
                                title: e.target.value,
                              }))
                            }
                            className="input-field mt-2.5"
                          />
                        ) : (
                          <h3 className="mt-2.5 font-display text-xl font-semibold tracking-tight sm:text-2xl sm:leading-snug">
                            {post.title}
                          </h3>
                        )}
                      </div>
                      {isOwnProfile && editingPostId !== post.id && (
                        <PostOverflowMenu
                          postId={post.id}
                          postTitle={post.title}
                          onEdit={() => startEditPost(post)}
                          onDeleted={(id) =>
                            setPosts((prev) => prev.filter((p) => p.id !== id))
                          }
                        />
                      )}
                    </div>

                    {editingPostId === post.id ? (
                      <div className="mt-3 space-y-3">
                        <textarea
                          name="content"
                          value={editedPost.content}
                          onChange={(e) =>
                            setEditedPost((prev) => ({
                              ...prev,
                              content: e.target.value,
                            }))
                          }
                          className="input-field min-h-[140px] resize-y"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="btn-primary"
                            onClick={() => handleSavePost(post.id)}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => setEditingPostId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="mt-5">
                          <DeckPager content={post.content} postId={post.id} />
                        </div>
                        {(() => {
                          const plain = documentToPlainText(
                            parseDocument(post.content)
                          );
                          return plain ? (
                            <div className="mt-4">
                              <LinkPreview url={plain} />
                            </div>
                          ) : null;
                        })()}
                        <button
                          type="button"
                          className="mt-5 text-sm text-muted transition-colors hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
                          onClick={() => toggleComments(post.id)}
                          disabled={
                            !(comments[post.id]?.length > 0) &&
                            !commentsVisible[post.id]
                          }
                        >
                          {commentsVisible[post.id]
                            ? "Hide comments"
                            : !(comments[post.id]?.length > 0)
                              ? "No comments"
                              : comments[post.id].length === 1
                                ? "1 comment"
                                : `${comments[post.id].length} comments`}
                        </button>
                      </>
                    )}
                  </article>

                  {commentsVisible[post.id] && comments[post.id] && (
                    <div className="max-h-80 overflow-y-auto border-t border-line pb-2 pt-1 dark:border-line-dark">
                      <ul className="divide-y divide-line dark:divide-line-dark">
                        <TransitionGroup>
                          {comments[post.id].slice(-5).map((comment) => (
                            <CSSTransition
                              key={comment.id}
                              timeout={500}
                              classNames="comment"
                            >
                              <li className="py-3.5 first:pt-2">
                                <div className="flex items-start justify-between gap-3">
                                  <AuthorCard author={comment.User} size="sm" />
                                  <span className="shrink-0 text-xs text-muted dark:text-muted-dark">
                                    {comment.likes} ♥
                                  </span>
                                </div>
                                <p className="mt-1 text-sm leading-relaxed text-muted dark:text-muted-dark">
                                  {comment.content}
                                </p>
                              </li>
                            </CSSTransition>
                          ))}
                        </TransitionGroup>
                      </ul>
                    </div>
                  )}
                </React.Fragment>
              ))
            )}
          </div>
        </section>
      )}

      {activeTab === "activity" && (
        <section className="animate-fade-up animate-delay-2">
          {activityLoading ? (
            <p className="text-sm text-muted dark:text-muted-dark">Loading…</p>
          ) : activity.length === 0 ? (
            <p className="text-sm text-muted dark:text-muted-dark">
              No comments yet.
            </p>
          ) : (
            <ul className="divide-y divide-line dark:divide-line-dark">
              {activity.map((comment) => (
                <li key={comment.id} className="py-4">
                  <p className="text-xs text-muted dark:text-muted-dark">
                    Commented on{" "}
                    {comment.Post?.title ? (
                      <button
                        type="button"
                        className="text-accent underline-offset-2 hover:underline"
                        onClick={() =>
                          navigate(`/post/${comment.Post.id}`)
                        }
                      >
                        {comment.Post.title}
                      </button>
                    ) : (
                      "an insight"
                    )}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink dark:text-ink-dark">
                    {comment.content}
                  </p>
                  <p className="mt-1 text-xs text-muted dark:text-muted-dark">
                    {comment.likes || 0} ♥
                    {comment.date || comment.createdAt
                      ? ` · ${new Date(
                          comment.date || comment.createdAt
                        ).toLocaleDateString()}`
                      : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {activeTab === "subscriptions" && isOwnProfile && (
        <section className="animate-fade-up animate-delay-2">
          <p className="mb-4 text-sm text-muted dark:text-muted-dark">
            Accounts you follow for email alerts.
          </p>
          {subscriptionsLoading ? (
            <p className="text-sm text-muted dark:text-muted-dark">
              Loading subscriptions…
            </p>
          ) : subscriptions.length === 0 ? (
            <p className="text-sm text-muted dark:text-muted-dark">
              No subscriptions yet. Open someone’s profile and choose Follow ·
              email alerts.
            </p>
          ) : (
            <ul className="divide-y divide-line dark:divide-line-dark">
              {subscriptions.map((sub) => {
                const personRow = sub.SubscribedTo || {};
                return (
                  <li
                    key={sub.id || sub.subscribedToId}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <button
                      type="button"
                      className="flex min-w-0 items-center gap-3 text-left"
                      onClick={() =>
                        navigate(`/profile/${sub.subscribedToId}`)
                      }
                    >
                      <UserAvatar user={personRow} size="md" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink dark:text-ink-dark">
                          {displayNameOf(personRow)}
                        </p>
                        <p className="truncate text-xs text-muted dark:text-muted-dark">
                          {personRow.headline ||
                            handleOf(personRow) ||
                            "Member"}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      className="shrink-0 text-sm text-red-600 hover:text-red-700"
                      onClick={() =>
                        handleSettingsUnsubscribe(sub.subscribedToId)
                      }
                    >
                      Unsubscribe
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
        </div>

        <aside className="hidden lg:block animate-fade-up animate-delay-1">
          <div className="sticky top-20">{sideMeta}</div>
        </aside>
      </div>
    </Container>
  );
}

export default ViewProfile;
