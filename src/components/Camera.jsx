import { useEffect, useState } from "react";

const SETUP_TIPS = [
  "Place camera at waist height, 6-8 feet away",
  "Stand sideways to the camera for best detection",
  "Ensure your full body is visible in the frame",
  "Good lighting improves accuracy",
];

export default function Camera({
  videoRef,
  canvasRef,
  showSkeleton,
  isDetecting,
  landmarks,
  hasStarted,
  cameraLabel,
  cameras,
  selectedCamera,
  onCameraChange,
}) {
  const [showGuide, setShowGuide] = useState(false);

  // Show guide when detection starts, auto-dismiss after 8s
  useEffect(() => {
    if (isDetecting) {
      setShowGuide(true);
      const timer = setTimeout(() => setShowGuide(false), 8000);
      return () => clearTimeout(timer);
    }
  }, [isDetecting]);

  // Auto-dismiss sooner once a pose is detected
  useEffect(() => {
    if (landmarks && showGuide) {
      const timer = setTimeout(() => setShowGuide(false), 1500);
      return () => clearTimeout(timer);
    }
  }, [landmarks, showGuide]);

  return (
    <div>
      {/* Camera picker -- always visible when multiple cameras exist */}
      {cameras && cameras.length > 1 && (
        <div className="mb-2 flex items-center gap-2">
          <label className="text-xs font-semibold text-maroon-500/60">
            Camera:
          </label>
          <select
            value={selectedCamera || ""}
            onChange={(e) => onCameraChange?.(e.target.value)}
            className="flex-1 truncate rounded-lg border border-saffron-200 bg-white px-2.5 py-1.5 text-xs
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

      <div className="relative w-full overflow-hidden rounded-2xl shadow-xl"
           style={{ aspectRatio: "16/9" }}>

        {/* Video element is ALWAYS in the DOM so videoRef is valid when stream attaches */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 h-full w-full -scale-x-100 object-cover ${
            hasStarted ? "" : "invisible"
          }`}
        />

      {showSkeleton && hasStarted && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full -scale-x-100"
        />
      )}

      {/* Placeholder before session starts */}
      {!hasStarted && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-saffron-100 to-saffron-200">
          <div className="text-center">
            <div className="mb-3 text-5xl">🙏</div>
            <p className="font-display text-lg font-semibold text-maroon-500/70">
              Ready to begin
            </p>
            <p className="mt-1 text-sm text-maroon-500/40">
              Press Start to open camera
            </p>
          </div>
        </div>
      )}

      {/* Tracking indicator (only when started) */}
      {hasStarted && (
        <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
          <span
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              landmarks
                ? "bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.6)]"
                : "bg-red-400 animate-pulse"
            }`}
          />
          {landmarks ? "Tracking" : "No pose detected"}
        </div>
      )}

      {/* Active camera name badge */}
      {hasStarted && cameraLabel && (
        <div className="absolute right-3 top-3 max-w-[55%] truncate rounded-full bg-black/50 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-sm">
          {cameraLabel}
        </div>
      )}

      {/* Setup guidance -- floats at bottom so camera feed stays visible */}
      {showGuide && hasStarted && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent px-4 pb-4 pt-10">
          <div className="mx-auto max-w-sm rounded-xl bg-white/90 p-4 text-center shadow-2xl backdrop-blur-sm">
            <h3 className="mb-2 font-display text-base font-bold text-maroon-500">
              Camera Setup Tips
            </h3>
            <ul className="space-y-1 text-left text-xs text-maroon-500/80">
              {SETUP_TIPS.map((tip, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="mt-0.5 text-saffron-500">●</span>
                  {tip}
                </li>
              ))}
            </ul>
            <button
              onClick={() => setShowGuide(false)}
              className="mt-3 rounded-full bg-saffron-500 px-5 py-1.5 text-xs font-semibold text-white shadow transition-all hover:bg-saffron-600 active:scale-95"
            >
              Got it
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
