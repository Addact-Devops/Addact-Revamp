const ES_URL = process.env.ELASTICSEARCH_URL || "http://localhost:9200";
const ES_INDEX = process.env.ELASTICSEARCH_BLOG_INDEX || "blogs";

async function indexBlog(result: any) {
  if (!result) return;
  const id = result.documentId || String(result.id);
  const banner = Array.isArray(result.BlogBanner) ? result.BlogBanner[0] : {};

  try {
    await fetch(`${ES_URL}/${ES_INDEX}/_doc/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: result.Slug || "",
        title: banner?.BannerTitle || "",
        summary: banner?.BannerDescription || "",
        imageUrl: banner?.BannerImage?.url || "",
        category:
          result.blog_category?.Category?.CategoryTitle ||
          result.blog_category?.ReferenceTitle ||
          "",
        authorName:
          result.author?.Author?.AuthorName ||
          banner?.author?.Author?.AuthorName ||
          "",
        PublishDate: banner?.PublishDate || result.PublishDate || null,
        publishedAt: result.publishedAt || null,
      }),
    });
  } catch (err) {
    strapi.log.error("[Elasticsearch] Failed to index blog:", err);
  }
}

async function deleteBlog(result: any) {
  if (!result) return;
  const id = result.documentId || String(result.id);

  try {
    await fetch(`${ES_URL}/${ES_INDEX}/_doc/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  } catch (err) {
    strapi.log.error("[Elasticsearch] Failed to delete blog:", err);
  }
}

export default {
  async afterCreate(event: { result: any }) {
    await indexBlog(event.result);
  },
  async afterUpdate(event: { result: any }) {
    await indexBlog(event.result);
  },
  async afterDelete(event: { result: any }) {
    await deleteBlog(event.result);
  },
};
