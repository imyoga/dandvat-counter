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

      <div className="max-h-40 space-y-1.5 overflow-y-auto md:max-h-60 md:space-y-2">
        {sessions.slice(0, 20).map((s, i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-lg bg-saffron-50 px-3 py-2 text-xs md:px-4 md:py-2.5 md:text-sm"
          >
            <div>
              <span className="font-semibold text-maroon-500">
                {s.count} dandvat{s.count !== 1 ? "s" : ""}
              </span>
              <span className="ml-1.5 text-maroon-500/50 md:ml-2">
                {formatTime(s.duration)}
              </span>
            </div>
            <div className="text-[10px] text-maroon-500/40 md:text-xs">
              {new Date(s.date).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
