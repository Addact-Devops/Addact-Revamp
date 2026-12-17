import { Suspense } from "react";
import type { Metadata } from "next";
import SearchPageClient from "./SearchPageClient";

export const metadata: Metadata = {
  title: "Search | Addact Technologies",
  description: "Search across services, hire experts, careers, blogs, case studies, events, and more.",
};

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0F0F0F] text-white pt-[140px] pb-20 flex items-center justify-center">
          <p className="text-gray-400">Loading search...</p>
        </div>
      }
    >
      <SearchPageClient />
    </Suspense>
  );
}
