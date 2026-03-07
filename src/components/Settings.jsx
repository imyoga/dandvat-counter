export default function Settings({
  settings,
  onUpdate,
  cameras,
  isOpen,
  onToggle,
  closable = true,
}) {
  if (!isOpen) {
    return (
      <div className="text-center">
        <button
          onClick={onToggle}
          className="text-sm text-maroon-500/50 underline transition-colors hover:text-maroon-500"
        >
          Settings
        </button>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-maroon-500">
          Settings
        </h3>
        {closable && (
          <button
            onClick={onToggle}
            className="text-sm text-maroon-500/40 underline hover:text-maroon-500"
          >
            Close
          </button>
        )}
      </div>

      <div className="space-y-4">
        {/* Daily Goal */}
        <div>
          <label className="mb-1 block text-sm font-semibold text-maroon-500/70">
            Daily Goal
          </label>
          <input
            type="number"
            min="0"
            max="10000"
            value={settings.goalPerDay}
            onChange={(e) =>
              onUpdate({ ...settings, goalPerDay: parseInt(e.target.value) || 0 })
            }
            className="w-full rounded-lg border border-saffron-200 bg-white px-3 py-2 text-sm
                       text-maroon-500 focus:border-saffron-500 focus:outline-none focus:ring-2
                       focus:ring-saffron-500/20"
          />
        </div>

        {/* Audio */}
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-maroon-500/70">
            Audio Feedback
          </label>
          <button
            onClick={() =>
              onUpdate({ ...settings, audioEnabled: !settings.audioEnabled })
            }
            className={`relative h-6 w-11 rounded-full transition-colors ${
              settings.audioEnabled ? "bg-saffron-500" : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                settings.audioEnabled ? "translate-x-5" : ""
              }`}
            />
          </button>
        </div>

        {/* Audio interval */}
        {settings.audioEnabled && (
          <div>
            <label className="mb-1 block text-sm font-semibold text-maroon-500/70">
              Say "Swaminarayan" every
            </label>
            <select
              value={settings.audioInterval}
              onChange={(e) =>
                onUpdate({
                  ...settings,
                  audioInterval: parseInt(e.target.value),
                })
              }
              className="w-full rounded-lg border border-saffron-200 bg-white px-3 py-2 text-sm
                         text-maroon-500 focus:border-saffron-500 focus:outline-none focus:ring-2
                         focus:ring-saffron-500/20"
            >
              <option value={1}>1 dandvat</option>
              <option value={5}>5 dandvats</option>
              <option value={10}>10 dandvats</option>
              <option value={108}>108 dandvats</option>
            </select>
          </div>
        )}

        {/* Show skeleton */}
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-maroon-500/70">
            Show Skeleton Overlay
          </label>
          <button
            onClick={() =>
              onUpdate({ ...settings, showSkeleton: !settings.showSkeleton })
            }
            className={`relative h-6 w-11 rounded-full transition-colors ${
              settings.showSkeleton ? "bg-saffron-500" : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                settings.showSkeleton ? "translate-x-5" : ""
              }`}
            />
          </button>
        </div>

        {/* Camera selector */}
        {cameras.length > 1 && (
          <div>
            <label className="mb-1 block text-sm font-semibold text-maroon-500/70">
              Camera
            </label>
            <select
              value={settings.selectedCamera}
              onChange={(e) =>
                onUpdate({ ...settings, selectedCamera: e.target.value })
              }
              className="w-full rounded-lg border border-saffron-200 bg-white px-3 py-2 text-sm
                         text-maroon-500 focus:border-saffron-500 focus:outline-none focus:ring-2
                         focus:ring-saffron-500/20"
            >
              <option value="">Default camera</option>
              {cameras.map((cam) => (
                <option key={cam.deviceId} value={cam.deviceId}>
                  {cam.label || `Camera ${cam.deviceId.slice(0, 8)}`}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}
