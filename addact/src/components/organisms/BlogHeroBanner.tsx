"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function BlogHeroBanner({
  searchText,
  categories,
  bgImageUrl,
  title,
  description,
  setSearchText,
  selectedCategory,
  setSelectedCategory,
  suggestions = [],
}: {
  searchText: string;
  selectedCategory: string;
  suggestions?: { title: string; slug: string; category: string; author?: string }[];
  categories: string[];
  categoryCounts?: Record<string, number>;
  bgImageUrl: string | null;
  title: string;
  description: string;
  setCategories: (value: string[]) => void;
  setBgImageUrl: (value: string | null) => void;
  setTitle: (value: string) => void;
  setDescription: (value: string) => void;
  setSearchText: (value: string) => void;
  setSelectedCategory: (value: string) => void;
}) {
  const [localSearch, setLocalSearch] = useState(searchText || "");
  const [filterOpen, setFilterOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setLocalSearch(searchText || "");
  }, [searchText]);

  const handleURLSearch = () => {
    const params = new URLSearchParams();
    if (localSearch.trim()) {
      params.set("query", localSearch.trim());
    }
    if (selectedCategory && selectedCategory !== "All Blogs") {
      params.set("category", selectedCategory);
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });

    setSearchText(localSearch); // Sync with parent state
  };

  useEffect(() => {
    if (localSearch.trim() === "") {
      const url = new URL(window.location.href);
      url.searchParams.delete("query");
      window.history.replaceState({}, "", url.toString());
    }
  }, [localSearch]);

  return (
    <>
      <section
        className="relative bg-cover bg-center md:mt-[96px] bg-no-repeat text-white min-h-[400px] flex flex-col justify-center pt-[80px] pb-[60px]"
        style={{ backgroundImage: bgImageUrl ? `url(${bgImageUrl})` : "none" }}
      >
        <div className="container-main text-center">
          <h1 className="!font-bold !text-[33px] md:!text-[45px] leading-[55px] 2xl:!text-[60px] 2xl:!leading-[63px] mb-[20px]">
            {title}
          </h1>
          <p className="!text-[18px] !md:text-[20px] max-w-[800px] mx-auto font-medium">
            {description}
          </p>
        </div>
      </section>

      {/* Search + Filter Toolbar Below Banner */}
      <div className="relative z-20 bg-[#0F0F0F] pt-8 pb-4 border-b border-white/10">
        <div className="container-main px-4 flex flex-col">
          {/* Left: Filter Dropdown | Right: Search Input */}
          <div className="w-full flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="order-2 md:order-none relative w-full md:w-[340px] lg:w-[400px] shrink-0">
              <button
                type="button"
                onClick={() => setFilterOpen((prev) => !prev)}
                className="w-full inline-flex items-center justify-between gap-3 bg-[#141416] border border-white/15 hover:border-white/30 text-white/90 hover:text-white text-sm !font-medium rounded-lg px-4 py-2.5 transition-colors cursor-pointer"
              >
                <span>Filter by Category</span>
                <span className="inline-flex items-center gap-2">
                  {selectedCategory !== "All Blogs" && (
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label="Clear category filter"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCategory("All Blogs");
                        const url = new URL(window.location.href);
                        url.searchParams.delete("category");
                        if (localSearch.trim()) url.searchParams.set("query", localSearch.trim());
                        url.searchParams.set("page", "1");
                        window.history.pushState({}, "", url.toString());
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          e.stopPropagation();
                          setSelectedCategory("All Blogs");
                        }
                      }}
                      className="text-xs !font-semibold text-[#7B86FF] hover:text-white px-1.5 py-0.5 rounded hover:bg-[#3C4CFF]/15 transition-colors"
                    >
                      Clear
                    </span>
                  )}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className={`w-4 h-4 text-white/70 transition-transform duration-200 ${filterOpen ? "rotate-180" : ""}`}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                    />
                  </svg>
                </span>
              </button>

              {filterOpen && (
                <div className="absolute left-0 top-full mt-2 w-full rounded-xl bg-[#141416] border border-white/15 shadow-2xl z-50 overflow-hidden">
                  <div className="max-h-[280px] overflow-y-auto p-2 flex flex-col gap-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-white/20 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-white/35">
                    {["All Blogs", ...categories].map((cat) => {
                      const selectedList =
                        selectedCategory === "All Blogs"
                          ? []
                          : selectedCategory
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean);
                      const isSelected =
                        cat === "All Blogs"
                          ? selectedList.length === 0
                          : selectedList.includes(cat);

                      return (
                        <button
                          type="button"
                          key={cat}
                          onClick={() => {
                            let nextValue = "All Blogs";
                            if (cat !== "All Blogs") {
                              const nextList = selectedList.includes(cat)
                                ? selectedList.filter((c) => c !== cat)
                                : [...selectedList, cat];
                              nextValue = nextList.length > 0 ? nextList.join(",") : "All Blogs";
                            }
                            setSelectedCategory(nextValue);
                            const url = new URL(window.location.href);
                            if (nextValue === "All Blogs") url.searchParams.delete("category");
                            else url.searchParams.set("category", nextValue);
                            if (localSearch.trim())
                              url.searchParams.set("query", localSearch.trim());
                            url.searchParams.set("page", "1");
                            window.history.pushState({}, "", url.toString());
                          }}
                          className={`w-full flex items-center gap-2.5 text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-[#3C4CFF]/15 text-[#7B86FF] font-medium"
                              : "text-white/80 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          <span
                            className={`w-4 h-4 shrink-0 rounded border flex items-center justify-center text-[11px] ${
                              isSelected
                                ? "bg-[#3C4CFF] border-[#3C4CFF] text-white"
                                : "border-white/40 bg-transparent"
                            }`}
                          >
                            {isSelected ? "✓" : ""}
                          </span>
                          <span className="truncate">{cat}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="bg-[#141416] px-3 py-2.5 border-t border-white/10 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => setFilterOpen(false)}
                      className="px-4 py-1.5 rounded-md text-xs font-semibold bg-[#3C4CFF] hover:bg-[#3440CB] text-white transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Selected Category & Search Tags with Remove (×) */}
            {(selectedCategory !== "All Blogs" || localSearch.trim() !== "") && (
              <div className="order-3 md:order-none md:pt-1.5 flex-1 flex items-start justify-start gap-2">
                {selectedCategory !== "All Blogs" && (
                  <span className="text-sm font-semibold text-white/90 shrink-0 h-[24px] inline-flex items-center leading-none">
                    Categories:
                  </span>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  {selectedCategory !== "All Blogs" && (
                    <>
                      {selectedCategory
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .map((cat) => (
                          <span
                            key={cat}
                            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#3C4CFF] text-xs font-medium text-white shadow-sm"
                          >
                            <span>{cat}</span>
                            <button
                              type="button"
                              aria-label={`Remove ${cat}`}
                              onClick={() => {
                                const remaining = selectedCategory
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter((c) => c && c !== cat);
                                const nextValue =
                                  remaining.length > 0 ? remaining.join(",") : "All Blogs";
                                setSelectedCategory(nextValue);
                                const url = new URL(window.location.href);
                                if (nextValue === "All Blogs") url.searchParams.delete("category");
                                else url.searchParams.set("category", nextValue);
                                if (localSearch.trim())
                                  url.searchParams.set("query", localSearch.trim());
                                url.searchParams.set("page", "1");
                                window.history.pushState({}, "", url.toString());
                              }}
                              className="ml-0.5 text-white/70 hover:text-white cursor-pointer leading-none"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                    </>
                  )}

                  {localSearch.trim() !== "" && (
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#3C4CFF] text-xs font-medium text-white shadow-sm">
                      <span>Search: &quot;{localSearch.trim()}&quot;</span>
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                          setLocalSearch("");
                          setSearchText("");
                          const url = new URL(window.location.href);
                          url.searchParams.delete("query");
                          url.searchParams.set("page", "1");
                          window.history.replaceState({}, "", url.toString());
                        }}
                        className="ml-0.5 text-white/70 hover:text-white cursor-pointer leading-none"
                      >
                        ×
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="order-1 md:order-1 relative w-full md:w-[340px] lg:w-[400px] shrink-0">
              <div className="w-full flex items-center bg-[#141416] border border-white/15 hover:border-white/30 focus-within:border-[#3C4CFF] rounded-lg px-4 py-2.5 transition-colors">
                <input
                  type="text"
                  spellCheck={false}
                  autoComplete="off"
                  placeholder="Search by keyword"
                  className="flex-1 text-left text-white placeholder:text-white/50 outline-none bg-transparent text-sm !font-medium"
                  value={localSearch}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLocalSearch(val);
                    setSearchText(val);
                    setShowSuggestions(true);

                    const url = new URL(window.location.href);
                    if (val.trim()) {
                      url.searchParams.set("query", val.trim());
                    } else {
                      url.searchParams.delete("query");
                    }
                    url.searchParams.set("page", "1");
                    window.history.replaceState({}, "", url.toString());
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setShowSuggestions(false);
                      handleURLSearch();
                    } else if (e.key === "Escape") {
                      setShowSuggestions(false);
                    }
                  }}
                />
                {localSearch.trim() !== "" && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setLocalSearch("");
                      setSearchText("");
                      setShowSuggestions(false);
                      const url = new URL(window.location.href);
                      url.searchParams.delete("query");
                      url.searchParams.set("page", "1");
                      window.history.replaceState({}, "", url.toString());
                    }}
                    className="text-white/50 hover:text-white px-1.5 text-base leading-none cursor-pointer transition-colors"
                  >
                    ×
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Search blogs"
                  onClick={() => {
                    setShowSuggestions(false);
                    handleURLSearch();
                  }}
                  className="text-white/70 hover:text-[#3C4CFF] pl-2 transition-colors cursor-pointer"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.8}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 15.75L19.5 19.5M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"
                    />
                  </svg>
                </button>
              </div>

              {showSuggestions && localSearch.trim().length >= 1 && (() => {
                const q = localSearch.trim().toLowerCase();
                const matches = suggestions
                  .filter(
                    (item) =>
                      item.title.toLowerCase().includes(q) ||
                      (item.author && item.author.toLowerCase().includes(q)),
                  )
                  .slice(0, 6);
                if (matches.length === 0) return null;
                return (
                  <div className="absolute left-0 top-full mt-2 w-full rounded-xl bg-[#141416] border border-white/15 shadow-2xl z-50 overflow-hidden py-1.5">
                    {matches.map((item) => (
                      <button
                        key={item.slug || item.title}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setShowSuggestions(false);
                          if (item.slug) {
                            router.push(`/blogs/${item.slug}`);
                          }
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-white/5 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="text-sm text-white/90 truncate">{item.title}</span>
                        {item.category && (
                          <span className="text-[11px] text-[#7B86FF] shrink-0">{item.category}</span>
                        )}
                      </button>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
