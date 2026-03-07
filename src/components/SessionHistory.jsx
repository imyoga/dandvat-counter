import { formatTime } from "../hooks/useSessionTimer";

export default function SessionHistory({ sessions, onClear }) {
  if (!sessions || sessions.length === 0) {
    return (
      <div className="card text-center text-sm text-maroon-500/40">
        No sessions yet. Start your first dandvat session!
      </div>
    );
  }

  return (
    <div className="card">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-maroon-500">
          Session History
        </h3>
        <button
          onClick={onClear}
          className="text-xs text-maroon-500/40 underline transition-colors hover:text-red-500"
        >
          Clear all
        </button>
      </div>

      <div className="max-h-60 space-y-2 overflow-y-auto">
        {sessions.slice(0, 20).map((s, i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-lg bg-saffron-50 px-4 py-2.5 text-sm"
          >
            <div>
              <span className="font-semibold text-maroon-500">
                {s.count} dandvat{s.count !== 1 ? "s" : ""}
              </span>
              <span className="ml-2 text-maroon-500/50">
                {formatTime(s.duration)}
              </span>
            </div>
            <div className="text-xs text-maroon-500/40">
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
