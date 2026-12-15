import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Filter } from "bad-words";
import DOMPurify from "dompurify";
import BASE_URL from "../components/Config";
import Container from "../components/ui/Container";
import PostBuilder from "../components/compose/PostBuilder";
import { getSessionToken, getSessionUser, isLoggedIn } from "../lib/session";

function Home() {
  const [publishing, setPublishing] = useState(false);
  const navigate = useNavigate();
  const guest = !isLoggedIn();

  const [title, setTitle] = useState("");
  const [topics, setTopics] = useState([]);
  const [oEmbedData, setOEmbedData] = useState(null);
  const [linkPreview, setLinkPreview] = useState(null);

  const filter = new Filter();

  const fetchOEmbed = async (url) => {
    try {
      const urlRegex =
        /(https?:\/\/(?:www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+))/;
      const match = url.match(urlRegex);

      if (!match || !match[3]) {
        return;
      }

      const videoId = match[3];
      const validUrl = `https://www.youtube.com/watch?v=${videoId}`;
      const oEmbedUrl = `https://www.youtube.com/oembed?url=${validUrl}&format=json`;

      const response = await fetch(oEmbedUrl);

      if (response.ok) {
        const data = await response.json();
        setOEmbedData(data);
      } else {
        setOEmbedData(null);
      }
    } catch (error) {
      console.error("Error fetching oEmbed data:", error);
      setOEmbedData(null);
    }
  };

  const getPreview = async (url) => {
    try {
      const response = await fetch(
        `${BASE_URL}/posts/proxy/preview?url=${encodeURIComponent(url)}`
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch preview. Status: ${response.status}`);
      }

      const preview = await response.json();
      setLinkPreview(preview);
    } catch (error) {
      console.error("Error fetching link preview:", error);
      setLinkPreview(null);
    }
  };

  const handleBodyChange = (plainText) => {
    const sanitized = DOMPurify.sanitize(plainText || "");
    const filtered = filter.clean(sanitized);

    const ytRegex =
      /(https?:\/\/(?:www\.)?(youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]+))(?:\?.*)?/g;
    const anyUrl = /(https?:\/\/\S+)/g;
    const ytMatch = filtered.match(ytRegex);
    const urlMatch = filtered.match(anyUrl);

    if (ytMatch) {
      fetchOEmbed(ytMatch[0]);
    } else {
      setOEmbedData(null);
    }

    if (urlMatch) {
      getPreview(urlMatch[0]);
    } else {
      setLinkPreview(null);
    }
  };

  const handleTitleChange = (value) => {
    const sanitizedTitle = DOMPurify.sanitize(value);
    setTitle(filter.clean(sanitizedTitle));
  };

  const handlePublish = async ({ title: nextTitle, content, topics: nextTopics }) => {
    try {
      setPublishing(true);
      if (!isLoggedIn()) {
        navigate("/login");
        return;
      }

      const user = getSessionUser();
      const token = getSessionToken();

      const response = await fetch(`${BASE_URL}/posts/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: user.id,
          date: new Date().toISOString(),
          title: nextTitle,
          content,
          likes: 0,
          dislikes: 0,
          topics: nextTopics,
        }),
      });

      if (response.ok) {
        setTitle("");
        setTopics([]);
        setOEmbedData(null);
        setLinkPreview(null);
        navigate("/");
        window.location.reload();
      } else {
        const errorText = await response.text();
        console.error("Failed to create post:", response.status, errorText);
      }
    } catch (error) {
      console.error("Error creating post:", error);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <Container className="py-10" wide>
      <section className="mx-auto max-w-3xl animate-fade-up">
        <header className="mb-8">
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-muted dark:text-muted-dark">
            Compose
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink dark:text-ink-dark">
            What did you learn today?
          </h1>
          <p className="mt-2 text-sm text-muted dark:text-muted-dark">
            Use the numbered tools below to set type, layout, and pages — then
            write. Tag topics when you are ready to publish.
          </p>
        </header>

        {guest ? (
          <div className="rounded-lg border border-line p-5 dark:border-line-dark">
            <p className="font-display text-lg font-semibold text-ink dark:text-ink-dark">
              Sign in to publish
            </p>
            <p className="mt-1 text-sm text-muted dark:text-muted-dark">
              Create an account or log in to share an insight.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                className="btn-primary"
                onClick={() => navigate("/register")}
              >
                Sign up
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => navigate("/login")}
              >
                Log in
              </button>
            </div>
          </div>
        ) : (
          <PostBuilder
            title={title}
            onTitleChange={handleTitleChange}
            topics={topics}
            onTopicsChange={setTopics}
            onPublish={handlePublish}
            publishing={publishing}
            oEmbedData={oEmbedData}
            linkPreview={linkPreview}
            onBodyChange={handleBodyChange}
          />
        )}
      </section>
    </Container>
  );
}

export default Home;
