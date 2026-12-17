import React, { useEffect, useState } from "react";

interface IndexedBlog {
  id: string;
  title?: string;
  slug?: string;
  category?: string;
  publishedAt?: string | null;
}

export const HomePage = () => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<IndexedBlog[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [fetching, setFetching] = useState(false);

  const loadIndexData = async (q = "") => {
    setFetching(true);
    try {
      const url = q
        ? `/api/addact-blogs/index-data?q=${encodeURIComponent(q)}`
        : "/api/addact-blogs/index-data";
      const res = await fetch(url);
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch {
      // ignore initial fetch error
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    loadIndexData();
  }, []);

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
        loadIndexData(search);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "32px", maxWidth: "1000px" }}>
      <h1 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "8px" }}>
        Elasticsearch Sync
      </h1>
      <p style={{ color: "#666", marginBottom: "24px" }}>
        Manage and inspect the <code>blogs</code> Elasticsearch index directly from Strapi.
      </p>

      <div
        style={{
          border: "1px solid #dcdce4",
          borderRadius: "6px",
          padding: "24px",
          background: "#fff",
          marginBottom: "24px",
        }}
      >
        <div style={{ marginBottom: "16px" }}>
          <strong>Index Name:</strong> <code>blogs</code> &nbsp;|&nbsp;{" "}
          <strong>Total Indexed:</strong> {total}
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

      <div
        style={{
          border: "1px solid #dcdce4",
          borderRadius: "6px",
          padding: "24px",
          background: "#fff",
        }}
      >
        <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadIndexData(search)}
            placeholder="Search indexed blogs by title, slug, category..."
            style={{
              flex: 1,
              padding: "8px 12px",
              border: "1px solid #dcdce4",
              borderRadius: "4px",
            }}
          />
          <button
            type="button"
            onClick={() => loadIndexData(search)}
            style={{
              background: "#32324d",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              padding: "8px 16px",
              cursor: "pointer",
            }}
          >
            {fetching ? "Loading..." : "Search"}
          </button>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #dcdce4", textAlign: "left" }}>
                <th style={{ padding: "8px" }}>Title</th>
                <th style={{ padding: "8px" }}>Slug</th>
                <th style={{ padding: "8px" }}>Category</th>
                <th style={{ padding: "8px" }}>Published</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: "16px", textAlign: "center", color: "#888" }}>
                    No indexed blogs found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: "8px", fontWeight: 500 }}>{item.title || "-"}</td>
                    <td style={{ padding: "8px", color: "#555" }}>{item.slug || "-"}</td>
                    <td style={{ padding: "8px" }}>{item.category || "-"}</td>
                    <td style={{ padding: "8px", color: "#666" }}>
                      {item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
