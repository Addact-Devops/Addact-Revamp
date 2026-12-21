import { Suspense } from "react";
import type { Metadata } from "next";
import SearchPageClient from "./SearchPageClient";
import StructuredDataScript from "@/components/atom/StructuredDataScript";

async function getSearchPageContent() {
  const strapiUrl =
    process.env.NEXT_PUBLIC_STRAPI_URL ||
    process.env.STRAPI_URL ||
    "http://localhost:1337";
  try {
    const res = await fetch(
      `${strapiUrl}/api/search-page?populate[SEO][populate]=ogImage&populate[quickJumpDefault]=*&populate[quickJumpRules]=*`,
      {
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) return {};
    const json = await res.json();
    return json?.data || {};
  } catch {
    return {};
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSearchPageContent();
  const seo = content?.SEO;

  return {
    title: seo?.metaTitle || "Search | Addact Technologies",
    description:
      seo?.metaDescription ||
      "Search across services, hire experts, careers, blogs, case studies, events, and more.",
    robots: seo?.metaRobots?.replace(/_/g, ", ") || "index, follow",
    alternates: {
      canonical: seo?.canonicalURL || undefined,
    },
    openGraph: {
      title: seo?.ogTitle || seo?.metaTitle || "Search | Addact Technologies",
      description:
        seo?.ogDescription ||
        seo?.metaDescription ||
        "Search across services, hire experts, careers, blogs, case studies, events, and more.",
      images: seo?.ogImage?.url ? [{ url: seo.ogImage.url }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: seo?.twitterCardTitle || seo?.metaTitle || "Search | Addact Technologies",
      description: seo?.metaDescription || "",
      images: seo?.ogImage?.url ? [seo.ogImage.url] : [],
    },
  };
}

export default async function SearchPage() {
  const content = await getSearchPageContent();
  const structuredData = content?.SEO?.structuredData || null;

  return (
    <>
      <StructuredDataScript data={structuredData} />
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#070709] text-white pt-[140px] pb-20 flex items-center justify-center">
            <p className="text-gray-400">Loading search...</p>
          </div>
        }
      >
        <SearchPageClient
          pageTitle={content?.Title}
          pageSubtitle={content?.Subtitle}
          searchPlaceholder={content?.SearchPlaceholder}
          searchButtonText={content?.SearchButtonText}
          bestMatchLabel={content?.BestMatchLabel}
          quickJumpLabel={content?.QuickJumpLabel}
          relatedSearchesLabel={content?.RelatedSearchesLabel}
          noResultsText={content?.NoResultsText}
          matchingServicesLabel={content?.MatchingServicesLabel}
          resourcesLabel={content?.ResourcesLabel}
          hireExpertsLabel={content?.HireExpertsLabel}
          industriesLabel={content?.IndustriesLabel}
          careersLabel={content?.CareersLabel}
          headerRelatedKeywords={content?.HeaderRelatedKeywords}
          quickJumpDefault={content?.quickJumpDefault}
          quickJumpRules={content?.quickJumpRules}
        />
      </Suspense>
    </>
  );
}
