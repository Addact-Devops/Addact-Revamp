import React, { useState } from "react";

export const HomePage = () => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRebuild = async () => {
    setLoading(true);
    setStatus(null);
    setError(null);

    try {
      const res = await fetch("/api/addact-blogs/rebuild-index", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();

      if (!res.ok) {
        const detail =
          data?.error?.details?.error ||
          (data?.error?.details ? JSON.stringify(data.error.details) : "");
        setError(
          [data?.error?.message || data?.message || "Failed to rebuild index", detail]
            .filter(Boolean)
            .join(" — ")
        );
      } else {
        setStatus(`Successfully indexed ${data.indexed ?? 0} blogs into '${data.index || "blogs"}'.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "32px", maxWidth: "720px" }}>
      <h1 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "8px" }}>
        Elasticsearch Sync
      </h1>
      <p style={{ color: "#666", marginBottom: "24px" }}>
        Manage and rebuild the <code>blogs</code> Elasticsearch index directly from Strapi.
      </p>

      <div
        style={{
          border: "1px solid #dcdce4",
          borderRadius: "6px",
          padding: "24px",
          background: "#fff",
        }}
      >
        <div style={{ marginBottom: "16px" }}>
          <strong>Index Name:</strong> <code>blogs</code>
        </div>

        <button
          type="button"
          onClick={handleRebuild}
          disabled={loading}
          style={{
            background: loading ? "#8e8ea9" : "#4945ff",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            padding: "10px 18px",
            fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Rebuilding..." : "Rebuild Index"}
        </button>

        {status && (
          <div
            style={{
              marginTop: "16px",
              padding: "12px",
              borderRadius: "4px",
              background: "#eafbe7",
              color: "#2f6846",
            }}
          >
            {status}
          </div>
        )}

        {error && (
          <div
            style={{
              marginTop: "16px",
              padding: "12px",
              borderRadius: "4px",
              background: "#fcecea",
              color: "#b72b1a",
            }}
          >
            {error}
          </div>
        )}
      </div>
    </div>
  );
};
