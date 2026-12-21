"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getNextBlogs } from "@/graphql/queries/getAllBlog";
import BlogHeroBanner from "@/components/organisms/BlogHeroBanner";
import Loader from "@/components/atom/loader";

// ...existing types...
type BannerType = {
  BannerTitle?: string;
  BannerDescription?: string;
  BannerImage?: {
    url: string;
    width?: number;
    height?: number;
    name?: string;
    alternativeText?: string;
  };
  PublishDate?: string;
  author?: {
    Author?: { AuthorName?: string };
  };
  blogcategory?: {
    Category?: { CategoryTitle?: string };
  };
};

type BlogType = {
  Slug: string;
  documentId?: string;
  BlogBanner?: BannerType[];
  blog_category?: {
    Category?: { CategoryTitle?: string };
  };
  PublishDate?: string;
  publishDate?: string;
  updatedAt?: string;
  createdAt?: string;
  [k: string]: unknown;
};

type Props = { data?: unknown };

export default function BlogListContent({ data }: Props) {
  const searchParams = useSearchParams();
  const [addactBlogs, setAddactBlogs] = useState<BlogType[]>([]);
  const [filteredBlogs, setFilteredBlogs] = useState<BlogType[]>([]);
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Blogs");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [categories, setCategories] = useState<string[]>([]);
  const initialBanner =
    (data as { blogBanner?: { Banner?: BannerType[] }; BannerImage?: { url?: string } })?.blogBanner
      ?.Banner?.[0] ||
    (data as { BannerImage?: { url?: string } });
  const [bgImageUrl, setBgImageUrl] = useState<string | null>(
    initialBanner?.BannerImage?.url || null
  );
  const [title, setTitle] = useState("The think tank");
  const [description, setDescription] = useState("");
  const route = usePathname();

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // ...existing getBlogDate helper...
  const getBlogDate = (blog: BlogType): number => {
    const banner: BannerType | undefined = blog.BlogBanner?.[0];

    const candidates: (string | undefined)[] = [
      banner?.PublishDate,
      blog.PublishDate,
      blog.publishDate,
      blog.updatedAt,
      blog.createdAt,
    ];

    for (const c of candidates) {
      if (typeof c === "string" && c.trim()) {
        const parsed = Date.parse(c);
        if (!isNaN(parsed)) return parsed;
      }
    }
    return 0;
  };

  // Read category and search query from URL params
  useEffect(() => {
    const categoryFromUrl = searchParams.get("category");
    if (categoryFromUrl) {
      setSelectedCategory(categoryFromUrl);
    } else {
      setSelectedCategory("All Blogs");
    }

    const queryFromUrl = searchParams.get("query");
    if (queryFromUrl) {
      setSearchText(queryFromUrl);
    } else {
      setSearchText("");
    }
  }, [searchParams]);

  // Initial load
  useEffect(() => {
    const fetchInitialBlogs = async () => {
      try {
        const res = await fetch("/api/blogs?pageSize=500", { cache: "no-store" });
        if (!res.ok) throw new Error(`Failed to fetch blogs: ${res.status}`);
        const esData = await res.json();

        interface ESBlogItem {
          id: string;
          slug?: string;
          title?: string;
          summary?: string;
          imageUrl?: string;
          category?: string;
          authorName?: string;
          PublishDate?: string;
          publishedAt?: string;
        }

        const mappedBlogs = ((esData.blogs || []) as ESBlogItem[]).map((b) => ({
          documentId: b.id,
          Slug: b.slug || "",
          PublishDate: b.PublishDate || b.publishedAt || "",
          BlogBanner: [
            {
              BannerTitle: b.title || "",
              BannerDescription: b.summary || "",
              PublishDate: b.PublishDate || b.publishedAt || "",
              BannerImage: b.imageUrl ? { url: b.imageUrl } : undefined,
              author: b.authorName ? { Author: { AuthorName: b.authorName } } : undefined,
            },
          ],
          blogcategory: b.category ? { CategoryName: b.category } : undefined,
          blog_category: b.category ? { Category: { CategoryTitle: b.category } } : undefined,
        }));

        const categoryList = Array.from(
          new Set(
            mappedBlogs
              .map((b) => b.blogcategory?.CategoryName)
              .filter((c): c is string => typeof c === "string" && c !== "" && c !== "All Blogs")
          )
        );

        setCategories(categoryList);
        const sorted = mappedBlogs.slice().sort((a, b) => getBlogDate(b) - getBlogDate(a));

        setAddactBlogs(sorted);
        setFilteredBlogs(sorted);
        setHasMore(false);
        setCurrentPage(1);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching initial blogs:", error);
        setAddactBlogs([]);
        setFilteredBlogs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchInitialBlogs();
  }, []);

  // Load more blogs on scroll
  const loadMoreBlogs = useCallback(async () => {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);
    try {
      const data = await getNextBlogs(currentPage);
      const newBlogs = data.blogs || [];

      setAddactBlogs((prev) => [...prev, ...newBlogs]);
      setHasMore(data.hasMore);
      setCurrentPage((prev) => prev + 1);
    } catch (error) {
      console.error("Error loading more blogs:", error);
    } finally {
      setLoadingMore(false);
    }
  }, [currentPage, hasMore, loadingMore]);

  // Filter blogs
  useEffect(() => {
    const query = searchText.toLowerCase();
    let filtered = addactBlogs.filter((blog) => {
      const banner = blog.BlogBanner?.[0];
      if (!banner) return false;

      const title = banner.BannerTitle?.toLowerCase() || "";
      const author = banner.author?.Author?.AuthorName?.toLowerCase() || "";
      const category =
        banner.blogcategory?.Category?.CategoryTitle?.toLowerCase() ||
        blog.blog_category?.Category?.CategoryTitle?.toLowerCase() ||
        "";

      return title.includes(query) || author.includes(query) || category.includes(query);
    });

    if (selectedCategory !== "All Blogs") {
      const selectedCats = selectedCategory
        .split(",")
        .map((c) => c.trim().toLowerCase())
        .filter(Boolean);
      filtered = filtered.filter((blog) => {
        const blogCategory =
          blog.BlogBanner?.[0]?.blogcategory?.Category?.CategoryTitle ||
          blog.blog_category?.Category?.CategoryTitle ||
          "";
        return selectedCats.includes(blogCategory.trim().toLowerCase());
      });
    }

    filtered = filtered.slice().sort((a, b) => getBlogDate(b) - getBlogDate(a));

    setFilteredBlogs(filtered);
  }, [searchText, selectedCategory, addactBlogs]);

  // Infinite scroll
  useEffect(() => {
    if (!loadMoreRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadingMore && hasMore) {
          loadMoreBlogs();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [loadingMore, hasMore, loadMoreBlogs]);

  const categoryCounts = addactBlogs.reduce<Record<string, number>>(
    (acc, blog) => {
      acc["All Blogs"] = (acc["All Blogs"] || 0) + 1;
      const cat = (
        blog.BlogBanner?.[0]?.blogcategory?.Category?.CategoryTitle ||
        blog.blog_category?.Category?.CategoryTitle ||
        ""
      ).trim();
      if (cat) acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    },
    { "All Blogs": 0 },
  );

  const queryString = searchParams.toString();
  const fullRelativeUrl = queryString ? `${route}?${queryString}` : route;
  if (loading) {
    return (
      <div className="min-h-[900px] bg-[#0F0F0F]">
        <Loader />
      </div>
    );
  }

  return (
    <>
      <BlogHeroBanner
        searchText={searchText}
        setSearchText={setSearchText}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        categories={categories}
        categoryCounts={categoryCounts}
        bgImageUrl={bgImageUrl}
        title={title}
        description={description}
        setCategories={setCategories}
        setBgImageUrl={setBgImageUrl}
        setTitle={setTitle}
        setDescription={setDescription}
        suggestions={addactBlogs
          .map((b) => ({
            title: b.BlogBanner?.[0]?.BannerTitle?.trim() || "",
            slug: (b.Slug || "").replace(/^\/+/, ""),
            category:
              b.BlogBanner?.[0]?.blogcategory?.Category?.CategoryTitle?.trim() ||
              b.blog_category?.Category?.CategoryTitle?.trim() ||
              "",
            author: b.BlogBanner?.[0]?.author?.Author?.AuthorName?.trim() || "",
          }))
          .filter((s) => s.title)}
      />

      <div className="bg-[#0F0F0F] text-white">
        <div className="container-main">
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-y-[50px] gap-x-[15px] [@media(min-width:1400px)]:gap-x-[30px] py-[80px]">
            {filteredBlogs.length === 0 && !loadingMore && !hasMore && (
              <p className="text-white !text-[35px] font-semibold col-span-full text-center">
                {searchText.trim()
                  ? `No blogs found for "${searchText}"`
                  : selectedCategory !== "All Blogs"
                    ? `No blogs found in "${selectedCategory}"`
                    : "No blogs found"}
              </p>
            )}

            {filteredBlogs.map((blog, index) => {
              const banner = blog.BlogBanner?.[0];
              if (!banner) return null;

              const imageUrl = banner.BannerImage?.url
                ? banner.BannerImage.url.startsWith("http")
                  ? banner.BannerImage.url
                  : `${process.env.NEXT_PUBLIC_STRAPI_URL || ""}${banner.BannerImage.url}`
                : "";

              const title = banner.BannerTitle?.trim() || "Untitled";
              const rawSlug = blog.Slug || "";
              const slug = rawSlug.startsWith("/") ? rawSlug.slice(1) : rawSlug;
              const blogLink = `/blogs/${slug}`;
              const rawAuthor = banner.author?.Author?.AuthorName;
              const rawCategory =
                banner.blogcategory?.Category?.CategoryTitle ||
                blog.blog_category?.Category?.CategoryTitle;

              const author =
                typeof rawAuthor === "string" ? rawAuthor.trim() : "Addact Technologies";
              const category = typeof rawCategory === "string" ? rawCategory.trim() : "General";
              const timestamp = getBlogDate(blog);
              const formattedDate =
                timestamp > 0
                  ? new Date(timestamp).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "";
              const handleBlogClick = () => {
                localStorage.setItem("blogListReturnUrl", fullRelativeUrl);
              };
              return (
                <Link
                  key={`${blog.Slug || blog.documentId}-${index}`}
                  href={blogLink}
                  onClick={handleBlogClick}
                  className="group min-w-0"
                >
                  <div className="bg-[#141416] border border-white/10 rounded-2xl p-4 group-hover:border-[#3C4CFF]/60 group-hover:shadow-xl group-hover:shadow-[#3C4CFF]/10 transition-all duration-300 cursor-pointer flex flex-col h-full overflow-hidden">
                    {imageUrl && (
                      <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden mb-4 bg-[#141416]">
                        <Image
                          src={imageUrl}
                          alt={
                            banner.BannerImage?.alternativeText ||
                            banner.BannerImage?.name ||
                            "Blog Image"
                          }
                          fill
                          priority={index < 3}
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 374px"
                          className="object-cover transform transition-transform duration-300 ease-in-out group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-block px-3 py-1 rounded-full text-xs text-white bg-[#3C4CFF] font-medium">
                        {category}
                      </span>
                      {formattedDate && (
                        <span className="text-xs text-white/75 shrink-0">{formattedDate}</span>
                      )}
                    </div>

                    <h2 className="text-white !font-semibold !text-[22px] xl:!text-[25px] !leading-[1.35] mb-4 line-clamp-2">
                      {title}
                    </h2>

                    <div className="mt-auto pt-3 border-t border-white/10 text-xs xl:text-sm !font-medium text-white/70 min-h-[62px] flex items-start">
                      <span className="leading-relaxed">{author}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Load more trigger */}
          {hasMore && (
            <div ref={loadMoreRef} className="h-10 flex justify-center items-center py-8">
              {loadingMore && <Loader />}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
