import { useState, useEffect, useCallback, useRef } from "react";
import Camera from "./components/Camera";
import Counter from "./components/Counter";
import Controls from "./components/Controls";
import SessionHistory from "./components/SessionHistory";
import Settings from "./components/Settings";
import usePoseDetection from "./hooks/usePoseDetection";
import useDandvatState from "./hooks/useDandvatState";
import useSessionTimer from "./hooks/useSessionTimer";
import {
  loadSessions,
  addSession,
  clearSessions,
  todayTotal,
  loadSettings,
  saveSettings,
} from "./lib/storage";

// Module-level audio singletons (survives re-renders; iOS AudioContext must be created from user gesture)
let audioCtx = null;
let cachedVoices = [];

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  const loadVoices = () => { cachedVoices = speechSynthesis.getVoices(); };
  speechSynthesis.addEventListener("voiceschanged", loadVoices);
  loadVoices(); // sync grab for Chrome/desktop where voices are immediately available
}

function unlockAudio() {
  if (!audioCtx) {
    const AudioCtxClass = window.AudioContext || window["webkitAudioContext"];
    audioCtx = new AudioCtxClass();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function playChime() {
  if (!audioCtx || audioCtx.state !== "running") return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.type = "sine";
  osc.frequency.setValueAtTime(528, now);
  gain.gain.setValueAtTime(0.35, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
  osc.start(now);
  osc.stop(now + 0.3);
}

function speak(text) {
  if ("speechSynthesis" in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.15;
    utterance.pitch = 0.85;
    utterance.lang = "hi-IN";

    // Prefer a male Hindi voice if available (using pre-cached voices)
    const maleHindi = cachedVoices.find(
      (v) =>
        v.lang.startsWith("hi") &&
        (/male/i.test(v.name) || /purus/i.test(v.name) || /masculine/i.test(v.name))
    );
    const anyHindi = cachedVoices.find((v) => v.lang.startsWith("hi"));

    if (maleHindi) {
      utterance.voice = maleHindi;
    } else if (anyHindi) {
      utterance.voice = anyHindi;
      utterance.pitch = 0.7;
    } else {
      // No Hindi voice found (common on iOS) — fall back to chime
      playChime();
      return;
    }

    // Guard against iOS silent failure: speak() accepted but never plays
    let fallbackTimer = setTimeout(() => {
      speechSynthesis.cancel();
      playChime();
    }, 1000);

    utterance.onstart = () => clearTimeout(fallbackTimer);
    utterance.onerror = () => { clearTimeout(fallbackTimer); playChime(); };

    speechSynthesis.cancel(); // clear any stalled queue (critical on iOS)
    speechSynthesis.speak(utterance);
    return;
  }

  playChime();
}

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [sessions, setSessions] = useState(loadSessions);
  const [cameras, setCameras] = useState([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const pose = usePoseDetection();
  const dandvat = useDandvatState();
  const timer = useSessionTimer();

  const prevCountRef = useRef(0);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Process pose landmarks on each frame
  useEffect(() => {
    if (pose.isDetecting && pose.landmarks && timer.isRunning) {
      dandvat.processPose(pose.landmarks);
    }
  }, [pose.landmarks, pose.isDetecting, timer.isRunning, dandvat.processPose]);

  // Audio feedback when count changes
  useEffect(() => {
    if (dandvat.count > prevCountRef.current) {
      const s = settingsRef.current;
      if (s.audioEnabled && dandvat.count % s.audioInterval === 0) {
        speak("Swaminarayan");
      }
    }
    prevCountRef.current = dandvat.count;
  }, [dandvat.count]);

  // Enumerate cameras (re-run after hasStarted so labels are available post-permission)
  useEffect(() => {
    async function listCameras() {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        setCameras(devices.filter((d) => d.kind === "videoinput"));
      } catch {
        /* ignore */
      }
    }
    listCameras();
  }, [hasStarted]);

  // Persist settings
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const handleStart = useCallback(async () => {
    unlockAudio(); // unlock iOS AudioContext from user gesture
    if (!hasStarted) {
      await pose.initModel();
      await pose.startCamera(settings.selectedCamera);
      pose.startDetection();
      setHasStarted(true);
    } else {
      pose.startDetection();
    }
    timer.start();
  }, [hasStarted, pose, timer, settings.selectedCamera]);

  const handlePause = useCallback(() => {
    pose.stopDetection();
    timer.pause();
  }, [pose, timer]);

  const handleReset = useCallback(() => {
    pose.stopDetection();
    timer.pause();

    if (dandvat.count > 0) {
      const session = {
        count: dandvat.count,
        duration: timer.elapsed,
        date: new Date().toISOString(),
      };
      const updated = addSession(session);
      setSessions(updated);
    }

    dandvat.resetCount();
    timer.reset();
  }, [pose, timer, dandvat]);

  const handleCameraChange = useCallback(
    async (deviceId) => {
      setSettings((prev) => ({ ...prev, selectedCamera: deviceId }));
      if (hasStarted) {
        pose.stopDetection();
        await pose.startCamera(deviceId);
        pose.startDetection();
      }
    },
    [hasStarted, pose]
  );

  const handleClearHistory = useCallback(() => {
    clearSessions();
    setSessions([]);
  }, []);

  const dailyCount = todayTotal() + dandvat.count;

  return (
    <div className="flex min-h-dvh flex-col md:h-dvh md:overflow-hidden">

      {/* Header */}
      <header className="flex-none border-b border-saffron-200/60 bg-saffron-50 px-4 py-3 text-center lg:py-2">
        <h1 className="font-display text-xl font-extrabold tracking-tight text-maroon-500 md:text-2xl lg:text-3xl">
          Dandvat Pranam
        </h1>
        <p className="mt-0.5 text-[11px] text-maroon-500/50 md:text-xs">
          Bow with devotion, let technology keep count
        </p>
      </header>

      {/*
        Single unified grid:
        - Mobile:  1 column, natural scroll, stacked top-to-bottom
        - Tablet:  2 columns (camera | counter), settings below
        - Desktop: 3 columns (settings | camera | counter+history), viewport-fit
      */}
      <div className="flex-1 overflow-y-auto p-4 md:min-h-0 lg:overflow-hidden">
        <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-4
                        md:h-full md:grid-cols-[1fr_280px] md:grid-rows-[auto_1fr]
                        lg:grid-cols-[260px_1fr_280px] lg:grid-rows-[1fr]">

          {/* SETTINGS — last on mobile, bottom-left on tablet, left col on desktop */}
          <aside className="order-last
                            md:order-3 md:col-span-1
                            lg:order-1 lg:row-span-1 lg:overflow-y-auto lg:pr-1">
            <div className="lg:hidden">
              <Settings
                settings={settings}
                onUpdate={setSettings}
                cameras={cameras}
                isOpen={settingsOpen}
                onToggle={() => setSettingsOpen((o) => !o)}
              />
            </div>
            <div className="hidden lg:block">
              <Settings
                settings={settings}
                onUpdate={setSettings}
                cameras={cameras}
                isOpen={true}
                onToggle={() => {}}
                closable={false}
              />
            </div>
          </aside>

          {/* CAMERA + CONTROLS — first on mobile, center on tablet/desktop */}
          <main className="order-1 flex min-h-0 flex-col
                           md:order-1 md:col-span-1
                           lg:order-2">
            <div className="md:flex-1">
              <Camera
                videoRef={pose.videoRef}
                canvasRef={pose.canvasRef}
                showSkeleton={settings.showSkeleton}
                isDetecting={pose.isDetecting}
                landmarks={pose.landmarks}
                hasStarted={hasStarted}
                cameraLabel={pose.activeCameraLabel}
                cameras={cameras}
                selectedCamera={settings.selectedCamera}
                onCameraChange={handleCameraChange}
              />
            </div>

            {pose.isLoading && hasStarted && (
              <div className="mt-2 flex items-center justify-center gap-2 text-xs text-saffron-600 md:text-sm">
                <svg className="h-3.5 w-3.5 animate-spin md:h-4 md:w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Loading pose detection model...
              </div>
            )}

            {pose.error && (
              <div className="mt-2 rounded-lg bg-red-50 px-3 py-1.5 text-center text-xs text-red-600 md:rounded-xl md:px-4 md:py-2 md:text-sm">
                {pose.error}
              </div>
            )}

            <div className="mt-3 flex-none">
              <Controls
                isRunning={timer.isRunning}
                hasStarted={hasStarted}
                onStart={handleStart}
                onPause={handlePause}
                onReset={handleReset}
                disabled={pose.isLoading && hasStarted}
              />
            </div>
          </main>

          {/* COUNTER + HISTORY — second on mobile, right col on tablet/desktop */}
          <aside className="order-2 flex min-h-0 flex-col gap-3
                            md:order-2 md:row-span-2 md:overflow-y-auto
                            lg:order-3 lg:row-span-1 lg:pl-1">
            <Counter
              count={dandvat.count}
              elapsed={timer.elapsed}
              poseState={dandvat.state}
              goal={settings.goalPerDay}
            />

            {dailyCount > 0 && dailyCount !== dandvat.count && (
              <div className="text-center text-xs text-maroon-500/50 md:text-sm">
                Today's total: <span className="font-bold">{dailyCount}</span>
              </div>
            )}

            <SessionHistory sessions={sessions} onClear={handleClearHistory} />
          </aside>
        </div>
      </div>

      {/* Footer */}
      <footer className="flex-none border-t border-saffron-200/60 bg-saffron-50 py-1.5 text-center text-[10px] text-maroon-500/30 md:text-xs">
        Jay Swaminarayan &middot; Dandvat Pranam Counter
      </footer>
    </div>
  );
}
