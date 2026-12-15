/** Derive feed-rail stats from the posts payload (authors already include reputation). */

export function trendingTopicsFromPosts(posts, limit = 8) {
  const counts = {};
  for (const post of posts || []) {
    for (const topic of post.topics || []) {
      const key = String(topic || "").trim();
      if (!key) continue;
      counts[key] = (counts[key] || 0) + 1;
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([topic, count]) => ({ topic, count }));
}

export function topContributorsFromPosts(posts, limit = 5) {
  const byId = {};
  for (const post of posts || []) {
    const user = post.User;
    if (!user?.id) continue;
    const id = String(user.id);
    if (!byId[id]) {
      byId[id] = {
        ...user,
        insightsInFeed: 0,
        likesInFeed: 0,
      };
    }
    byId[id].insightsInFeed += 1;
    byId[id].likesInFeed += post.likes || 0;
    if (user.reputation) {
      byId[id].reputation = user.reputation;
    }
    if (user.headline) byId[id].headline = user.headline;
    if (user.displayName) byId[id].displayName = user.displayName;
    if (user.profilePic) byId[id].profilePic = user.profilePic;
  }

  return Object.values(byId)
    .sort((a, b) => {
      const scoreA =
        a.reputation?.score ?? a.likesInFeed + a.insightsInFeed * 2;
      const scoreB =
        b.reputation?.score ?? b.likesInFeed + b.insightsInFeed * 2;
      return scoreB - scoreA;
    })
    .slice(0, limit);
}
