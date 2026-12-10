import { getBlogBySlug } from "@/graphql/queries/getBlogBySlug";
import BlogPageClient from "./BlogPageClient";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import StructuredDataScript from "@/components/atom/StructuredDataScript";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  const seo = blog?.SEO;
  const fallbackCanonical = `https://www.addact.net/blogs/${slug}`;
  if (!seo) {
    return {
      title: "Blog",
      alternates: { canonical: fallbackCanonical },
    };
  }

  return {
    title: seo.metaTitle,
    description: seo.metaDescription,
    openGraph: {
      title: seo.ogTitle,
      description: seo.ogDescription,
      images: seo.ogImage?.url ? [{ url: seo.ogImage.url }] : [],
    },
    twitter: {
      title: seo.twitterCardTitle,
    },
    alternates: {
      canonical: seo.canonicalURL || fallbackCanonical,
    },
    robots: seo.metaRobots
      ? {
          index: seo.metaRobots.includes("index"),
          follow: seo.metaRobots.includes("follow"),
        }
      : {
          index: true,
          follow: true,
        },
  };
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  const structuredData = blog?.SEO?.structuredData;

  if (!blog) return notFound();

  return (
    <>
      <StructuredDataScript data={structuredData} />
      <Suspense fallback={<div>Loading blogs...</div>}>
        <BlogPageClient blog={blog} />
      </Suspense>
    </>
  );
}
