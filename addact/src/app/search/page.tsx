import { Suspense } from "react";
import type { Metadata } from "next";
import SearchPageClient from "./SearchPageClient";

export const metadata: Metadata = {
  title: "Search | Addact Technologies",
  description: "Search across services, hire experts, careers, blogs, case studies, events, and more.",
};

async function getSearchPageContent() {
  const strapiUrl =
    process.env.NEXT_PUBLIC_STRAPI_URL ||
    process.env.STRAPI_URL ||
    "http://localhost:1337";
  try {
    const res = await fetch(`${strapiUrl}/api/search-page`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return {};
    const json = await res.json();
    return json?.data || {};
  } catch {
    return {};
  }
}

export default async function SearchPage() {
  const content = await getSearchPageContent();

  return (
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
      />
    </Suspense>
  );
}
