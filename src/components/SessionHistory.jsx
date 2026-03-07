import { formatTime } from "../hooks/useSessionTimer";

export default function SessionHistory({ sessions, onClear }) {
  if (!sessions || sessions.length === 0) {
    return (
      <div className="card text-center text-xs text-maroon-500/40 md:text-sm">
        No sessions yet. Start your first dandvat session!
      </div>
    );
  }

  return (
    <div className="card">
      <div className="mb-2 flex items-center justify-between md:mb-3">
        <h3 className="font-display text-base font-bold text-maroon-500 md:text-lg">
          Session History
        </h3>
        <button
          onClick={onClear}
          className="text-[10px] text-maroon-500/40 underline transition-colors hover:text-red-500 md:text-xs"
        >
          Clear all
        </button>
      </div>

      {/* Table header */}
      <div className="mb-1 grid grid-cols-[28px_1fr_56px_auto] items-center gap-x-2 px-2 text-[9px] font-semibold uppercase tracking-wider text-maroon-500/40 md:grid-cols-[32px_1fr_64px_auto] md:gap-x-3 md:px-3 md:text-[10px]">
        <span>#</span>
        <span>Date</span>
        <span className="text-right">Time</span>
        <span className="text-right">Count</span>
      </div>

      {/* Rows */}
      <div className="max-h-44 overflow-y-auto md:max-h-60">
        {sessions.slice(0, 30).map((s, i) => (
          <div
            key={i}
            className={`grid grid-cols-[28px_1fr_56px_auto] items-center gap-x-2 whitespace-nowrap rounded-md px-2 py-1.5 text-xs md:grid-cols-[32px_1fr_64px_auto] md:gap-x-3 md:px-3 md:py-2 md:text-sm ${
              i % 2 === 0 ? "bg-saffron-50" : ""
            }`}
          >
            {/* Row number */}
            <span className="font-mono text-[10px] text-maroon-500/30 md:text-xs">
              {i + 1}
            </span>

            {/* Date */}
            <span className="truncate text-maroon-500/60">
              {new Date(s.date).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>

            {/* Duration */}
            <span className="text-right font-mono text-maroon-500/50">
              {formatTime(s.duration)}
            </span>

            {/* Count */}
            <span className="min-w-[40px] text-right font-semibold text-maroon-500 md:min-w-[48px]">
              {s.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
