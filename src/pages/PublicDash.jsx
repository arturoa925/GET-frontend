import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PublicPost from "../components/PublicPost";
import Filters from "../components/FilterPosts";
import FeedNav from "../components/feed/FeedNav";
import FeedSideRail from "../components/feed/FeedSideRail";
import Container from "../components/ui/Container";
import BASE_URL from "../components/Config";
import {
  topContributorsFromPosts,
  trendingTopicsFromPosts,
} from "../lib/feedStats";
import { getSessionToken, getSessionUserId } from "../lib/session";
import { TOPICS } from "../lib/topics";

function PublicDash() {
  const navigate = useNavigate();
  const [post, setPost] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [allPosts, setAllPosts] = useState([]);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [sortBy, setSortBy] = useState("latest");
  const [feedMode, setFeedMode] = useState("foryou");
  const [followingIds, setFollowingIds] = useState([]);

  // Always use the curated preset list for filter chips (not legacy post tags).
  const topics = TOPICS;

  const trendingTopics = useMemo(
    () => trendingTopicsFromPosts(allPosts, 8),
    [allPosts]
  );
  const contributors = useMemo(
    () => topContributorsFromPosts(allPosts, 5),
    [allPosts]
  );

  const applyFilters = (posts, topicList, mode, following) => {
    let next = posts;
    if (mode === "following") {
      const set = new Set((following || []).map(String));
      next = next.filter((entry) => set.has(String(entry.User?.id)));
    }
    if (topicList.length > 0) {
      next = next.filter((entry) =>
        (entry.topics || []).some((postTopic) => topicList.includes(postTopic))
      );
    }
    return next;
  };

  const handleTopicChange = (topic) => {
    const updatedTopics = selectedTopics.includes(topic)
      ? selectedTopics.filter((t) => t !== topic)
      : [...selectedTopics, topic];
    setSelectedTopics(updatedTopics);
    setFilteredPosts(
      applyFilters(allPosts, updatedTopics, feedMode, followingIds)
    );
    if (updatedTopics.length && feedMode !== "topics") {
      setFeedMode("topics");
    }
  };

  const clearTopics = () => {
    setSelectedTopics([]);
    setFilteredPosts(applyFilters(allPosts, [], feedMode, followingIds));
  };

  const handleFeedMode = (mode) => {
    setFeedMode(mode);
    if (mode === "foryou") {
      setSelectedTopics([]);
      setFilteredPosts(applyFilters(allPosts, [], mode, followingIds));
      return;
    }
    if (mode === "following") {
      setFilteredPosts(
        applyFilters(allPosts, selectedTopics, mode, followingIds)
      );
      return;
    }
    // topics — keep current topic filters; scroll filters into view on small screens
    setFilteredPosts(
      applyFilters(allPosts, selectedTopics, mode, followingIds)
    );
    if (typeof document !== "undefined") {
      document.getElementById("topic-filters")?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  };

  useEffect(() => {
    const fetchAllPosts = async () => {
      try {
        const response = await fetch(`${BASE_URL}/posts`);
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        const data = await response.json();

        setAllPosts(data);
        setFilteredPosts(data);
        const sortPosts = [...data].sort(
          (a, b) =>
            new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
        );
        setPost(sortPosts);
      } catch (err) {
        setError(err);
        console.error("Error fetching post data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllPosts();
  }, []);

  useEffect(() => {
    const viewerId = getSessionUserId();
    const token = getSessionToken();
    if (!viewerId || !token) {
      setFollowingIds([]);
      return;
    }
    const loadFollowing = async () => {
      try {
        const response = await fetch(
          `${BASE_URL}/users/${viewerId}/subscriptions`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!response.ok) return;
        const data = await response.json();
        setFollowingIds(
          (Array.isArray(data) ? data : []).map(
            (sub) => sub.subscribedToId || sub.SubscribedTo?.id
          ).filter(Boolean)
        );
      } catch {
        setFollowingIds([]);
      }
    };
    loadFollowing();
  }, []);

  const handleLikeUpdate = (id, newLikeCount) => {
    setPost((prevPosts) => {
      const updatedPosts = prevPosts.map((entry) =>
        entry.id === id ? { ...entry, likes: newLikeCount } : entry
      );
      return updatedPosts.sort(
        (a, b) =>
          new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
      );
    });
  };

  const handleDislikeUpdate = (id, newDislikeCount) => {
    setPost((prevPosts) => {
      const updatedPosts = prevPosts.map((entry) =>
        entry.id === id ? { ...entry, dislikes: newDislikeCount } : entry
      );
      return updatedPosts.sort(
        (a, b) =>
          new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
      );
    });
  };

  const handleCommentUpdate = (id, newCommentCount) => {
    setPost((prevPosts) => {
      const updatedPosts = prevPosts.map((entry) =>
        entry.id === id ? { ...entry, comments: newCommentCount } : entry
      );
      return updatedPosts.sort(
        (a, b) =>
          new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
      );
    });
  };

  const handleLikedCommentUpdate = (id, newLikedCommentCount) => {
    setPost((prevPosts) => {
      const updatedPosts = prevPosts.map((entry) =>
        entry.id === id
          ? { ...entry, likedComments: newLikedCommentCount }
          : entry
      );
      return updatedPosts.sort((a, b) => b.likedComments - a.likedComments);
    });
  };

  const renderPost = (entry, index) => (
    <div
      key={entry.id}
      className={`animate-fade-up ${
        index < 5 ? `animate-delay-${index + 1}` : ""
      }`}
    >
      <PublicPost
        id={entry.id}
        author={entry.User}
        userId={entry.User.id}
        userName={entry.User.userName}
        title={entry.title}
        content={entry.content}
        imageUrl={entry.User?.profilePic || ""}
        likes={entry.likes}
        dislikes={entry.dislikes}
        date={entry.date}
        createdAt={entry.createdAt}
        finalComments={[...(entry.Comments || [])]}
        topics={entry.User.topics}
        topicsPosts={entry.topics}
        likeUpdate={handleLikeUpdate}
        dislikeUpdate={handleDislikeUpdate}
        commentUpdate={handleCommentUpdate}
        likedCommentUpdate={handleLikedCommentUpdate}
        allPosts={allPosts}
      />
    </div>
  );

  if (loading) {
    return (
      <Container wide className="py-10">
        <p className="animate-fade-in text-sm text-muted dark:text-muted-dark">
          Loading insights…
        </p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container wide className="py-10">
        <p className="text-sm text-red-600">Error: {error.message}</p>
      </Container>
    );
  }

  if (!post) {
    return (
      <Container wide className="py-10">
        <p className="text-sm text-muted dark:text-muted-dark">No posts found</p>
      </Container>
    );
  }

  const visiblePosts = [...filteredPosts].sort((a, b) => {
    if (sortBy === "top") {
      return (b.likes || 0) - (a.likes || 0);
    }
    return new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt);
  });

  const emptyMessage =
    feedMode === "following" && followingIds.length === 0
      ? "Follow someone to fill this tab — open a profile and choose Follow · email alerts."
      : feedMode === "following"
        ? "No insights from people you follow yet."
        : selectedTopics.length > 0
          ? "No insights match these topics."
          : "No insights yet.";

  return (
    <div className="pb-12 pt-4 sm:pt-5">
      <Container wide>
        <header className="relative mb-4 overflow-hidden rounded-lg border border-line bg-canvas animate-fade-up dark:border-line-dark dark:bg-canvas-dark sm:mb-5">
          <span
            className="absolute inset-y-0 left-0 w-1 bg-accent"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-3 px-3.5 py-3.5 pl-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4 sm:pl-6">
            <div className="min-w-0 max-w-2xl">
              <p className="mb-1 text-xs font-medium uppercase tracking-[0.18em] text-accent">
                Insights
              </p>
              <h1 className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl dark:text-ink-dark">
                Learn in public. Leave what you figured out.
              </h1>
            </div>
            <button
              type="button"
              className="btn-primary shrink-0 self-start !px-3 !py-1.5 text-xs sm:self-auto"
              onClick={() => navigate("/compose")}
            >
              Share an insight
            </button>
          </div>
        </header>

        <div className="mb-4 flex flex-col gap-2.5 border-b border-line pb-3 animate-fade-up animate-delay-1 dark:border-line-dark sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="inline-flex rounded-md border border-line p-0.5 dark:border-line-dark"
            role="group"
            aria-label="Sort insights"
          >
            {[
              { id: "latest", label: "Latest" },
              { id: "top", label: "Top" },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setSortBy(option.id)}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                  sortBy === option.id
                    ? "bg-ink text-canvas dark:bg-ink-dark dark:text-canvas-dark"
                    : "text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted dark:text-muted-dark">
            {selectedTopics.length > 0
              ? `Filtered by ${selectedTopics.length} topic${
                  selectedTopics.length === 1 ? "" : "s"
                }`
              : feedMode === "following"
                ? "Following"
                : "All topics"}
          </p>
        </div>

        {/* Mobile feed nav + topics */}
        <div className="mb-4 space-y-3 xl:hidden animate-fade-up animate-delay-1">
          <FeedNav
            mode={feedMode}
            onModeChange={handleFeedMode}
            className="flex gap-1 space-y-0 overflow-x-auto [&>button]:w-auto [&>button]:shrink-0"
          />
          <div className="md:hidden">
            <Filters
              topics={topics}
              selectedTopics={selectedTopics}
              handleTopicChange={handleTopicChange}
              onClear={clearTopics}
              layout="horizontal"
            />
          </div>
        </div>

        {/*
          XL: left nav | reading column | right rail
          MD+: reading + right rail
          Mobile: reading, then rails stacked below
        */}
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_220px] md:gap-5 lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-6 xl:grid-cols-[148px_minmax(0,720px)_250px] xl:justify-center xl:gap-7">
          <aside className="hidden xl:block animate-fade-up animate-delay-1">
            <div className="sticky top-20">
              <FeedNav mode={feedMode} onModeChange={handleFeedMode} />
              <div className="mt-5 border-t border-line pt-4 dark:border-line-dark">
                <Filters
                  topics={topics}
                  selectedTopics={selectedTopics}
                  handleTopicChange={handleTopicChange}
                  onClear={clearTopics}
                  layout="vertical"
                />
              </div>
            </div>
          </aside>

          <section className="mx-auto min-w-0 w-full max-w-[720px] animate-fade-up animate-delay-2 md:mx-0 md:max-w-none xl:max-w-[720px]">
            {visiblePosts.length === 0 ? (
              <p className="rounded-lg border border-dashed border-line px-4 py-8 text-center text-sm text-muted dark:border-line-dark dark:text-muted-dark">
                {emptyMessage}
              </p>
            ) : (
              <div className="space-y-1 sm:space-y-1.5">
                {visiblePosts.map((entry, index) => renderPost(entry, index))}
              </div>
            )}
          </section>

          <aside className="hidden md:block animate-fade-up animate-delay-2">
            <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto overscroll-contain pr-0.5">
              <FeedSideRail
                trendingTopics={trendingTopics}
                contributors={contributors}
                selectedTopics={selectedTopics}
                onTopicClick={handleTopicChange}
              />
            </div>
          </aside>
        </div>

        {/* Stacked rails under feed on small screens */}
        <div className="mt-8 space-y-4 md:hidden animate-fade-up">
          <FeedSideRail
            trendingTopics={trendingTopics}
            contributors={contributors}
            selectedTopics={selectedTopics}
            onTopicClick={handleTopicChange}
          />
        </div>
      </Container>
    </div>
  );
}

export default PublicDash;
