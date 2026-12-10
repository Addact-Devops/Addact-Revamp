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
}: {
  searchText: string;
  selectedCategory: string;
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
        <h1 className="!font-bold !text-[33px] md:!text-[45px] leading-[55px] 2xl:!text-[60px] 2xl:!leading-[63px] mb-[20px]">{title}</h1>
        <p className="!text-[18px] !md:text-[20px] max-w-[800px] mx-auto font-medium">
          {description}
        </p>
      </div>
    </section>

    {/* Search + Filter Toolbar Below Banner */}
    <div className="relative z-20 bg-[#0F0F0F] pt-8 pb-2">
      <div className="container-main px-4 flex flex-col items-center">
        {/* Centered Underline Search Input */}
        <div className="w-full max-w-[540px] flex items-center border-b border-white/25 focus-within:border-[#3C4CFF] transition-colors pb-2">
          <input
            type="text"
            placeholder="Search by keyword"
            className="flex-1 text-center text-white placeholder:text-white/50 outline-none bg-transparent text-base font-medium py-1.5"
            value={localSearch}
            onChange={(e) => {
              const val = e.target.value;
              setLocalSearch(val);
              setSearchText(val);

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
              if (e.key === "Enter") handleURLSearch();
            }}
          />
          <button
            type="button"
            aria-label="Search blogs"
            onClick={handleURLSearch}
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

        {/* Filter Toggle */}
        <button
          type="button"
          onClick={() => setFilterOpen((prev) => !prev)}
          className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white transition-colors cursor-pointer"
        >
          <span>Filter by Category</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className={`w-4 h-4 text-white/70 transition-transform duration-200 ${filterOpen ? "rotate-180" : ""}`}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </button>

        {/* Selected Category Tags with Remove (×) */}
        {selectedCategory !== "All Blogs" && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="text-sm font-semibold text-white/90 mr-1">Categories:</span>
            {selectedCategory
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
              .map((cat) => (
                <span
                  key={cat}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#3C4CFF] text-xs font-medium text-white shadow-sm"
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
                      const nextValue = remaining.length > 0 ? remaining.join(",") : "All Blogs";
                      setSelectedCategory(nextValue);
                      const url = new URL(window.location.href);
                      if (nextValue === "All Blogs") url.searchParams.delete("category");
                      else url.searchParams.set("category", nextValue);
                      if (localSearch.trim()) url.searchParams.set("query", localSearch.trim());
                      url.searchParams.set("page", "1");
                      window.history.pushState({}, "", url.toString());
                    }}
                    className="ml-0.5 text-white/70 hover:text-white cursor-pointer leading-none"
                  >
                    ×
                  </button>
                </span>
              ))}
          </div>
        )}

        {/* Expandable 5-Column Multi-Select Category Grid */}
        {filterOpen && (
          <>
          <div className="w-full max-w-[1100px] mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {["All Blogs", ...categories].map((cat) => {
              const selectedList =
                selectedCategory === "All Blogs"
                  ? []
                  : selectedCategory.split(",").map((s) => s.trim()).filter(Boolean);
              const isSelected =
                cat === "All Blogs" ? selectedList.length === 0 : selectedList.includes(cat);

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
                    if (localSearch.trim()) url.searchParams.set("query", localSearch.trim());
                    url.searchParams.set("page", "1");
                    window.history.pushState({}, "", url.toString());
                  }}
                  className={`w-full flex items-center gap-2.5 text-left px-3.5 py-2.5 rounded-md text-sm border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#3C4CFF]/15 border-[#3C4CFF] text-white font-medium"
                      : "bg-transparent border-white/20 text-white/80 hover:border-white/50 hover:text-white"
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
          <div className="w-full max-w-[1100px] mt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              className="px-4 py-2 rounded-md text-xs font-medium text-white/75 hover:text-white border border-white/20 hover:border-white/40 transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              className="px-5 py-2 rounded-md text-xs font-semibold bg-[#3C4CFF] hover:bg-[#3440CB] text-white transition-colors cursor-pointer"
            >
              Apply
            </button>
          </div>
          </>
        )}
      </div>
    </div>
    </>
  );
}
