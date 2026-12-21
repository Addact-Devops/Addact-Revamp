import React, { useEffect, useState } from "react";

interface IndexedDoc {
  id: string;
  title?: string;
  slug?: string;
  category?: string;
  type?: string;
  publishedAt?: string | null;
  [key: string]: unknown;
}

type TabKey = "blogs" | "site_search";
const PAGE_SIZE = 20;

export const HomePage = () => {
  const [activeTab, setActiveTab] = useState<TabKey>("blogs");

  // Rebuild state
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Table state
  const [items, setItems] = useState<IndexedDoc[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [fetching, setFetching] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Ranking state (separate per tab)
  const [blogRanking, setBlogRanking] = useState({ title: 3, summary: 2, category: 1, authorName: 1 });
  const [siteRanking, setSiteRanking] = useState<Record<string, number>>({
    "ai-services": 5,
    "development-services": 5,
    "digital-marketing": 4,
    "qa-testing": 4,
    "hire-experts": 4,
    industries: 3,
    "case-studies": 3,
    blogs: 2,
    events: 1,
    webinars: 1,
    "press-releases": 1,
    careers: 1,
  });
  const [savingRanking, setSavingRanking] = useState(false);
  const [rankingStatus, setRankingStatus] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const loadIndexData = async (tab: TabKey, q = "", targetPage = 1) => {
    setFetching(true);
    try {
      const params = new URLSearchParams({
        page: String(targetPage),
        pageSize: String(PAGE_SIZE),
      });
      if (q) params.set("q", q);
      const endpoint =
        tab === "blogs" ? "/api/es-blogs-index-data" : "/api/site-search/data";
      const res = await fetch(`${endpoint}?${params.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.total || 0);
      setPage(targetPage);
    } catch {
      setItems([]);
      setTotal(0);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    setStatus(null);
    setError(null);
    setRankingStatus(null);
    setExpandedId(null);
    setSearch("");
    loadIndexData(activeTab, "", 1);

    const rankEndpoint =
      activeTab === "blogs" ? "/api/es-blogs-ranking" : "/api/site-search/ranking";
    fetch(rankEndpoint)
      .then((r) => r.json())
      .then((d) => {
        if (d && typeof d === "object") {
          if (activeTab === "blogs" && typeof d.title === "number") setBlogRanking(d);
          else if (activeTab === "site_search" && typeof d.blogs === "number") setSiteRanking(d);
        }
      })
      .catch(() => {});
  }, [activeTab]);

  const handleRebuild = async () => {
    setLoading(true);
    setStatus(null);
    setError(null);

    const endpoint =
      activeTab === "blogs"
        ? "/api/addact-blogs/rebuild-index"
        : "/api/site-search/rebuild-index";

    try {
      const res = await fetch(endpoint, {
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
        setStatus(
          `Successfully indexed ${data.indexed ?? 0} items into '${data.index || activeTab}'.`
        );
        loadIndexData(activeTab, search, 1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRanking = async () => {
    setSavingRanking(true);
    setRankingStatus(null);
    const endpoint =
      activeTab === "blogs" ? "/api/es-blogs-ranking" : "/api/site-search/ranking";
    const payload = activeTab === "blogs" ? blogRanking : siteRanking;

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setRankingStatus(`Ranking priority saved for '${activeTab}'!`);
      }
    } finally {
      setSavingRanking(false);
    }
  };

  const currentRanking = activeTab === "blogs" ? blogRanking : siteRanking;
  const rankingFields =
    activeTab === "blogs"
      ? (["title", "summary", "category", "authorName"] as const)
      : ([
          "ai-services",
          "development-services",
          "digital-marketing",
          "qa-testing",
          "hire-experts",
          "industries",
          "case-studies",
          "blogs",
          "events",
          "webinars",
          "press-releases",
          "careers",
          "field_title",
          "field_summary",
          "field_category",
          "field_slug",
          "field_author",
        ] as const);

  return (
    <div style={{ padding: "32px", maxWidth: "1050px" }}>
      <h1 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "8px" }}>
        Elasticsearch Sync
      </h1>
      <p style={{ color: "#666", marginBottom: "20px" }}>
        Manage indexes, ranking priorities, and indexed documents independently.
      </p>

      {/* Index Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        {(
          [
            { key: "blogs", label: "Blogs (blogs)" },
            { key: "site_search", label: "Global Search (site_search)" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: "10px 18px",
              borderRadius: "6px",
              border: "1px solid #dcdce4",
              fontWeight: 600,
              cursor: "pointer",
              background: activeTab === tab.key ? "#4945ff" : "#fff",
              color: activeTab === tab.key ? "#fff" : "#32324d",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Rebuild Card */}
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
          <strong>Index Name:</strong> <code>{activeTab}</code> &nbsp;|&nbsp;{" "}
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
          {loading ? "Rebuilding..." : `Rebuild ${activeTab} Index`}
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

      {/* Ranking Priority Card */}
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
          Search Ranking Priority ({activeTab})
        </h2>
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "flex-end" }}>
          {rankingFields.map((field) => (
            <label
              key={field}
              style={{ display: "flex", flexDirection: "column", fontSize: "13px", gap: "4px" }}
            >
              <span style={{ fontWeight: 600 }}>
                {field.startsWith("field_") ? `Field: ${field.replace("field_", "")}` : field}
              </span>
              <input
                type="number"
                min={1}
                max={20}
                value={(currentRanking as Record<string, number>)[field] ?? 1}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value || 1));
                  if (activeTab === "blogs") {
                    setBlogRanking((prev) => ({ ...prev, [field]: val }));
                  } else {
                    setSiteRanking((prev) => ({ ...prev, [field]: val }));
                  }
                }}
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

      {/* Table Card */}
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
            onKeyDown={(e) => e.key === "Enter" && loadIndexData(activeTab, search, 1)}
            placeholder={`Search ${activeTab} by title, slug, category...`}
            style={{
              flex: 1,
              padding: "8px 12px",
              border: "1px solid #dcdce4",
              borderRadius: "4px",
            }}
          />
          <button
            type="button"
            onClick={() => loadIndexData(activeTab, search, 1)}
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
                    No indexed documents found in {activeTab}.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const isExpanded = expandedId === item.id;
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
              onClick={() => loadIndexData(activeTab, search, page - 1)}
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
              onClick={() => loadIndexData(activeTab, search, page + 1)}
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
