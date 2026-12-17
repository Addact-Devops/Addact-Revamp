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
          BlogBanner: { populate: ["BannerImage"] },
          blog_category: true,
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
                category: blog.blog_category?.CategoryName || "",
                publishedAt: blog.PublishDate || blog.publishedAt || null,
              }),
            ];
          })
          .join("\n") + "\n";

      const esRes = await fetch(`${esUrl}/_bulk`, {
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
};
