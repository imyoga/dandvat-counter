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
      <div className="mb-0.5 text-xs font-medium uppercase tracking-wider text-maroon-500/60 md:mb-1 md:text-sm">
        Dandvat Count
      </div>
      <div className="font-display text-5xl font-extrabold leading-none text-maroon-500 md:text-6xl lg:text-7xl">
        {count}
      </div>

      {/* Goal progress bar */}
      {goal > 0 && (
        <div className="mx-auto mt-2 w-full max-w-xs md:mt-3">
          <div className="h-1.5 overflow-hidden rounded-full bg-saffron-100 md:h-2">
            <div
              className="h-full rounded-full bg-gradient-to-r from-saffron-400 to-saffron-600 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-0.5 text-[10px] text-maroon-500/50 md:mt-1 md:text-xs">
            {count} / {goal} ({Math.round(progress)}%)
          </div>
        </div>
      )}

      {/* Session timer */}
      <div className="mt-2 font-mono text-lg font-semibold text-maroon-500/70 md:mt-3 md:text-xl lg:text-2xl">
        {formatTime(elapsed)}
      </div>

      {/* Current pose state */}
      <div
        className={`mt-1 text-xs font-semibold md:mt-2 md:text-sm ${STATE_COLORS[poseState] || "text-gray-500"}`}
      >
        {STATE_LABELS[poseState] || ""}
      </div>
    </div>
  );
}
