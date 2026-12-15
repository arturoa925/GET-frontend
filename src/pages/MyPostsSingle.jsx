import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import LinkPreview from "../components/LinkPreview";
import BASE_URL from "../components/Config";
import Container from "../components/ui/Container";
import DeckPager from "../components/post/DeckPager";
import { documentToPlainText, parseDocument } from "../lib/postDocument";

function MyPostsSingle() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`${BASE_URL}/posts/${id}`);
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        const data = await response.json();
        setPost(data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  if (loading) {
    return (
      <Container className="py-16">
        <p className="animate-fade-in text-sm text-muted dark:text-muted-dark">
          Loading…
        </p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-16">
        <p className="text-sm text-red-600">Error: {error.message}</p>
      </Container>
    );
  }

  if (!post) {
    return (
      <Container className="py-16">
        <p className="text-sm text-muted dark:text-muted-dark">Post not found</p>
      </Container>
    );
  }

  const doc = parseDocument(post.content);
  const plainContent = documentToPlainText(doc);

  return (
    <Container className="py-12">
      <article className="animate-fade-up border-b border-line pb-10 dark:border-line-dark">
        <p className="mb-2 text-xs text-muted dark:text-muted-dark">
          {Array.isArray(post.topics) ? post.topics.join(" · ") : "No topics"}
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink dark:text-ink-dark">
          {post.title}
        </h1>
        <div className="mt-3 flex gap-4 text-sm text-muted dark:text-muted-dark">
          <span>{post.likes} likes</span>
          <span>{post.dislikes} dislikes</span>
        </div>
        <div className="mt-6">
          <DeckPager content={post.content} postId={post.id} />
        </div>
        {plainContent && (
          <div className="mt-4">
            <LinkPreview url={plainContent} />
          </div>
        )}
      </article>
    </Container>
  );
}

export default MyPostsSingle;
