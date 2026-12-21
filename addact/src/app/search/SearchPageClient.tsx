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

function decodeHtmlEntities(text?: string): string {
  if (!text) return "";
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

interface QuickJumpRule {
  keyword?: string;
  title?: string;
  description?: string;
  primaryCtaText?: string;
  primaryCtaLink?: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
}

interface SearchPageClientProps {
  pageTitle?: string;
  pageSubtitle?: string;
  searchPlaceholder?: string;
  searchButtonText?: string;
  bestMatchLabel?: string;
  quickJumpLabel?: string;
  relatedSearchesLabel?: string;
  noResultsText?: string;
  matchingServicesLabel?: string;
  resourcesLabel?: string;
  hireExpertsLabel?: string;
  industriesLabel?: string;
  careersLabel?: string;
  headerRelatedKeywords?: string;
  quickJumpDefault?: QuickJumpRule;
  quickJumpRules?: QuickJumpRule[];
}

export default function SearchPageClient({
  pageTitle = "Search Results",
  pageSubtitle,
  searchPlaceholder = "Search services, blogs, careers, case studies...",
  bestMatchLabel = "Best Match",
  quickJumpLabel = "Quick Jump",
  relatedSearchesLabel = "Related Searches",
  noResultsText = "No results found",
  matchingServicesLabel = "Matching Services",
  resourcesLabel = "Resources",
  hireExpertsLabel = "Hire Experts",
  industriesLabel = "Industries",
  careersLabel = "Careers",
  headerRelatedKeywords = "Sitecore XM Cloud, Umbraco Migration, Headless CMS, AI Search Setup",
  quickJumpDefault,
  quickJumpRules = [],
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
    const trimmedQ = query.trim();
    if (!trimmedQ) {
      setEsItems([]);
      setEsTotal(0);
      setLoading(false);
      return;
    }
    if (trimmedQ.length < 3) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: String(activeTopTab === "all" ? 40 : PAGE_SIZE),
        });
        if (query.trim()) params.set("q", query.trim());
        if (selectedTypes.length > 0) params.set("types", selectedTypes.join(","));

        const res = await fetch(`/api/search?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          const newItems: SearchResultItem[] = data.items || [];
          const combinedItems = [...newItems];

          if (activeTopTab === "all" && page === 1 && data.counts) {
            const extraTypes: string[] = [];
            const servicesCount = SERVICE_TYPES.reduce((s, k) => s + (data.counts[k] || 0), 0);
            const resourcesCount = RESOURCE_TYPES.reduce((s, k) => s + (data.counts[k] || 0), 0);
            if (servicesCount > 0 && !newItems.some((i) => SERVICE_TYPES.includes(i.type))) {
              extraTypes.push("development-services");
            }
            if (resourcesCount > 0 && !newItems.some((i) => RESOURCE_TYPES.includes(i.type))) {
              extraTypes.push("blogs");
              extraTypes.push("case-studies");
            }
            if ((data.counts["hire-experts"] || 0) > 0 && !newItems.some((i) => i.type === "hire-experts")) {
              extraTypes.push("hire-experts");
            }
            if ((data.counts.industries || 0) > 0 && !newItems.some((i) => i.type === "industries")) {
              extraTypes.push("industries");
            }
            if ((data.counts.careers || 0) > 0 && !newItems.some((i) => i.type === "careers")) {
              extraTypes.push("careers");
            }
            if (extraTypes.length > 0) {
              const extraResults = await Promise.all(
                extraTypes.map(async (t) => {
                  try {
                    const ep = new URLSearchParams({
                      q: query.trim(),
                      types: t,
                      page: "1",
                      pageSize: "2",
                    });
                    const r = await fetch(`/api/search?${ep.toString()}`, { signal: controller.signal });
                    if (!r.ok) return [];
                    const d = await r.json();
                    return (d.items || []) as SearchResultItem[];
                  } catch {
                    return [];
                  }
                })
              );
              const existingIds = new Set(newItems.map((i) => i.id));
              for (const arr of extraResults) {
                for (const item of arr) {
                  if (!existingIds.has(item.id)) {
                    existingIds.add(item.id);
                    combinedItems.push(item);
                  }
                }
              }
            }
          }

          setEsItems((prev) => (page === 1 ? combinedItems : [...prev, ...combinedItems]));
          setEsTotal(data.total || 0);
          if (activeTopTab === "all") {
            setEsCounts(data.counts || {});
          } else if (page === 1) {
            fetch(`/api/search?q=${encodeURIComponent(trimmedQ)}&page=1&pageSize=1`, {
              signal: controller.signal,
            })
              .then((r) => (r.ok ? r.json() : null))
              .then((cData) => {
                if (cData?.counts) setEsCounts(cData.counts);
              })
              .catch(() => {});
          }
        } else if (page === 1) {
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
  }, [query, selectedTypes, page, activeTopTab]);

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
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remaining = Math.max(0, esTotal - esItems.length);
  const activeCategoryLabel =
    activeTopTab === "all"
      ? "results"
      : (TOP_TABS.find((t) => t.key === activeTopTab)?.label || "results").toLowerCase();
  const bestMatch = esItems[0];
  const restItems = activeTopTab === "all" && bestMatch ? esItems.slice(1) : esItems;

  const relatedSearchTerms = useMemo(() => {
    const seen = new Set<string>();
    const normalizedQuery = query.trim().toLowerCase();
    const dynamicTerms: string[] = [];

    for (const item of restItems) {
      const cleanTitle = (item.title || "")
        .replace(/\s*\|\s*Addact.*$/i, "")
        .replace(/\s*-\s*Addact.*$/i, "")
        .trim();
      if (!cleanTitle) continue;
      const key = cleanTitle.toLowerCase();
      if (key && key !== normalizedQuery && !seen.has(key)) {
        seen.add(key);
        dynamicTerms.push(cleanTitle);
      }
      if (dynamicTerms.length >= 6) break;
    }

    return dynamicTerms;
  }, [restItems, query]);

  return (
    <main className="min-h-screen bg-[#090B10] text-[#F8FAFC] pt-[124px] pb-24">
      <div className="container-main">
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
            </form>
          </div>

          {/* Top Filter Pills — only when query is non-empty */}
          {query.trim().length > 0 && (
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
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>
          )}

          {/* Sub-filter bar for Services or Resources */}
          {query.trim().length > 0 && (activeTopTab === "resources" || activeTopTab === "services") && (
            <div className="bg-[#0E121A] border border-[#1C2332] rounded-xl px-4 py-3 flex flex-wrap items-center gap-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mr-1">
                Refine {activeTopTab}:
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedTypes(activeTopTab === "services" ? SERVICE_TYPES : RESOURCE_TYPES);
                  setPage(1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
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
                      window.scrollTo({ top: 0, behavior: "smooth" });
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

        {/* Empty Query: Show Related Keywords (left) + Quick Jump (right) */}
        {!query.trim() ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-gradient-to-b from-[#121826] to-[#0F131B] border border-[#1E2534] rounded-2xl p-8 md:p-10 text-center flex flex-col items-center justify-center min-h-[260px]">
              <div className="w-11 h-11 rounded-full bg-[#3C4CFF]/15 border border-[#3C4CFF]/30 flex items-center justify-center mb-4">
                <SearchIcon className="w-5 h-5 text-[#60A5FA]" />
              </div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#94A3B8] mb-2">
                {relatedSearchesLabel}
              </p>
              <p className="text-[14px] text-[#64748B] mb-6 max-w-md">
                {searchPlaceholder}
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 max-w-xl">
                {headerRelatedKeywords
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        setPage(1);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#171E2C] border border-[#242B3B] hover:border-[#3C4CFF] hover:bg-[#1C2436] hover:text-white text-[#CBD5E1] text-[14px] font-medium transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div>
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#94A3B8] mb-3">
                  {quickJumpLabel}
                </p>
                <div className="bg-[#0F131B] border border-[#1E2534] rounded-2xl p-6 space-y-4">
                  <h3 className="!text-[16px] font-bold text-[#F1F5F9]">
                    {quickJumpDefault?.title || "Need a Digital Partner?"}
                  </h3>
                  <p className="text-[14px] text-[#94A3B8] leading-relaxed">
                    {quickJumpDefault?.description ||
                      "Talk directly with our certified architects for audits, migrations, or dedicated hiring."}
                  </p>
                  <div className="flex flex-col gap-2.5 pt-1">
                    <Link
                      href={quickJumpDefault?.primaryCtaLink || "/contact-us"}
                      className="w-full text-center bg-[#3C4CFF] hover:bg-[#3440CB] text-white font-bold text-[14px] py-3 rounded-xl transition-colors"
                    >
                      {quickJumpDefault?.primaryCtaText || "Book a Free Consultation"}
                    </Link>
                    <Link
                      href={quickJumpDefault?.secondaryCtaLink || "/hire-experts"}
                      className="w-full text-center bg-[#171E2C] border border-[#283349] hover:border-[#3C4CFF] text-[#CBD5E1] font-medium text-[14px] py-3 rounded-xl transition-colors"
                    >
                      {quickJumpDefault?.secondaryCtaText || "Hire Dedicated Developers"}
                    </Link>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        ) : (
        /* Main 2-Column Content + Quick Jump Sidebar */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Results Column */}
          <div
            className={`lg:col-span-8 space-y-6 transition-opacity duration-200 ${
              loading ? "opacity-60" : "opacity-100"
            }`}
          >
            {/* Best Match Card */}
            {bestMatch && activeTopTab === "all" && (
              <div>
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#94A3B8] mb-3">
                  {bestMatchLabel}
                </p>
                <Link
                  href={bestMatch.url}
                  className="block bg-[#121826] border-[1.5px] border-[#3C4CFF] rounded-2xl p-6 md:p-7 hover:bg-[#151D2E] transition-colors cursor-pointer"
                >
                  <span className="inline-block bg-[#1E3A8A] text-[#93C5FD] text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-md mb-4">
                    Top {bestMatch.category || bestMatch.type} Match
                  </span>
                  <h2 className="!text-[22px] md:!text-[26px] !leading-[1.3] font-bold text-white mb-2.5">
                    {decodeHtmlEntities(bestMatch.title)}
                  </h2>
                  <p className="text-[15px] text-[#CBD5E1] leading-relaxed mb-4 line-clamp-2">
                    {decodeHtmlEntities(bestMatch.summary)}
                  </p>
                  <span className="text-[14px] font-bold text-[#60A5FA]">
                    Explore {bestMatch.category || bestMatch.type} →
                  </span>
                </Link>
              </div>
            )}

            {/* Results Grid */}
            {restItems.length === 0 && !bestMatch ? (
              loading ? (
                <div className="text-center py-16 text-[#94A3B8] bg-[#11151E] border border-[#1E2534] rounded-2xl">
                  Searching{query.trim() ? ` for "${query.trim()}"` : ""}...
                </div>
              ) : (
                <div className="text-center py-14 px-6 bg-[#11151E] border border-[#1E2534] rounded-2xl space-y-5">
                  <p className="text-[18px] font-semibold text-[#F8FAFC]">
                    {noResultsText}
                    {query.trim()
                      ? `${/\bfor$/i.test(noResultsText.trim()) ? "" : " for"} "${query.trim()}"`
                      : ""}
                    .
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {headerRelatedKeywords
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            setQuery(term);
                            setPage(1);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-[#171E2C] border border-[#242B3B] hover:border-[#3C4CFF] text-[#CBD5E1] hover:text-white text-[13px] transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                  </div>
                  <div className="pt-2">
                    <Link
                      href="/contact-us"
                      className="inline-block bg-[#3C4CFF] hover:bg-[#3440CB] text-white font-bold text-[14px] px-6 py-2.5 rounded-xl transition-colors"
                    >
                      {quickJumpDefault?.primaryCtaText || "Book a Free Consultation"}
                    </Link>
                  </div>
                </div>
              )
            ) : activeTopTab === "all" ? (
              <div className="space-y-8">
                {[
                  {
                    key: "services" as SearchType,
                    title: `${matchingServicesLabel} (${
                      (esCounts["ai-services"] || 0) +
                      (esCounts["digital-marketing"] || 0) +
                      (esCounts["development-services"] || 0) +
                      (esCounts["qa-testing"] || 0)
                    })`,
                    viewAllLabel: "View all services →",
                    types: ["services", "ai-services", "digital-marketing-design", "development-services", "qa-testing-support"],
                    cols: "grid-cols-1 md:grid-cols-2",
                  },
                  {
                    key: "resources" as SearchType,
                    title: `${resourcesLabel} (${
                      (esCounts.blogs || 0) +
                      (esCounts["case-studies"] || 0) +
                      (esCounts.webinars || 0) +
                      (esCounts["press-releases"] || 0) +
                      (esCounts.events || 0)
                    })`,
                    viewAllLabel: "View all resources →",
                    types: ["resources", "blogs", "case-studies", "webinars", "press-releases", "events"],
                    cols: "grid-cols-1",
                  },
                  {
                    key: "hire-experts" as SearchType,
                    title: `${hireExpertsLabel} (${esCounts["hire-experts"] || 0})`,
                    viewAllLabel: "View all hire experts →",
                    types: ["hire-experts"],
                    cols: "grid-cols-1",
                  },
                  {
                    key: "industries" as SearchType,
                    title: `${industriesLabel} (${esCounts.industries || 0})`,
                    viewAllLabel: "View all industries →",
                    types: ["industries"],
                    cols: "grid-cols-1",
                  },
                  {
                    key: "careers" as SearchType,
                    title: `${careersLabel} (${esCounts.careers || 0})`,
                    viewAllLabel: "View all careers →",
                    types: ["careers"],
                    cols: "grid-cols-1",
                  },
                ].map((group) => {
                  const groupItems = restItems.filter((item) => group.types.includes(item.type));
                  if (groupItems.length === 0) return null;
                  const visibleGroupItems = groupItems.slice(0, 2 * page);
                  return (
                    <div key={group.key}>
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-[12px] font-bold uppercase tracking-wider text-[#94A3B8]">
                          {group.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            const targetTab = TOP_TABS.find((t) => t.key === group.key);
                            if (targetTab) {
                              handleTopTabClick(targetTab);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }
                          }}
                          className="text-[13px] text-[#60A5FA] hover:underline cursor-pointer"
                        >
                          {group.viewAllLabel}
                        </button>
                      </div>
                      <div className={`grid ${group.cols} gap-4`}>
                        {visibleGroupItems.map((item) => {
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
                                  {decodeHtmlEntities(item.title)}
                                </h3>
                                <p className="text-[14px] text-[#94A3B8] line-clamp-2 leading-relaxed">
                                  {decodeHtmlEntities(item.summary)}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div>
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#94A3B8] mb-3">
                  Results ({esTotal})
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
                            {decodeHtmlEntities(item.title)}
                          </h3>
                          <p className="text-[14px] text-[#94A3B8] line-clamp-2 leading-relaxed">
                            {decodeHtmlEntities(item.summary)}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Load More Button */}
            {activeTopTab !== "all" && remaining > 0 && (
              <div className="flex justify-center pt-6">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setPage((p) => p + 1)}
                  className="bg-[#12161F] border-[1.5px] border-[#2A344A] hover:border-[#3C4CFF] text-[#F1F5F9] font-bold text-[15px] px-7 py-3 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loading
                    ? "Loading..."
                    : `Load ${Math.min(PAGE_SIZE, remaining)} more ${activeCategoryLabel}`}
                </button>
              </div>
            )}
          </div>

          {/* Right Quick Jump Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:self-start lg:sticky lg:top-[265px]">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#94A3B8] mb-3">
                {quickJumpLabel}
              </p>
              <div className="bg-[#0F131B] border border-[#1E2534] rounded-2xl p-6 space-y-4">
                {(() => {
                  const normalizedQ = query.trim().toLowerCase();
                  const matchedRule = normalizedQ
                    ? quickJumpRules.find((r) =>
                        (r.keyword || "")
                          .split(",")
                          .map((k) => k.trim().toLowerCase())
                          .filter(Boolean)
                          .some((k) => normalizedQ.includes(k))
                      )
                    : undefined;
                  const qj = matchedRule || quickJumpDefault;
                  const qjTitle = qj?.title || "Need a Digital Partner?";
                  const qjDesc =
                    qj?.description ||
                    "Talk directly with our certified architects for audits, migrations, or dedicated hiring.";
                  const primaryText = qj?.primaryCtaText || "Book a Free Consultation";
                  const primaryLink = qj?.primaryCtaLink || "/contact-us";
                  const secondaryText = qj?.secondaryCtaText || "Hire Dedicated Developers";
                  const secondaryLink = qj?.secondaryCtaLink || "/hire-experts";

                  return (
                    <>
                      <h3 className="!text-[16px] font-bold text-[#F1F5F9]">{qjTitle}</h3>
                      <p className="text-[14px] text-[#94A3B8] leading-relaxed">{qjDesc}</p>
                      <div className="flex flex-col gap-2.5 pt-1">
                        <Link
                          href={primaryLink}
                          className="w-full text-center bg-[#3C4CFF] hover:bg-[#3440CB] text-white font-bold text-[14px] py-3 rounded-xl transition-colors"
                        >
                          {primaryText}
                        </Link>
                        <Link
                          href={secondaryLink}
                          className="w-full text-center bg-[#171E2C] border border-[#283349] hover:border-[#3C4CFF] text-[#CBD5E1] font-medium text-[14px] py-3 rounded-xl transition-colors"
                        >
                          {secondaryText}
                        </Link>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>

            <div className="bg-[#0F131B] border border-[#1E2534] rounded-2xl p-6">
              <h3 className="!text-[15px] font-bold text-[#F1F5F9] mb-3.5">{relatedSearchesLabel}</h3>
              <div className="flex flex-wrap gap-2">
                {relatedSearchTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      setPage(1);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#171E2C] hover:bg-[#1E2738] text-[#CBD5E1] text-[13px] text-left transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
        )}
      </div>
    </main>
  );
}
