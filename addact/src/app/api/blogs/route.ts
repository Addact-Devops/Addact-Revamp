import { NextRequest, NextResponse } from "next/server";

const ES_URL = process.env.ELASTICSEARCH_URL || "http://localhost:9200";
const ES_INDEX = process.env.ELASTICSEARCH_BLOG_INDEX || "blogs";

let cachedBlogWeights = { title: 3, summary: 2, category: 1, authorName: 1 };
let cachedBlogWeightsAt = 0;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim() || "";
  const category = searchParams.get("category")?.trim() || "";
  const page = Math.max(1, Number(searchParams.get("page") || "1"));
  const pageSize = Math.min(500, Math.max(1, Number(searchParams.get("pageSize") || "10")));
  const from = (page - 1) * pageSize;

  const must: Record<string, unknown>[] = [];
  const filter: Record<string, unknown>[] = [];

  if (query) {
    let weights = cachedBlogWeights;
    if (Date.now() - cachedBlogWeightsAt >= 60_000) {
      try {
        const cfgRes = await fetch(`${ES_URL}/blogs_config/_doc/ranking`, { cache: "no-store" });
        if (cfgRes.ok) {
          const cfg = await cfgRes.json();
          if (cfg?._source) {
            weights = { ...weights, ...cfg._source };
            cachedBlogWeights = weights;
            cachedBlogWeightsAt = Date.now();
          }
        }
      } catch {
        // use defaults
      }
    }

    must.push({
      multi_match: {
        query,
        fields: [
          `title^${weights.title}`,
          `summary^${weights.summary}`,
          `category^${weights.category}`,
          `authorName^${weights.authorName}`,
        ],
        fuzziness: "AUTO",
      },
    });
  }

  if (category) {
    filter.push({
      term: {
        "category.keyword": category,
      },
    });
  }

  const esBody = {
    from,
    size: pageSize,
    query: {
      bool: {
        must: must.length > 0 ? must : [{ match_all: {} }],
        filter,
      },
    },
    sort: [{ publishedAt: { order: "desc", unmapped_type: "date" } }],
  };

  try {
    const res = await fetch(`${ES_URL}/${ES_INDEX}/_search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(esBody),
      cache: "no-store",
    });

    if (!res.ok) {
      const errorText = await res.text();
      return NextResponse.json(
        { error: "Elasticsearch query failed", details: errorText },
        { status: res.status }
      );
    }

    const data = await res.json();
    const hits = data.hits?.hits || [];
    const total =
      typeof data.hits?.total === "number"
        ? data.hits.total
        : data.hits?.total?.value || 0;

    return NextResponse.json({
      blogs: hits.map((hit: { _id: string; _source: Record<string, unknown> }) => ({
        id: hit._id,
        ...hit._source,
      })),
      total,
      page,
      pageSize,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to connect to Elasticsearch",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
