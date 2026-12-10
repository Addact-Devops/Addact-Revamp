const Loader = ({ variant = "dark" }: { variant?: "dark" | "light" }) => {
  const isLight = variant === "light";

  return (
    <div
      className="flex flex-col items-center justify-center min-h-[70vh] w-full gap-5"
      role="status"
      aria-label="Loading"
    >
      <div className="relative flex items-center justify-center w-20 h-20">
        <span className="absolute inset-0 rounded-full bg-[#3C4CFF]/15 blur-md animate-pulse" />
        <span className="absolute inset-0 rounded-full border-[3px] border-[#3C4CFF]/20" />
        <span className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-[#3C4CFF] border-r-[#3C4CFF] animate-spin" />
        <span
          className={`text-2xl font-bold tracking-wider select-none ${
            isLight ? "text-[#3C4CFF]" : "text-white"
          }`}
        >
          A
        </span>
      </div>

      <div className="flex flex-col items-center gap-2">
        <span
          className={`text-xs font-semibold uppercase tracking-[0.35em] ${
            isLight ? "text-gray-800" : "text-white/80"
          }`}
        >
          ADDACT
        </span>
        <div
          className={`w-24 h-[2px] rounded-full overflow-hidden ${
            isLight ? "bg-gray-200" : "bg-white/10"
          }`}
        >
          <div className="h-full w-1/2 bg-[#3C4CFF] rounded-full animate-pulse" />
        </div>
      </div>
    </div>
  );
};

export default Loader;
