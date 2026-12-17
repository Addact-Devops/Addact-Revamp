const SOURCES: {
  uid: string;
  type: string;
  category: string;
  basePath: string;
}[] = [
  { uid: "api::ai-services-detail.ai-services-detail", type: "ai-services", category: "AI Services", basePath: "/ai-services" },
  { uid: "api::digital-marketing-detail.digital-marketing-detail", type: "digital-marketing", category: "Digital Marketing", basePath: "/digital-marketing" },
  { uid: "api::development-and-design-detail.development-and-design-detail", type: "development-services", category: "Development Services", basePath: "/development-services" },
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
    doc.SEO?.metaTitle ||
    doc.Title ||
    doc.title ||
    doc.JobTitle ||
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
  const clean = slug.startsWith("/") ? slug.slice(1) : slug;
  return `${basePath}/${clean}`;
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
    try {
      const res = await fetch(`${esUrl}/${esIndex}/_search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ size: 20, query: { match_all: {} } }),
      });
      if (!res.ok) return ctx.send({ total: 0, items: [] });
      const data = (await res.json()) as {
        hits?: { total?: { value?: number } | number; hits?: Array<{ _id: string; _source: any }> };
      };
      const total = typeof data.hits?.total === "number" ? data.hits.total : data.hits?.total?.value || 0;
      const items = (data.hits?.hits || []).map((h) => ({ id: h._id, ...h._source }));
      return ctx.send({ total, items, index: esIndex });
    } catch {
      return ctx.send({ total: 0, items: [] });
    }
  },
};
