export default {
  async rebuild(ctx: any) {
    const esUrl = process.env.ELASTICSEARCH_URL || "http://localhost:9200";
    const esIndex = process.env.ELASTICSEARCH_BLOG_INDEX || "blogs";

    try {
      // 1. Delete existing index (ignore 404 if it doesn't exist)
      await fetch(`${esUrl}/${esIndex}`, { method: "DELETE" });

      // 2. Fetch all published blogs
      const blogs = await (strapi.documents("api::addact-blog.addact-blog" as any) as any).findMany({
        status: "published",
        populate: {
          BlogBanner: { populate: "*" },
          blog_category: { populate: "*" },
          author: { populate: "*" },
        },
        limit: 500,
      });

      if (!Array.isArray(blogs) || blogs.length === 0) {
        return ctx.send({ ok: true, indexed: 0, message: "No published blogs found." });
      }

      // 3. Bulk index into Elasticsearch
      const bulkBody =
        blogs
          .flatMap((blog: any) => {
            const banner = Array.isArray(blog.BlogBanner) ? blog.BlogBanner[0] : {};
            return [
              JSON.stringify({ index: { _index: esIndex, _id: blog.documentId || String(blog.id) } }),
              JSON.stringify({
                slug: blog.Slug || "",
                title: banner?.BannerTitle || "",
                summary: banner?.BannerDescription || "",
                imageUrl: banner?.BannerImage?.url || "",
                category:
                  blog.blog_category?.Category?.CategoryTitle ||
                  blog.blog_category?.ReferenceTitle ||
                  "",
                authorName:
                  blog.author?.Author?.AuthorName ||
                  banner?.author?.Author?.AuthorName ||
                  "",
                PublishDate: banner?.PublishDate || blog.PublishDate || null,
                publishedAt: blog.publishedAt || null,
              }),
            ];
          })
          .join("\n") + "\n";

      const esRes = await fetch(`${esUrl}/_bulk?refresh=true`, {
        method: "POST",
        headers: { "Content-Type": "application/x-ndjson" },
        body: bulkBody,
      });

      const esResult = (await esRes.json()) as { errors?: unknown };
      if (!esRes.ok || esResult.errors) {
        return ctx.internalServerError("Elasticsearch bulk indexing failed", { details: esResult });
      }

      return ctx.send({ ok: true, indexed: blogs.length, index: esIndex });
    } catch (err) {
      return ctx.internalServerError("Rebuild index failed", {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  },

  async getIndexData(ctx: any) {
    const esUrl = process.env.ELASTICSEARCH_URL || "http://localhost:9200";
    const esIndex = process.env.ELASTICSEARCH_BLOG_INDEX || "blogs";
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
                fields: ["title^3", "slug^2", "category", "summary"],
              },
            },
            sort: [{ publishedAt: { order: "desc", unmapped_type: "date" } }],
          }
        : {
            from,
            size: pageSize,
            query: { match_all: {} },
            sort: [{ publishedAt: { order: "desc", unmapped_type: "date" } }],
          };

      const res = await fetch(`${esUrl}/${esIndex}/_search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const text = await res.text();
        return ctx.send({ total: 0, items: [], error: text });
      }

      const data = (await res.json()) as {
        hits?: { total?: { value?: number } | number; hits?: Array<{ _id: string; _source: any }> };
      };
      const total =
        typeof data.hits?.total === "number" ? data.hits.total : data.hits?.total?.value || 0;
      const items = (data.hits?.hits || []).map((h) => ({ id: h._id, ...h._source }));

      return ctx.send({ total, page, pageSize, items, index: esIndex });
    } catch (err) {
      return ctx.send({
        total: 0,
        items: [],
        error: err instanceof Error ? err.message : String(err),
      });
    }
  },

  async getRanking(ctx: any) {
    const esUrl = process.env.ELASTICSEARCH_URL || "http://localhost:9200";
    const defaults = { title: 3, summary: 2, category: 1, authorName: 1 };
    try {
      const res = await fetch(`${esUrl}/blogs_config/_doc/ranking`);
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
    const ranking = {
      title: Math.max(1, Number(body.title ?? 3)),
      summary: Math.max(1, Number(body.summary ?? 2)),
      category: Math.max(1, Number(body.category ?? 1)),
      authorName: Math.max(1, Number(body.authorName ?? 1)),
    };

    try {
      const res = await fetch(`${esUrl}/blogs_config/_doc/ranking?refresh=true`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ranking),
      });
      if (!res.ok) {
        return ctx.internalServerError("Failed to save ranking", { details: await res.text() });
      }
      return ctx.send({ ok: true, ranking });
    } catch (err) {
      return ctx.internalServerError("Failed to save ranking", {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  },
};
