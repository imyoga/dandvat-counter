import { formatTime } from "../hooks/useSessionTimer";
import { STATES } from "../hooks/useDandvatState";

const STATE_LABELS = {
  [STATES.STANDING]: "Standing",
  [STATES.GOING_DOWN]: "Going down...",
  [STATES.PROSTRATE]: "Prostrate",
  [STATES.RISING]: "Rising...",
};

const STATE_COLORS = {
  [STATES.STANDING]: "text-green-600",
  [STATES.GOING_DOWN]: "text-saffron-600",
  [STATES.PROSTRATE]: "text-maroon-500",
  [STATES.RISING]: "text-saffron-600",
};

export default function Counter({ count, elapsed, poseState, goal }) {
  const progress = goal > 0 ? Math.min((count / goal) * 100, 100) : 0;

  return (
    <div className="card text-center">
      {/* Dandvat count */}
      <div className="mb-1 text-sm font-medium uppercase tracking-wider text-maroon-500/60">
        Dandvat Count
      </div>
      <div className="font-display text-7xl font-extrabold leading-none text-maroon-500 sm:text-8xl">
        {count}
      </div>

      {/* Goal progress bar */}
      {goal > 0 && (
        <div className="mx-auto mt-3 w-full max-w-xs">
          <div className="h-2 overflow-hidden rounded-full bg-saffron-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-saffron-400 to-saffron-600 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-1 text-xs text-maroon-500/50">
            {count} / {goal} ({Math.round(progress)}%)
          </div>
        </div>
      )}

      {/* Session timer */}
      <div className="mt-4 font-mono text-2xl font-semibold text-maroon-500/70">
        {formatTime(elapsed)}
      </div>

      {/* Current pose state */}
      <div
        className={`mt-2 text-sm font-semibold ${STATE_COLORS[poseState] || "text-gray-500"}`}
      >
        {STATE_LABELS[poseState] || ""}
      </div>
    </div>
  );
}
