"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search as SearchIcon, X } from "lucide-react";

type SearchType =
  | "all"
  | "services"
  | "ai-services"
  | "digital-marketing"
  | "development-services"
  | "qa-testing"
  | "hire-experts"
  | "industries"
  | "resources"
  | "blogs"
  | "case-studies"
  | "events"
  | "webinars"
  | "press-releases"
  | "company"
  | "careers";

type LeafSearchType = Exclude<SearchType, "all" | "services" | "resources" | "company">;

interface SearchResultItem {
  id: string;
  type: LeafSearchType;
  title: string;
  summary: string;
  url: string;
  category?: string;
  publishedAt?: string | null;
}

const SERVICE_TYPES: LeafSearchType[] = [
  "ai-services",
  "digital-marketing",
  "development-services",
  "qa-testing",
];

const RESOURCE_TYPES: LeafSearchType[] = [
  "blogs",
  "case-studies",
  "events",
  "webinars",
  "press-releases",
];

const TOP_TABS: { key: SearchType; label: string; types?: LeafSearchType[] }[] = [
  { key: "all", label: "All" },
  { key: "services", label: "Services", types: SERVICE_TYPES },
  { key: "resources", label: "Resources", types: RESOURCE_TYPES },
  { key: "hire-experts", label: "Hire Experts", types: ["hire-experts"] },
  { key: "industries", label: "Industries", types: ["industries"] },
  { key: "careers", label: "Careers", types: ["careers"] },
];

const REFINE_RESOURCES: { key: LeafSearchType; label: string }[] = [
  { key: "blogs", label: "Blogs" },
  { key: "case-studies", label: "Case Studies" },
  { key: "webinars", label: "Webinars" },
  { key: "press-releases", label: "Press Releases" },
  { key: "events", label: "Events" },
];

const REFINE_SERVICES: { key: LeafSearchType; label: string }[] = [
  { key: "ai-services", label: "AI Services" },
  { key: "digital-marketing", label: "Digital Marketing & Design" },
  { key: "development-services", label: "Development Services" },
  { key: "qa-testing", label: "QA Testing & Support" },
];

const RELATED_SEARCHES = [
  "Sitecore XM Cloud",
  "Umbraco Migration",
  "Headless CMS",
  "AI Search Setup",
];

const BADGE_STYLES: Record<string, { bg: string; text: string }> = {
  "case-studies": { bg: "bg-[#2E200B]", text: "text-[#FCD34D]" },
  blogs: { bg: "bg-[#0F2E2E]", text: "text-[#5EEAD4]" },
  webinars: { bg: "bg-[#231838]", text: "text-[#C4B5FD]" },
  "press-releases": { bg: "bg-[#1E293B]", text: "text-[#93C5FD]" },
  events: { bg: "bg-[#2E200B]", text: "text-[#FCD34D]" },
  "hire-experts": { bg: "bg-[#1E3A8A]/60", text: "text-[#93C5FD]" },
  industries: { bg: "bg-[#1E293B]", text: "text-[#A5B4FC]" },
  careers: { bg: "bg-[#0F2E2E]", text: "text-[#5EEAD4]" },
};

const PAGE_SIZE = 10;

interface SearchPageClientProps {
  pageTitle?: string;
  pageSubtitle?: string;
  searchPlaceholder?: string;
}

export default function SearchPageClient({
  pageTitle = "Search Results",
  pageSubtitle,
  searchPlaceholder = "Search services, blogs, careers, case studies...",
}: SearchPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialTypes = (searchParams.get("types") || "")
    .split(",")
    .filter(Boolean) as LeafSearchType[];
  const initialPage = Math.max(1, Number(searchParams.get("page") || "1"));

  const [query, setQuery] = useState(initialQuery);
  const [selectedTypes, setSelectedTypes] = useState<LeafSearchType[]>(initialTypes);
  const [activeTopTab, setActiveTopTab] = useState<SearchType>(() => {
    if (initialTypes.length === 0) return "all";
    if (initialTypes.every((t) => SERVICE_TYPES.includes(t))) return "services";
    if (initialTypes.every((t) => RESOURCE_TYPES.includes(t))) return "resources";
    return initialTypes[0];
  });
  const [page, setPage] = useState(initialPage);
  const [esItems, setEsItems] = useState<SearchResultItem[]>([]);
  const [esTotal, setEsTotal] = useState<number>(0);
  const [esCounts, setEsCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (selectedTypes.length > 0) params.set("types", selectedTypes.join(","));
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    router.replace(qs ? `/search?${qs}` : "/search", { scroll: false });
  }, [query, selectedTypes, page, router]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: String(PAGE_SIZE),
        });
        if (query.trim()) params.set("q", query.trim());
        if (selectedTypes.length > 0) params.set("types", selectedTypes.join(","));

        const res = await fetch(`/api/search?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setEsItems(data.items || []);
          setEsTotal(data.total || 0);
          setEsCounts(data.counts || {});
        } else {
          setEsItems([]);
          setEsTotal(0);
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, selectedTypes, page]);

  const tabCounts = useMemo(() => {
    const totalAll = Object.values(esCounts).reduce((a, b) => a + b, 0);
    const servicesSum = SERVICE_TYPES.reduce((s, k) => s + (esCounts[k] || 0), 0);
    const resourcesSum = RESOURCE_TYPES.reduce((s, k) => s + (esCounts[k] || 0), 0);
    return {
      all: totalAll,
      services: servicesSum,
      resources: resourcesSum,
      "hire-experts": esCounts["hire-experts"] || 0,
      industries: esCounts["industries"] || 0,
      careers: esCounts["careers"] || 0,
    } as Record<string, number>;
  }, [esCounts]);

  const handleTopTabClick = (tab: (typeof TOP_TABS)[number]) => {
    setActiveTopTab(tab.key);
    setPage(1);
    if (tab.key === "all") {
      setSelectedTypes([]);
    } else if (tab.types) {
      setSelectedTypes(tab.types);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(esTotal / PAGE_SIZE));
  const bestMatch = esItems[0];
  const restItems = activeTopTab === "all" && page === 1 && bestMatch ? esItems.slice(1) : esItems;

  return (
    <main className="min-h-screen bg-[#090B10] text-[#F8FAFC] pt-[124px] pb-24">
      <div className="w-full px-4 md:px-10 lg:px-16 max-w-[1600px] mx-auto">
        {/* Sticky Search Bar + Filter Pills + Refine Bar */}
        <div className="md:sticky md:top-0 z-30 bg-[#090B10] pt-2 md:pt-4 pb-2 mb-6">
          <div className="mb-5">
            <h1 className="!text-[28px] md:!text-[32px] !leading-[1.2] font-bold text-[#F8FAFC] mb-1.5">
              {pageTitle}
            </h1>
            <p className="text-[15px] text-[#94A3B8] mb-4">
              {pageSubtitle || (
                <>
                  Showing <span className="text-white font-semibold">{esTotal}</span> results
                  {query.trim() ? ` matching "${query.trim()}"` : ""}
                </>
              )}
            </p>

            <form
              onSubmit={handleSubmit}
              className="relative flex items-center bg-[#12161F] border border-[#242B3B] focus-within:border-[#3C4CFF] rounded-xl px-4 transition-colors"
            >
              <SearchIcon className="w-5 h-5 text-[#7A869A] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={searchPlaceholder}
                className="w-full bg-transparent py-3.5 px-3 text-[#F8FAFC] placeholder-[#64748B] text-[16px] outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="p-1.5 rounded-lg bg-[#1F2636] text-[#94A3B8] hover:text-white mr-2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="bg-[#3C4CFF] hover:bg-[#3440CB] text-white font-bold text-[13px] md:text-[14px] px-4 md:px-6 py-2 md:py-2.5 rounded-lg transition-colors cursor-pointer shrink-0"
              >
                {loading ? "Searching..." : "Search"}
              </button>
            </form>
          </div>

          {/* Top Filter Pills */}
          <div className="flex items-center gap-2 md:gap-2.5 overflow-x-auto md:flex-wrap pb-4 border-b border-[#1E2534] mb-4">
            {TOP_TABS.map((tab) => {
              const isActive = activeTopTab === tab.key;
              const count = tabCounts[tab.key] ?? 0;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleTopTabClick(tab)}
                  className={`px-3.5 md:px-4 py-2 rounded-lg text-[12px] md:text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#3C4CFF] text-white font-bold"
                      : "bg-[#12161F] border border-[#242B3B] text-[#94A3B8] hover:text-white hover:border-[#3C4CFF]/60"
                  }`}
                >
                  {tab.label} · {count}
                </button>
              );
            })}
          </div>

          {/* Sub-filter bar for Services or Resources */}
          {(activeTopTab === "resources" || activeTopTab === "services") && (
            <div className="bg-[#0E121A] border border-[#1C2332] rounded-xl px-4 py-3 flex flex-wrap items-center gap-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mr-1">
                Refine {activeTopTab}:
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedTypes(activeTopTab === "services" ? SERVICE_TYPES : RESOURCE_TYPES);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] cursor-pointer transition-colors ${
                  selectedTypes.length ===
                  (activeTopTab === "services" ? SERVICE_TYPES.length : RESOURCE_TYPES.length)
                    ? "bg-[#1D4ED8] text-white font-bold"
                    : "bg-[#151B28] border border-[#283349] text-[#CBD5E1] hover:border-[#3C4CFF]"
                }`}
              >
                All {activeTopTab === "services" ? "Services" : "Resources"}
              </button>
              {(activeTopTab === "services" ? REFINE_SERVICES : REFINE_RESOURCES).map((sub) => {
                const isSelected = selectedTypes.length === 1 && selectedTypes[0] === sub.key;
                return (
                  <button
                    key={sub.key}
                    type="button"
                    onClick={() => {
                      setSelectedTypes([sub.key]);
                      setPage(1);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-[13px] cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-[#1D4ED8] text-white font-bold"
                        : "bg-[#151B28] border border-[#283349] text-[#CBD5E1] hover:border-[#3C4CFF]"
                    }`}
                  >
                    {sub.label} ({esCounts[sub.key] || 0})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Main 2-Column Content + Quick Jump Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Results Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Best Match Card */}
            {bestMatch && activeTopTab === "all" && page === 1 && (
              <div>
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#94A3B8] mb-3">
                  Best Match
                </p>
                <Link
                  href={bestMatch.url}
                  className="block bg-[#121826] border-[1.5px] border-[#3C4CFF] rounded-2xl p-6 md:p-7 hover:bg-[#151D2E] transition-colors cursor-pointer"
                >
                  <span className="inline-block bg-[#1E3A8A] text-[#93C5FD] text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-md mb-4">
                    Top {bestMatch.category || bestMatch.type} Match
                  </span>
                  <h2 className="!text-[22px] md:!text-[26px] !leading-[1.3] font-bold text-white mb-2.5">
                    {bestMatch.title}
                  </h2>
                  <p className="text-[15px] text-[#CBD5E1] leading-relaxed mb-4 line-clamp-2">
                    {bestMatch.summary}
                  </p>
                  <span className="text-[14px] font-bold text-[#60A5FA]">
                    Explore {bestMatch.category || bestMatch.type} →
                  </span>
                </Link>
              </div>
            )}

            {/* Results Grid */}
            {restItems.length === 0 && !bestMatch ? (
              <div className="text-center py-16 text-[#94A3B8] bg-[#11151E] border border-[#1E2534] rounded-2xl">
                No results found{query.trim() ? ` for "${query.trim()}"` : ""}.
              </div>
            ) : (
              <div>
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#94A3B8] mb-3">
                  {activeTopTab === "all" ? `More Results (${esTotal})` : `Results (${esTotal})`}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {restItems.map((item) => {
                    const badge = BADGE_STYLES[item.type] || {
                      bg: "bg-[#1E2534]",
                      text: "text-[#A5B4FC]",
                    };
                    return (
                      <Link
                        key={item.id}
                        href={item.url}
                        className="flex flex-col justify-between bg-[#11151E] border border-[#1E2534] hover:border-[#3C4CFF] rounded-2xl p-5 transition-colors cursor-pointer"
                      >
                        <div>
                          <span
                            className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded ${badge.bg} ${badge.text} mb-3`}
                          >
                            {item.category || item.type}
                          </span>
                          <h3 className="!text-[17px] !leading-[1.35] font-bold text-[#F8FAFC] mb-2">
                            {item.title}
                          </h3>
                          <p className="text-[14px] text-[#94A3B8] line-clamp-2 leading-relaxed">
                            {item.summary}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Numbered Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3.5 py-2 rounded-lg border border-[#242B3B] bg-[#12161F] text-sm text-[#CBD5E1] disabled:opacity-40 hover:border-[#3C4CFF] cursor-pointer"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || (p >= page - 2 && p <= page + 2))
                  .reduce<(number | "ellipsis")[]>((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) acc.push("ellipsis");
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item, idx) =>
                    item === "ellipsis" ? (
                      <span key={`e-${idx}`} className="px-2 text-[#64748B] text-sm">
                        ...
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setPage(item)}
                        className={`min-w-[38px] h-[38px] px-2.5 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                          page === item
                            ? "bg-[#3C4CFF] border-[#3C4CFF] text-white font-bold"
                            : "bg-[#12161F] border-[#242B3B] text-[#94A3B8] hover:border-[#3C4CFF] hover:text-white"
                        }`}
                      >
                        {item}
                      </button>
                    ),
                  )}
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3.5 py-2 rounded-lg border border-[#242B3B] bg-[#12161F] text-sm text-[#CBD5E1] disabled:opacity-40 hover:border-[#3C4CFF] cursor-pointer"
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* Right Quick Jump Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-6">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#94A3B8] mb-3">
                Quick Jump
              </p>
              <div className="bg-[#0F131B] border border-[#1E2534] rounded-2xl p-6 space-y-4">
                <h3 className="!text-[16px] font-bold text-[#F1F5F9]">Need a Digital Partner?</h3>
                <p className="text-[14px] text-[#94A3B8] leading-relaxed">
                  Talk directly with our certified architects for audits, migrations, or dedicated
                  hiring.
                </p>
                <div className="flex flex-col gap-2.5 pt-1">
                  <Link
                    href="/contact-us"
                    className="w-full text-center bg-[#3C4CFF] hover:bg-[#3440CB] text-white font-bold text-[14px] py-3 rounded-xl transition-colors"
                  >
                    Book a Free Consultation
                  </Link>
                  <Link
                    href="/hire-experts"
                    className="w-full text-center bg-[#171E2C] border border-[#283349] hover:border-[#3C4CFF] text-[#CBD5E1] font-medium text-[14px] py-3 rounded-xl transition-colors"
                  >
                    Hire Dedicated Developers
                  </Link>
                </div>
              </div>
            </div>

            <div className="bg-[#0F131B] border border-[#1E2534] rounded-2xl p-6">
              <h3 className="!text-[15px] font-bold text-[#F1F5F9] mb-3.5">Related Searches</h3>
              <div className="flex flex-wrap gap-2">
                {RELATED_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      setPage(1);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#171E2C] hover:bg-[#1E2738] text-[#CBD5E1] text-[13px] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
