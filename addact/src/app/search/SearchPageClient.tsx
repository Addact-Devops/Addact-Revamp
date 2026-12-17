"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search as SearchIcon, ArrowUpRight, Check, ChevronDown, SlidersHorizontal, X } from "lucide-react";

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

interface StaticSearchItem {
  id: string;
  type: LeafSearchType;
  title: string;
  summary: string;
  url: string;
  category?: string;
}

interface SidebarGroup {
  key: SearchType;
  label: string;
  children?: { key: LeafSearchType; label: string }[];
}

const SIDEBAR_GROUPS: SidebarGroup[] = [
  { key: "all", label: "All" },
  {
    key: "services",
    label: "Services",
    children: [
      { key: "ai-services", label: "AI Services" },
      { key: "digital-marketing", label: "Digital Marketing & Design" },
      { key: "development-services", label: "Development Services" },
      { key: "qa-testing", label: "QA Testing & Support" },
    ],
  },
  { key: "hire-experts", label: "Hire Experts" },
  { key: "industries", label: "Industries" },
  {
    key: "resources",
    label: "Resources",
    children: [
      { key: "blogs", label: "Blogs" },
      { key: "case-studies", label: "Case Studies" },
      { key: "events", label: "Events" },
      { key: "webinars", label: "Webinars" },
      { key: "press-releases", label: "Press Releases" },
    ],
  },
  {
    key: "company",
    label: "Company",
    children: [{ key: "careers", label: "Careers" }],
  },
];

const STATIC_ITEMS: StaticSearchItem[] = [
  {
    id: "ai-1",
    type: "ai-services",
    title: "AI Development",
    summary: "Custom AI solutions, LLM integrations, and intelligent automation.",
    url: "/ai-services",
    category: "AI Services",
  },
  {
    id: "ai-2",
    type: "ai-services",
    title: "Generative AI Solutions",
    summary: "Build enterprise-ready generative AI workflows and copilots.",
    url: "/ai-services",
    category: "AI Services",
  },
  {
    id: "dm-1",
    type: "digital-marketing",
    title: "Digital Marketing & Design Services",
    summary: "SEO, UI/UX design, conversion optimization, and growth marketing.",
    url: "/digital-marketing",
    category: "Digital Marketing",
  },
  {
    id: "dev-1",
    type: "development-services",
    title: "Sitecore XM Cloud Migration",
    summary: "Seamless migration from legacy Sitecore XP to headless Sitecore XM Cloud.",
    url: "/development-services",
    category: "Development Services",
  },
  {
    id: "qa-1",
    type: "qa-testing",
    title: "QA Testing & Support",
    summary: "Automated testing, performance QA, and 24/7 application support.",
    url: "/qa-testing-support",
    category: "QA Testing & Support",
  },
  {
    id: "hire-1",
    type: "hire-experts",
    title: "Hire Dedicated Sitecore Developers",
    summary: "Scale your engineering team with certified Sitecore architects and developers.",
    url: "/hire-experts",
    category: "Hire Experts",
  },
  {
    id: "ind-1",
    type: "industries",
    title: "Healthcare & Life Sciences",
    summary: "Compliant, patient-first digital platforms for healthcare organizations.",
    url: "/industries/healthcare",
    category: "Industries",
  },
  {
    id: "blog-1",
    type: "blogs",
    title: "Strapi: Know the Pros, Cons, Features & Functionalities",
    summary: "Build content-driven apps your way with Strapi open-source headless CMS.",
    url: "/blogs/strapi-know-the-pros-cons-features-and-functionalities",
    category: "Blogs",
  },
  {
    id: "cs-1",
    type: "case-studies",
    title: "Enterprise DXP Modernization",
    summary: "How we modernized a global enterprise digital experience platform.",
    url: "/portfolio",
    category: "Case Studies",
  },
  {
    id: "evt-1",
    type: "events",
    title: "Sitecore Symposium",
    summary: "Meet our digital experience experts at Sitecore Symposium.",
    url: "/events",
    category: "Events",
  },
  {
    id: "web-1",
    type: "webinars",
    title: "Things to Know About Sitecore Discover",
    summary: "Deep dive into AI-powered product discovery and personalization.",
    url: "/webinar",
    category: "Webinars",
  },
  {
    id: "pr-1",
    type: "press-releases",
    title: "Addact Technologies Expands AI & DXP Practice",
    summary: "New capabilities in headless commerce, AI search, and composable DXP.",
    url: "/press-releases",
    category: "Press Releases",
  },
  {
    id: "car-1",
    type: "careers",
    title: "Senior Next.js / React Developer",
    summary: "Join our frontend engineering team building high-performance enterprise web apps.",
    url: "/careers",
    category: "Careers",
  },
];

const PAGE_SIZE = 10;

export default function SearchPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [selectedTypes, setSelectedTypes] = useState<LeafSearchType[]>([]);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [page, setPage] = useState(1);
  const [esItems, setEsItems] = useState<StaticSearchItem[] | null>(null);
  const [esTotal, setEsTotal] = useState<number>(0);
  const [esCounts, setEsCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [jumpPage, setJumpPage] = useState("");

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
        }
      } catch {
        // fallback to static items if site_search index not built yet
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, selectedTypes, page]);

  const queryFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STATIC_ITEMS;
    return STATIC_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q)
    );
  }, [query]);

  const typeCounts = useMemo(() => {
    if (esItems !== null) {
      const counts: Record<string, number> = { ...esCounts };
      counts.all = Object.values(esCounts).reduce((a, b) => a + b, 0);
      for (const group of SIDEBAR_GROUPS) {
        if (group.children) {
          counts[group.key] = group.children.reduce((sum, ch) => sum + (counts[ch.key] || 0), 0);
        }
      }
      return counts;
    }
    const counts: Record<string, number> = { all: queryFiltered.length };
    for (const item of queryFiltered) {
      counts[item.type] = (counts[item.type] || 0) + 1;
    }
    for (const group of SIDEBAR_GROUPS) {
      if (group.children) {
        counts[group.key] = group.children.reduce((sum, ch) => sum + (counts[ch.key] || 0), 0);
      }
    }
    return counts;
  }, [esItems, esCounts, queryFiltered]);

  const filtered = useMemo(() => {
    if (esItems !== null) return esItems;
    if (selectedTypes.length === 0) return queryFiltered;
    const selectedSet = new Set<LeafSearchType>(selectedTypes);
    return queryFiltered.filter((item) => selectedSet.has(item.type));
  }, [esItems, queryFiltered, selectedTypes]);

  const toggleLeaf = (key: LeafSearchType) => {
    setPage(1);
    setSelectedTypes((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleGroup = (group: SidebarGroup) => {
    setPage(1);
    if (group.key === "all") {
      setSelectedTypes([]);
      return;
    }
    if (!group.children) {
      toggleLeaf(group.key as LeafSearchType);
      return;
    }
    const childKeys = group.children.map((c) => c.key);
    const allSelected = childKeys.every((k) => selectedTypes.includes(k));
    if (allSelected) {
      setSelectedTypes((prev) => prev.filter((k) => !childKeys.includes(k)));
    } else {
      setSelectedTypes((prev) => Array.from(new Set([...prev, ...childKeys])));
    }
  };

  const totalCount = esItems !== null ? esTotal : filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const paginated = esItems !== null ? filtered : filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    const trimmed = query.trim();
    router.replace(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <main className="min-h-screen bg-[#070709] text-white pt-[130px] pb-24 relative">
      {/* Subtle Ambient Hero Glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[380px] bg-[radial-gradient(ellipse_at_top,rgba(60,76,255,0.14),transparent_65%)]" />

      <div className="w-full px-4 md:px-8 lg:px-12 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h1 className="!text-[34px] md:!text-[46px] !leading-[1.15] font-bold mb-3 bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent">
            Search Addact
          </h1>
          <p className="text-gray-400 text-[15px] mb-7">
            Explore services, sub-services, hire experts, careers, blogs, case studies, and more.
          </p>

          <form
            onSubmit={handleSubmit}
            className="relative flex items-center bg-[#141418]/90 backdrop-blur-md border border-[#2A2A32] focus-within:border-[#3C4CFF] focus-within:ring-2 focus-within:ring-[#3C4CFF]/25 rounded-2xl shadow-2xl shadow-black/40 transition-all"
          >
            <SearchIcon className="w-5 h-5 text-gray-400 absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search services, blogs, careers, case studies..."
              className="w-full bg-transparent pl-12 pr-32 py-4 text-white placeholder-gray-500 outline-none text-[15px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-24 text-xs text-gray-400 hover:text-white px-2 py-1 cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              className="absolute right-2 bg-[#3C4CFF] hover:bg-[#3440CB] text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </form>
        </div>

        {/* Sidebar + Results Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
          {/* Left Sidebar Filters (Desktop) */}
          <aside className="hidden lg:block bg-[#141414]/90 backdrop-blur-md border border-[#262626] rounded-2xl p-4 lg:sticky lg:top-6 shadow-xl shadow-black/30">
            <div className="flex items-center justify-between px-2 pb-3 mb-3 border-b border-[#222222]">
              <h2 className="!text-[11px] !leading-normal font-semibold uppercase tracking-[0.12em] text-gray-400">
                Filter by Type
              </h2>
              {selectedTypes.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTypes([]);
                    setPage(1);
                  }}
                  className="text-xs font-medium text-[#7B86FF] hover:text-white transition-colors cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              {SIDEBAR_GROUPS.map((group) => {
                const count = typeCounts[group.key] || 0;
                const isGroupChecked =
                  group.key === "all"
                    ? selectedTypes.length === 0
                    : group.children
                      ? group.children.every((c) => selectedTypes.includes(c.key))
                      : selectedTypes.includes(group.key as LeafSearchType);
                const isCollapsed = Boolean(collapsedGroups[group.key]);

                return (
                  <div key={group.key} className="flex flex-col">
                    <div
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-sm font-medium transition-all ${
                        isGroupChecked
                          ? "bg-[#3C4CFF]/15 text-white border border-[#3C4CFF]/40"
                          : "text-gray-200 hover:bg-[#1E1E1E] hover:text-white border border-transparent"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleGroup(group)}
                        className="flex items-center gap-2.5 flex-1 text-left cursor-pointer"
                      >
                        <span
                          className={`w-4 h-4 rounded-[5px] flex items-center justify-center border transition-colors shrink-0 ${
                            isGroupChecked
                              ? "bg-[#3C4CFF] border-[#3C4CFF] text-white"
                              : "border-[#3A3A3A] bg-[#1A1A1A]"
                          }`}
                        >
                          {isGroupChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <span className="truncate">{group.label}</span>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                            isGroupChecked
                              ? "bg-[#3C4CFF]/30 text-[#A5AEFF]"
                              : "bg-[#222222] text-gray-400"
                          }`}
                        >
                          {count}
                        </span>
                        {group.children && (
                          <button
                            type="button"
                            aria-label={`Toggle ${group.label}`}
                            onClick={() =>
                              setCollapsedGroups((prev) => ({
                                ...prev,
                                [group.key]: !prev[group.key],
                              }))
                            }
                            className="p-0.5 text-gray-400 hover:text-white cursor-pointer"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isCollapsed ? "-rotate-90" : ""
                              }`}
                            />
                          </button>
                        )}
                      </div>
                    </div>

                    {group.children && !isCollapsed && (
                      <div className="flex flex-col gap-0.5 pl-3 border-l border-[#262626] ml-4 mt-1 mb-1">
                        {group.children.map((child) => {
                          const childCount = typeCounts[child.key] || 0;
                          const isChildChecked = selectedTypes.includes(child.key);
                          return (
                            <button
                              key={child.key}
                              type="button"
                              onClick={() => toggleLeaf(child.key)}
                              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] cursor-pointer transition-colors ${
                                isChildChecked
                                  ? "bg-[#3C4CFF]/15 text-white font-medium"
                                  : "text-gray-400 hover:bg-[#1C1C1C] hover:text-gray-200"
                              }`}
                            >
                              <span className="flex items-center gap-2.5 text-left min-w-0">
                                <span
                                  className={`w-3.5 h-3.5 rounded-[4px] flex items-center justify-center border transition-colors shrink-0 ${
                                    isChildChecked
                                      ? "bg-[#3C4CFF] border-[#3C4CFF] text-white"
                                      : "border-[#3A3A3A] bg-[#1A1A1A]"
                                  }`}
                                >
                                  {isChildChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                                </span>
                                <span className="truncate">{child.label}</span>
                              </span>
                              <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[#202020] text-gray-500 shrink-0 ml-2">
                                {childCount}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Right Results Area */}
          <div>
            <div className="sticky top-0 z-20 bg-[#070709] pt-5 pb-5 mb-8 border-b border-[#232329] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#141418] border border-[#2A2A32] text-white hover:border-[#3C4CFF] cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#7B86FF]" />
                  <span>Filters{selectedTypes.length > 0 ? ` (${selectedTypes.length})` : ""}</span>
                </button>
                <p className="text-sm text-gray-300">
                Showing <span className="text-white font-semibold">{paginated.length}</span> of{" "}
                <span className="text-white font-semibold">{totalCount}</span>{" "}
                {totalCount === 1 ? "result" : "results"}
                {query.trim() ? (
                  <>
                    {" "}
                    for <span className="text-white font-medium">&ldquo;{query.trim()}&rdquo;</span>
                  </>
                ) : null}
              </p>
              </div>

              {selectedTypes.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {selectedTypes.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleLeaf(t)}
                      className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-[#3C4CFF]/15 border border-[#3C4CFF]/40 text-[#9BA4FF] hover:text-white cursor-pointer transition-colors"
                    >
                      <span>{t}</span>
                      <span>×</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {paginated.length === 0 ? (
              <div className="text-center py-16 text-gray-400 border border-[#2E2E2E] rounded-xl bg-[#141414]">
                No results found{query ? ` for "${query}"` : ""}.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {paginated.map((item) => (
                  <Link
                    key={item.id}
                    href={item.url}
                    className="group flex flex-col justify-between bg-[#111114] border border-[#232329] hover:border-[#3C4CFF] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#3C4CFF]/10 rounded-xl p-6 transition-all duration-200"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#3C4CFF]/20 text-[#7B86FF]">
                          {item.category || item.type}
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-gray-500 group-hover:text-[#3C4CFF] transition-colors" />
                      </div>
                      <h2 className="!text-[18px] !leading-[1.4] font-semibold text-white group-hover:text-[#7B86FF] mb-2 transition-colors">
                        {item.title}
                      </h2>
                      <p className="text-sm text-gray-400 line-clamp-2">{item.summary}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2 mt-10">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3.5 py-2 rounded-lg border border-[#2E2E2E] bg-[#141418] text-sm disabled:opacity-40 hover:border-[#3C4CFF] cursor-pointer"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (p) =>
                      p === 1 ||
                      p === totalPages ||
                      (p >= page - 2 && p <= page + 2)
                  )
                  .reduce<(number | "ellipsis")[]>((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) acc.push("ellipsis");
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item, idx) =>
                    item === "ellipsis" ? (
                      <span key={`e-${idx}`} className="px-2 text-gray-500 text-sm">
                        ...
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setPage(item)}
                        className={`min-w-[38px] h-[38px] px-2.5 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                          page === item
                            ? "bg-[#3C4CFF] border-[#3C4CFF] text-white"
                            : "bg-[#141418] border-[#2E2E2E] text-gray-300 hover:border-[#3C4CFF] hover:text-white"
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3.5 py-2 rounded-lg border border-[#2E2E2E] bg-[#141418] text-sm disabled:opacity-40 hover:border-[#3C4CFF] cursor-pointer"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Mobile Filters Drawer */}
      {isMobileFiltersOpen && (
        <div className="lg:hidden fixed inset-0 z-[150] bg-black/80 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-xs bg-[#111114] border-l border-[#262626] h-full flex flex-col p-4 overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#222228]">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                Filter by Type
              </span>
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1 text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-1.5 flex-1">
              {SIDEBAR_GROUPS.map((group) => {
                const count = typeCounts[group.key] || 0;
                const isGroupChecked =
                  group.key === "all"
                    ? selectedTypes.length === 0
                    : group.children
                      ? group.children.every((c) => selectedTypes.includes(c.key))
                      : selectedTypes.includes(group.key as LeafSearchType);
                return (
                  <div key={group.key} className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => toggleGroup(group)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-sm font-medium ${
                        isGroupChecked
                          ? "bg-[#3C4CFF]/15 text-white border border-[#3C4CFF]/40"
                          : "text-gray-200 hover:bg-[#1E1E1E] border border-transparent"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`w-4 h-4 rounded-[5px] flex items-center justify-center border ${
                            isGroupChecked
                              ? "bg-[#3C4CFF] border-[#3C4CFF] text-white"
                              : "border-[#3A3A3A] bg-[#1A1A1A]"
                          }`}
                        >
                          {isGroupChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <span>{group.label}</span>
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#222222] text-gray-400">
                        {count}
                      </span>
                    </button>
                    {group.children && (
                      <div className="flex flex-col gap-0.5 pl-3 border-l border-[#262626] ml-4 mt-1">
                        {group.children.map((child) => {
                          const isChildChecked = selectedTypes.includes(child.key);
                          return (
                            <button
                              key={child.key}
                              type="button"
                              onClick={() => toggleLeaf(child.key)}
                              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] ${
                                isChildChecked ? "bg-[#3C4CFF]/15 text-white" : "text-gray-400"
                              }`}
                            >
                              <span className="flex items-center gap-2.5">
                                <span
                                  className={`w-3.5 h-3.5 rounded-[4px] flex items-center justify-center border ${
                                    isChildChecked
                                      ? "bg-[#3C4CFF] border-[#3C4CFF] text-white"
                                      : "border-[#3A3A3A] bg-[#1A1A1A]"
                                  }`}
                                >
                                  {isChildChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                                </span>
                                <span>{child.label}</span>
                              </span>
                              <span className="text-[11px] text-gray-500">
                                {typeCounts[child.key] || 0}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setIsMobileFiltersOpen(false)}
              className="mt-4 w-full bg-[#3C4CFF] text-white font-semibold py-2.5 rounded-xl text-sm cursor-pointer"
            >
              Show Results ({totalCount})
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
