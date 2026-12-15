import { useState, useEffect } from "react";
import BASE_URL from "./Config";

const LinkPreview = ({
  url,
  endpoint = `${BASE_URL}/posts/proxy/preview`,
  className = "",
}) => {
  const [linkPreview, setLinkPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!url) {
      return;
    }

    const fetchPreview = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `${endpoint}?url=${encodeURIComponent(url)}`
        );

        if (!response.ok) {
          throw new Error(
            `Failed to fetch preview. Status: ${response.status}`
          );
        }

        const preview = await response.json();
        setLinkPreview(preview);
      } catch (err) {
        console.error("Error fetching link preview:", err);
        setLinkPreview(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPreview();
  }, [url, endpoint]);

  if (isLoading) {
    return (
      <p className="text-xs text-muted dark:text-muted-dark">Loading preview…</p>
    );
  }

  if (!linkPreview) {
    return null;
  }

  return (
    <div
      className={`surface-panel overflow-hidden p-3 ${className}`.trim()}
    >
      <h3 className="text-sm font-medium text-ink dark:text-ink-dark">
        {linkPreview.title}
      </h3>
      {linkPreview.images && linkPreview.images.length > 0 && (
        <img
          src={linkPreview.images[0]}
          alt={linkPreview.title}
          className="mt-2 max-h-40 w-full rounded object-cover"
        />
      )}
      <a
        href={linkPreview.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-block text-sm text-accent hover:underline"
      >
        Visit link
      </a>
      {linkPreview.description && (
        <p className="mt-2 text-xs text-muted dark:text-muted-dark">
          {linkPreview.description}
        </p>
      )}
    </div>
  );
};

export default LinkPreview;
