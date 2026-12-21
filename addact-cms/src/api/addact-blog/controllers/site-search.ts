const SOURCES: {
  uid: string;
  type: string;
  category: string;
  basePath: string;
}[] = [
  { uid: "api::ai-services-detail.ai-services-detail", type: "ai-services", category: "AI Services", basePath: "/ai-services" },
  { uid: "api::digital-marketing-detail.digital-marketing-detail", type: "digital-marketing", category: "Digital Marketing", basePath: "/digital-marketing" },
  { uid: "api::development-and-design-detail.development-and-design-detail", type: "development-services", category: "Development Services", basePath: "/development-services" },
  { uid: "api::cms-detail.cms-detail", type: "development-services", category: "Development Services", basePath: "/development-services/cms-development" },
  { uid: "api::sitecore-detail.sitecore-detail", type: "development-services", category: "Development Services", basePath: "/development-services/cms-development/sitecore-cms-development" },
  { uid: "api::services-detail.services-detail", type: "development-services", category: "Services", basePath: "/services" },
  { uid: "api::qa-testing-detail.qa-testing-detail", type: "qa-testing", category: "QA Testing & Support", basePath: "/qa-testing-support" },
  { uid: "api::hire-expert-detail.hire-expert-detail", type: "hire-experts", category: "Hire Experts", basePath: "/hire-experts" },
  { uid: "api::industry-detail-page.industry-detail-page", type: "industries", category: "Industries", basePath: "/industries" },
  { uid: "api::addact-blog.addact-blog", type: "blogs", category: "Blogs", basePath: "/blogs" },
  { uid: "api::addact-case-study.addact-case-study", type: "case-studies", category: "Case Studies", basePath: "/portfolio" },
  { uid: "api::addact-events.addact-events", type: "events", category: "Events", basePath: "/events" },
  { uid: "api::addact-webinar.addact-webinar", type: "webinars", category: "Webinars", basePath: "/webinar" },
  { uid: "api::addact-press-release.addact-press-release", type: "press-releases", category: "Press Releases", basePath: "/press-releases" },
  { uid: "api::career-detail.career-detail", type: "careers", category: "Careers", basePath: "/careers" },
];

function extractTitle(doc: any): string {
  const banner = Array.isArray(doc.BlogBanner)
    ? doc.BlogBanner[0]
    : Array.isArray(doc.Banner?.Banner)
      ? doc.Banner.Banner[0]
      : Array.isArray(doc.HeroBanner)
        ? doc.HeroBanner[0]
        : Array.isArray(doc.EventBanner)
          ? doc.EventBanner[0]
          : null;

  return (
    banner?.BannerTitle ||
    doc.Title ||
    doc.title ||
    doc.PageTitle ||
    doc.JobTitle ||
    doc.ReferenceTitle ||
    doc.Name ||
    doc.SEO?.metaTitle ||
    doc.Slug ||
    doc.slug ||
    "Untitled"
  );
}

function extractSummary(doc: any): string {
  const banner = Array.isArray(doc.BlogBanner)
    ? doc.BlogBanner[0]
    : Array.isArray(doc.Banner?.Banner)
      ? doc.Banner.Banner[0]
      : Array.isArray(doc.HeroBanner)
        ? doc.HeroBanner[0]
        : Array.isArray(doc.EventBanner)
          ? doc.EventBanner[0]
          : null;

  const raw =
    banner?.BannerDescription ||
    doc.EventSummary ||
    doc.PressReleaseSummary ||
    doc.SEO?.metaDescription ||
    "";
  return typeof raw === "string" ? raw.replace(/<[^>]*>/g, "").trim() : "";
}

function buildUrl(basePath: string, slug: string): string {
  if (!slug) return basePath;
  const normalized = slug.startsWith("/") ? slug : `/${slug}`;
  if (normalized.startsWith(basePath)) return normalized;
  return `${basePath}${normalized}`;
}

export default {
  async rebuild(ctx: any) {
    const esUrl = process.env.ELASTICSEARCH_URL || "http://localhost:9200";
    const esIndex = process.env.ELASTICSEARCH_SITE_INDEX || "site_search";

    try {
      await fetch(`${esUrl}/${esIndex}`, { method: "DELETE" });

      const allDocs: any[] = [];
      for (const src of SOURCES) {
        try {
          const items = await (strapi.documents(src.uid as any) as any).findMany({
            status: "published",
            populate: "*",
            limit: 500,
          });
          if (Array.isArray(items)) {
            for (const item of items) {
              const slug = item.Slug || item.slug || "";
              allDocs.push({
                id: `${src.type}_${item.documentId || item.id}`,
                type: src.type,
                category: src.category,
                title: extractTitle(item),
                summary: extractSummary(item),
                author:
                  typeof (item.Author || item.author) === "string"
                    ? (item.Author || item.author).trim()
                    : Array.isArray(item.Author || item.author)
                      ? (item.Author || item.author)
                          .map(
                            (x: any) =>
                              x?.ReferenceTitle ||
                              x?.Author?.Name ||
                              x?.Author?.name ||
                              x?.Name ||
                              x?.AuthorName ||
                              x?.name ||
                              x?.FullName ||
                              x?.Title ||
                              ""
                          )
                          .filter(Boolean)
                          .join(", ")
                      : (
                          (item.Author || item.author)?.ReferenceTitle ||
                          (item.Author || item.author)?.Author?.Name ||
                          (item.Author || item.author)?.Author?.name ||
                          (item.Author || item.author)?.Name ||
                          (item.Author || item.author)?.AuthorName ||
                          (item.Author || item.author)?.name ||
                          (item.Author || item.author)?.FullName ||
                          (item.Author || item.author)?.Title ||
                          ""
                        ).trim(),
                slug,
                url: buildUrl(src.basePath, slug),
                publishedAt: item.PublishDate || item.publishedAt || null,
              });
            }
          }
        } catch (err) {
          strapi.log.warn(`[site_search] Skipped ${src.uid}:`, err instanceof Error ? err.message : String(err));
        }
      }

      if (allDocs.length === 0) {
        return ctx.send({ ok: true, indexed: 0, index: esIndex });
      }

      const bulkBody =
        allDocs
          .flatMap((doc) => [
            JSON.stringify({ index: { _index: esIndex, _id: doc.id } }),
            JSON.stringify(doc),
          ])
          .join("\n") + "\n";

      const esRes = await fetch(`${esUrl}/_bulk?refresh=true`, {
        method: "POST",
        headers: { "Content-Type": "application/x-ndjson" },
        body: bulkBody,
      });

      const esResult = (await esRes.json()) as { errors?: unknown };
      if (!esRes.ok || esResult.errors) {
        return ctx.internalServerError("site_search bulk indexing failed", { details: esResult });
      }

      return ctx.send({ ok: true, indexed: allDocs.length, index: esIndex });
    } catch (err) {
      return ctx.internalServerError("site_search rebuild failed", {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  },

  async getData(ctx: any) {
    const esUrl = process.env.ELASTICSEARCH_URL || "http://localhost:9200";
    const esIndex = process.env.ELASTICSEARCH_SITE_INDEX || "site_search";
    const q = typeof ctx.query?.q === "string" ? ctx.query.q.trim() : "";
    const page = Math.max(1, Number(ctx.query?.page || 1));
    const pageSize = Math.min(100, Math.max(1, Number(ctx.query?.pageSize || 20)));
    const from = (page - 1) * pageSize;

    try {
      const body = q
        ? {
            from,
            size: pageSize,
            query: {
              multi_match: {
                query: q,
                fields: ["title^3", "summary^2", "category", "slug", "author^2"],
              },
            },
          }
        : {
            from,
            size: pageSize,
            query: { match_all: {} },
          };

      const res = await fetch(`${esUrl}/${esIndex}/_search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) return ctx.send({ total: 0, items: [] });
      const data = (await res.json()) as {
        hits?: { total?: { value?: number } | number; hits?: Array<{ _id: string; _source: any }> };
      };
      const total = typeof data.hits?.total === "number" ? data.hits.total : data.hits?.total?.value || 0;
      const items = (data.hits?.hits || []).map((h) => ({ id: h._id, ...h._source }));
      return ctx.send({ total, page, pageSize, items, index: esIndex });
    } catch {
      return ctx.send({ total: 0, items: [] });
    }
  },

  async getRanking(ctx: any) {
    const esUrl = process.env.ELASTICSEARCH_URL || "http://localhost:9200";
    const defaults: Record<string, number> = {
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
    try {
      const res = await fetch(`${esUrl}/site_search_config/_doc/ranking`);
      if (!res.ok) return ctx.send(defaults);
      const data = (await res.json()) as { _source?: Record<string, number> };
      return ctx.send({ ...defaults, ...(data._source || {}) });
    } catch {
      return ctx.send(defaults);
    }
  },

  async saveRanking(ctx: any) {
    const esUrl = process.env.ELASTICSEARCH_URL || "http://localhost:9200";
    const body = ctx.request?.body || {};
    const keys = [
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
    ];
    const ranking: Record<string, number> = {};
    for (const k of keys) {
      ranking[k] = Math.max(1, Number(body[k] ?? 1));
    }
    try {
      const res = await fetch(`${esUrl}/site_search_config/_doc/ranking?refresh=true`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ranking),
      });
      if (!res.ok) return ctx.internalServerError("Failed to save site_search ranking");
      return ctx.send({ ok: true, ranking });
    } catch (err) {
      return ctx.internalServerError("Failed to save site_search ranking", {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  },
};
