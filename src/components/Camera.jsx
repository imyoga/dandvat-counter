import { useEffect, useState, useRef, useCallback } from "react";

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
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef(null);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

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
        <div className="mb-1.5 flex items-center gap-1.5 md:mb-2 md:gap-2">
          <label className="text-[10px] font-semibold text-maroon-500/60 md:text-xs">
            Camera:
          </label>
          <select
            value={selectedCamera || ""}
            onChange={(e) => onCameraChange?.(e.target.value)}
            className="flex-1 truncate rounded-lg border border-saffron-200 bg-white px-2 py-1 text-[10px]
                       text-maroon-500 focus:border-saffron-500 focus:outline-none focus:ring-2
                       focus:ring-saffron-500/20 md:px-2.5 md:py-1.5 md:text-xs"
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

      <div ref={containerRef}
           className={`relative w-full overflow-hidden rounded-xl shadow-xl md:rounded-2xl ${
             isFullscreen ? "flex items-center justify-center bg-black !rounded-none" : ""
           }`}
           style={isFullscreen ? {} : { aspectRatio: "16/9" }}>

        {/* Video element is ALWAYS in the DOM so videoRef is valid when stream attaches */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`-scale-x-100 ${
            isFullscreen
              ? "max-h-full max-w-full object-contain"
              : "absolute inset-0 h-full w-full object-cover"
          } ${hasStarted ? "" : "invisible"}`}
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
            <div className="mb-2 text-3xl md:mb-3 md:text-5xl">🙏</div>
            <p className="font-display text-sm font-semibold text-maroon-500/70 md:text-lg">
              Ready to begin
            </p>
            <p className="mt-0.5 text-xs text-maroon-500/40 md:mt-1 md:text-sm">
              Press Start to open camera
            </p>
          </div>
        </div>
      )}

      {/* Tracking indicator (only when started) */}
      {hasStarted && (
        <div className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-black/50 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-sm md:left-3 md:top-3 md:gap-2 md:px-3 md:py-1.5 md:text-xs">
          <span
            className={`inline-block h-2 w-2 rounded-full md:h-2.5 md:w-2.5 ${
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
        <div className="absolute right-2 top-2 hidden max-w-[55%] truncate rounded-full bg-black/50 px-2 py-1 text-[10px] font-medium text-white/80 backdrop-blur-sm sm:block md:right-3 md:top-3 md:px-3 md:py-1.5 md:text-xs">
          {cameraLabel}
        </div>
      )}

      {/* Setup guidance -- floats at bottom so camera feed stays visible */}
      {showGuide && hasStarted && !isFullscreen && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent px-3 pb-3 pt-6 md:px-4 md:pb-4 md:pt-10">
          <div className="mx-auto max-w-sm rounded-lg bg-white/90 p-3 text-center shadow-2xl backdrop-blur-sm md:rounded-xl md:p-4">
            <h3 className="mb-1.5 font-display text-sm font-bold text-maroon-500 md:mb-2 md:text-base">
              Camera Setup Tips
            </h3>
            <ul className="space-y-0.5 text-left text-[10px] text-maroon-500/80 md:space-y-1 md:text-xs">
              {SETUP_TIPS.map((tip, i) => (
                <li key={i} className="flex items-start gap-1 md:gap-1.5">
                  <span className="mt-0.5 text-saffron-500">●</span>
                  {tip}
                </li>
              ))}
            </ul>
            <button
              onClick={() => setShowGuide(false)}
              className="mt-2 rounded-full bg-saffron-500 px-4 py-1 text-[10px] font-semibold text-white shadow transition-all hover:bg-saffron-600 active:scale-95 md:mt-3 md:px-5 md:py-1.5 md:text-xs"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen toggle button */}
      {hasStarted && (
        <button
          onClick={toggleFullscreen}
          className="absolute bottom-2 right-2 rounded-lg bg-black/50 p-1.5 text-white/80 backdrop-blur-sm transition-colors hover:bg-black/70 hover:text-white md:bottom-3 md:right-3 md:p-2"
          title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
        >
          {isFullscreen ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 9L4 4m0 0v4m0-4h4m6 6l5 5m0 0v-4m0 4h-4M9 15l-5 5m0 0v-4m0 4h4m6-6l5-5m0 0v4m0-4h-4" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0 0l-5-5m-7 14H4m0 0v-4m0 4l5-5m11 5h-4m4 0v-4m0 4l-5-5" />
            </svg>
          )}
        </button>
      )}
      </div>
    </div>
  );
}
