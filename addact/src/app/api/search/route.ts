import { NextRequest, NextResponse } from "next/server";

const ES_URL = process.env.ELASTICSEARCH_URL || "http://localhost:9200";
const ES_SITE_INDEX = process.env.ELASTICSEARCH_SITE_INDEX || "site_search";

let cachedSiteWeights: Record<string, number> | null = null;
let cachedSiteWeightsAt = 0;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim() || "";
  const typesParam = searchParams.get("types")?.trim() || "";
  const types = typesParam ? typesParam.split(",").filter(Boolean) : [];
  const page = Math.max(1, Number(searchParams.get("page") || "1"));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") || "12")));
  const from = (page - 1) * pageSize;

  let typeWeights: Record<string, number> = {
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
  };

  if (query) {
    if (cachedSiteWeights && Date.now() - cachedSiteWeightsAt < 60_000) {
      typeWeights = cachedSiteWeights;
    } else {
      try {
        const cfgRes = await fetch(`${ES_URL}/site_search_config/_doc/ranking`, { cache: "no-store" });
        if (cfgRes.ok) {
          const cfg = await cfgRes.json();
          if (cfg?._source) {
            typeWeights = { ...typeWeights, ...cfg._source };
            cachedSiteWeights = typeWeights;
            cachedSiteWeightsAt = Date.now();
          }
        }
      } catch {
        // use defaults
      }
    }
  }

  const dynamicFields = [
    `title^${typeWeights.field_title ?? 6}`,
    `summary^${typeWeights.field_summary ?? 3}`,
    `category^${typeWeights.field_category ?? 1}`,
    `slug^${typeWeights.field_slug ?? 1}`,
    `author^${typeWeights.field_author ?? 2}`,
  ];

  const baseQuery = query
    ? {
        bool: {
          must: [
            {
              multi_match: {
                query,
                fields: dynamicFields,
                fuzziness: "AUTO",
              },
            },
          ],
          should: [
            {
              multi_match: {
                query,
                fields: dynamicFields,
                type: "phrase",
                boost: 5,
              },
            },
            {
              multi_match: {
                query,
                fields: dynamicFields,
                operator: "and",
                boost: 4,
              },
            },
            {
              match_phrase: {
                title: {
                  query,
                  slop: 2,
                  boost: 5,
                },
              },
            },
          ],
        },
      }
    : { match_all: {} };

  const filter: Record<string, unknown>[] =
    types.length > 0 ? [{ terms: { "type.keyword": types } }] : [];

  const functions = Object.entries(typeWeights)
    .filter(([t]) => !t.startsWith("field_"))
    .map(([t, weight]) => ({
    filter: { term: { "type.keyword": t } },
    weight: Math.max(1, Number(weight) || 1),
  }));

  const esBody = {
    from,
    size: pageSize,
    query: {
      function_score: {
        query: {
          bool: {
            must: [baseQuery],
            filter,
          },
        },
        functions,
        score_mode: "sum",
        boost_mode: "multiply",
      },
    },
    aggs: {
      by_type: {
        terms: { field: "type.keyword", size: 30 },
      },
    },
    sort: query
      ? ["_score", { publishedAt: { order: "desc", unmapped_type: "date" } }]
      : ["_score", { publishedAt: { order: "desc", unmapped_type: "date" } }],
  };

  try {
    const res = await fetch(`${ES_URL}/${ES_SITE_INDEX}/_search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(esBody),
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { items: [], total: 0, counts: {}, error: await res.text() },
        { status: res.status }
      );
    }

    const data = await res.json();
    const hits = data.hits?.hits || [];
    const total =
      typeof data.hits?.total === "number" ? data.hits.total : data.hits?.total?.value || 0;

    const counts: Record<string, number> = {};
    for (const bucket of data.aggregations?.by_type?.buckets || []) {
      counts[bucket.key] = bucket.doc_count;
    }

    return NextResponse.json({
      items: hits.map((h: { _id: string; _source: Record<string, unknown> }) => ({
        id: h._id,
        ...h._source,
      })),
      total,
      counts,
      page,
      pageSize,
    });
  } catch (error) {
    return NextResponse.json(
      {
        items: [],
        total: 0,
        counts: {},
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
