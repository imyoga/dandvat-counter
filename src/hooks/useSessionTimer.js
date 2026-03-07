import { useState, useRef, useCallback, useEffect } from "react";

export default function useSessionTimer() {
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const accumulatedRef = useRef(0);

  const start = useCallback(() => {
    if (intervalRef.current) return;
    startTimeRef.current = performance.now();
    setIsRunning(true);

    intervalRef.current = setInterval(() => {
      const now = performance.now();
      setElapsed(
        accumulatedRef.current + (now - startTimeRef.current)
      );
    }, 200);
  }, []);

  const pause = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      accumulatedRef.current += performance.now() - startTimeRef.current;
      setIsRunning(false);
    }
  }, []);

  const reset = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    accumulatedRef.current = 0;
    startTimeRef.current = null;
    setElapsed(0);
    setIsRunning(false);
  }, []);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return { elapsed, isRunning, start, pause, reset };
}

export function formatTime(ms) {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}
