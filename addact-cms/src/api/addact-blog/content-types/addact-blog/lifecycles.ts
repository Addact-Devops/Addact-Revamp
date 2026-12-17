import { Client } from "@elastic/elasticsearch";

const ES_URL = process.env.ELASTICSEARCH_URL || "http://localhost:9200";
const ES_INDEX = process.env.ELASTICSEARCH_BLOG_INDEX || "blogs";

const esClient = new Client({ node: ES_URL });

async function indexBlog(result: any) {
  if (!result) return;
  const id = result.documentId || String(result.id);
  const banner = Array.isArray(result.BlogBanner) ? result.BlogBanner[0] : {};

  try {
    await esClient.index({
      index: ES_INDEX,
      id,
      document: {
        slug: result.Slug || "",
        title: banner?.BannerTitle || "",
        summary: banner?.BannerDescription || "",
        imageUrl: banner?.BannerImage?.url || "",
        category: result.blogcategory?.CategoryName || "",
        publishedAt: result.PublishDate || result.publishedAt || null,
      },
    });
  } catch (err) {
    strapi.log.error("[Elasticsearch] Failed to index blog:", err);
  }
}

async function deleteBlog(result: any) {
  if (!result) return;
  const id = result.documentId || String(result.id);

  try {
    await esClient.delete({
      index: ES_INDEX,
      id,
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
