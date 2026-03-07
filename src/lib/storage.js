const SESSIONS_KEY = "dandvat_sessions";
const SETTINGS_KEY = "dandvat_settings";

export function loadSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSessions(sessions) {
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function addSession(session) {
  const sessions = loadSessions();
  sessions.unshift(session);
  if (sessions.length > 100) sessions.length = 100;
  saveSessions(sessions);
  return sessions;
}

export function clearSessions() {
  localStorage.removeItem(SESSIONS_KEY);
}

export function todayTotal() {
  const sessions = loadSessions();
  const today = new Date().toDateString();
  return sessions
    .filter((s) => new Date(s.date).toDateString() === today)
    .reduce((sum, s) => sum + s.count, 0);
}

const DEFAULT_SETTINGS = {
  audioEnabled: true,
  audioInterval: 1,
  goalPerDay: 108,
  showSkeleton: true,
  selectedCamera: "",
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
