import React, { useEffect, useState } from "react";

interface IndexedBlog {
  id: string;
  title?: string;
  slug?: string;
  category?: string;
  publishedAt?: string | null;
  [key: string]: unknown;
}

const PAGE_SIZE = 20;

export const HomePage = () => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<IndexedBlog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [fetching, setFetching] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [ranking, setRanking] = useState({ title: 3, summary: 2, category: 1, authorName: 1 });
  const [savingRanking, setSavingRanking] = useState(false);
  const [rankingStatus, setRankingStatus] = useState<string | null>(null);
  const [siteRebuilding, setSiteRebuilding] = useState(false);
  const [siteStatus, setSiteStatus] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const loadIndexData = async (q = "", targetPage = 1) => {
    setFetching(true);
    try {
      const params = new URLSearchParams({
        page: String(targetPage),
        pageSize: String(PAGE_SIZE),
      });
      if (q) params.set("q", q);
      const res = await fetch(`/api/es-blogs-index-data?${params.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.total || 0);
      setPage(targetPage);
    } catch {
      // ignore initial fetch error
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    loadIndexData("", 1);
    fetch("/api/es-blogs-ranking")
      .then((r) => r.json())
      .then((d) => {
        if (d && typeof d.title === "number") setRanking(d);
      })
      .catch(() => {});
  }, []);

  const handleSaveRanking = async () => {
    setSavingRanking(true);
    setRankingStatus(null);
    try {
      const res = await fetch("/api/es-blogs-ranking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ranking),
      });
      if (res.ok) {
        setRankingStatus("Ranking priority saved!");
      }
    } finally {
      setSavingRanking(false);
    }
  };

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
        loadIndexData(search, 1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleRebuildSiteSearch = async () => {
    setSiteRebuilding(true);
    setSiteStatus(null);
    try {
      const res = await fetch("/api/site-search/rebuild-index", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setSiteStatus(`Indexed ${data.indexed ?? 0} total items into 'site_search'.`);
      } else {
        setSiteStatus(data?.error?.message || "Failed to rebuild site_search");
      }
    } catch (err) {
      setSiteStatus(err instanceof Error ? err.message : "Network error");
    } finally {
      setSiteRebuilding(false);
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

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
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

          <button
            type="button"
            onClick={handleRebuildSiteSearch}
            disabled={siteRebuilding}
            style={{
              background: siteRebuilding ? "#8e8ea9" : "#272742",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              padding: "10px 18px",
              fontWeight: 600,
              cursor: siteRebuilding ? "not-allowed" : "pointer",
            }}
          >
            {siteRebuilding ? "Rebuilding site_search..." : "Rebuild Global Search (site_search)"}
          </button>
        </div>

        {siteStatus && (
          <div
            style={{
              marginTop: "12px",
              padding: "10px 12px",
              borderRadius: "4px",
              background: "#eef0ff",
              color: "#32324d",
              fontSize: "13px",
            }}
          >
            {siteStatus}
          </div>
        )}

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
          marginBottom: "24px",
        }}
      >
        <h2 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "12px" }}>
          Search Ranking Priority (Boost)
        </h2>
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "flex-end" }}>
          {(["title", "summary", "category", "authorName"] as const).map((field) => (
            <label key={field} style={{ display: "flex", flexDirection: "column", fontSize: "13px", gap: "4px" }}>
              <span style={{ fontWeight: 600 }}>{field}</span>
              <input
                type="number"
                min={1}
                max={20}
                value={ranking[field]}
                onChange={(e) =>
                  setRanking((prev) => ({ ...prev, [field]: Math.max(1, Number(e.target.value || 1)) }))
                }
                style={{
                  width: "90px",
                  padding: "6px 10px",
                  border: "1px solid #dcdce4",
                  borderRadius: "4px",
                }}
              />
            </label>
          ))}
          <button
            type="button"
            onClick={handleSaveRanking}
            disabled={savingRanking}
            style={{
              background: savingRanking ? "#8e8ea9" : "#32324d",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              padding: "8px 16px",
              fontWeight: 600,
              cursor: savingRanking ? "not-allowed" : "pointer",
            }}
          >
            {savingRanking ? "Saving..." : "Save Ranking"}
          </button>
        </div>
        {rankingStatus && (
          <div style={{ marginTop: "10px", color: "#2f6846", fontSize: "13px", fontWeight: 500 }}>
            {rankingStatus}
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
            onKeyDown={(e) => e.key === "Enter" && loadIndexData(search, 1)}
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
            onClick={() => loadIndexData(search, 1)}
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
                <th style={{ padding: "8px", width: "32px" }}></th>
                <th style={{ padding: "8px" }}>Title</th>
                <th style={{ padding: "8px" }}>Slug</th>
                <th style={{ padding: "8px" }}>Category</th>
                <th style={{ padding: "8px" }}>Published</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: "16px", textAlign: "center", color: "#888" }}>
                    No indexed blogs found.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const isExpanded = expandedId === item.id;
                  const handleRebuildSiteSearch = async () => {
    setSiteRebuilding(true);
    setSiteStatus(null);
    try {
      const res = await fetch("/api/site-search/rebuild-index", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setSiteStatus(`Indexed ${data.indexed ?? 0} total items into 'site_search'.`);
      } else {
        setSiteStatus(data?.error?.message || "Failed to rebuild site_search");
      }
    } catch (err) {
      setSiteStatus(err instanceof Error ? err.message : "Network error");
    } finally {
      setSiteRebuilding(false);
    }
  };

  return (
                    <React.Fragment key={item.id}>
                      <tr
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        style={{
                          borderBottom: "1px solid #eee",
                          cursor: "pointer",
                          background: isExpanded ? "#f6f6f9" : "transparent",
                        }}
                      >
                        <td style={{ padding: "8px", color: "#4945ff", fontSize: "12px" }}>
                          {isExpanded ? "▼" : "▶"}
                        </td>
                        <td style={{ padding: "8px", fontWeight: 500 }}>{item.title || "-"}</td>
                        <td style={{ padding: "8px", color: "#555" }}>{item.slug || "-"}</td>
                        <td style={{ padding: "8px" }}>{item.category || "-"}</td>
                        <td style={{ padding: "8px", color: "#666" }}>
                          {item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : "-"}
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr style={{ borderBottom: "1px solid #dcdce4", background: "#fafafa" }}>
                          <td colSpan={5} style={{ padding: "12px 16px" }}>
                            <table
                              style={{
                                width: "100%",
                                borderCollapse: "collapse",
                                fontSize: "13px",
                                background: "#fff",
                                border: "1px solid #e5e5ef",
                              }}
                            >
                              <tbody>
                                {Object.entries(item).map(([key, val]) => (
                                  <tr key={key} style={{ borderBottom: "1px solid #eee" }}>
                                    <td
                                      style={{
                                        padding: "8px 12px",
                                        fontWeight: 600,
                                        width: "160px",
                                        color: "#32324d",
                                        background: "#f6f6f9",
                                        verticalAlign: "top",
                                      }}
                                    >
                                      {key}
                                    </td>
                                    <td
                                      style={{
                                        padding: "8px 12px",
                                        color: "#4a4a6a",
                                        wordBreak: "break-word",
                                      }}
                                    >
                                      {val === null || val === undefined || val === ""
                                        ? "-"
                                        : typeof val === "object"
                                          ? JSON.stringify(val)
                                          : String(val)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "16px",
            fontSize: "14px",
          }}
        >
          <span style={{ color: "#666" }}>
            Page {page} of {totalPages} ({total} total)
          </span>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              disabled={page <= 1 || fetching}
              onClick={() => loadIndexData(search, page - 1)}
              style={{
                padding: "6px 12px",
                border: "1px solid #dcdce4",
                borderRadius: "4px",
                background: page <= 1 ? "#f6f6f9" : "#fff",
                cursor: page <= 1 ? "not-allowed" : "pointer",
              }}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages || fetching}
              onClick={() => loadIndexData(search, page + 1)}
              style={{
                padding: "6px 12px",
                border: "1px solid #dcdce4",
                borderRadius: "4px",
                background: page >= totalPages ? "#f6f6f9" : "#fff",
                cursor: page >= totalPages ? "not-allowed" : "pointer",
              }}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
