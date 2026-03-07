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

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.15;
  utterance.pitch = 0.85;
  utterance.lang = "hi-IN";

  // Prefer a male Hindi voice if available
  const voices = speechSynthesis.getVoices();
  const maleHindi = voices.find(
    (v) =>
      v.lang.startsWith("hi") &&
      (/male/i.test(v.name) || /purus/i.test(v.name) || /masculine/i.test(v.name))
  );
  const anyHindi = voices.find((v) => v.lang.startsWith("hi"));
  if (maleHindi) {
    utterance.voice = maleHindi;
  } else if (anyHindi) {
    utterance.voice = anyHindi;
    utterance.pitch = 0.7;
  }

  speechSynthesis.speak(utterance);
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
    <div className="flex h-dvh flex-col overflow-hidden">
      {/* Header */}
      <header className="flex-none border-b border-saffron-200/60 bg-saffron-50 px-4 py-3 text-center lg:py-2">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-maroon-500 lg:text-3xl">
          Dandvat Pranam
        </h1>
        <p className="text-xs text-maroon-500/50">
          Bow with devotion, let technology keep count
        </p>
      </header>

      {/* Main 3-column grid (stacks on mobile) */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-auto p-4 lg:grid-cols-[280px_1fr_300px] lg:overflow-hidden">

        {/* LEFT — Settings (always open on desktop, collapsible on mobile) */}
        <aside className="order-3 min-h-0 lg:order-1 lg:overflow-y-auto lg:pr-1">
          {/* Mobile toggle */}
          <div className="lg:hidden">
            <Settings
              settings={settings}
              onUpdate={setSettings}
              cameras={cameras}
              isOpen={settingsOpen}
              onToggle={() => setSettingsOpen((o) => !o)}
            />
          </div>
          {/* Desktop — always expanded, no close button */}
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

        {/* CENTER — Camera + Controls */}
        <main className="order-1 flex min-h-0 flex-col lg:order-2">
          <div className="flex-1">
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

          {/* Loading indicator */}
          {pose.isLoading && hasStarted && (
            <div className="mt-2 flex items-center justify-center gap-2 text-sm text-saffron-600">
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Loading pose detection model...
            </div>
          )}

          {/* Error */}
          {pose.error && (
            <div className="mt-2 rounded-xl bg-red-50 px-4 py-2 text-center text-sm text-red-600">
              {pose.error}
            </div>
          )}

          {/* Controls */}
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

        {/* RIGHT — Counter + History */}
        <aside className="order-2 flex min-h-0 flex-col gap-4 lg:order-3 lg:overflow-y-auto lg:pl-1">
          <Counter
            count={dandvat.count}
            elapsed={timer.elapsed}
            poseState={dandvat.state}
            goal={settings.goalPerDay}
          />

          {dailyCount > 0 && dailyCount !== dandvat.count && (
            <div className="text-center text-sm text-maroon-500/50">
              Today's total: <span className="font-bold">{dailyCount}</span>
            </div>
          )}

          <SessionHistory sessions={sessions} onClear={handleClearHistory} />
        </aside>
      </div>

      {/* Footer */}
      <footer className="flex-none border-t border-saffron-200/60 bg-saffron-50 py-1.5 text-center text-xs text-maroon-500/30">
        Jay Swaminarayan &middot; Dandvat Pranam Counter
      </footer>
    </div>
  );
}
