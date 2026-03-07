import { useRef, useState, useCallback, useEffect } from "react";
import { PoseLandmarker, FilesetResolver, DrawingUtils } from "@mediapipe/tasks-vision";

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
const WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm";

export default function usePoseDetection() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [landmarks, setLandmarks] = useState(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [activeCameraLabel, setActiveCameraLabel] = useState("");

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(-1);
  const detectingRef = useRef(false);

  const initModel = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const vision = await FilesetResolver.forVisionTasks(WASM_URL);
      const landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
        runningMode: "VIDEO",
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      landmarkerRef.current = landmarker;
      setIsLoading(false);
    } catch (e) {
      console.error("Failed to init PoseLandmarker:", e);
      setError("Failed to load pose detection model. Please refresh.");
      setIsLoading(false);
    }
  }, []);

  const startCamera = useCallback(async (deviceId) => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }

      const videoConstraints = {
        width: { ideal: 1280 },
        height: { ideal: 720 },
      };
      if (deviceId) {
        videoConstraints.deviceId = { exact: deviceId };
      } else {
        videoConstraints.facingMode = "user";
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: false,
      });
      streamRef.current = stream;

      // Resolve the active camera's label from the track
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        const trackSettings = videoTrack.getSettings();
        const devices = await navigator.mediaDevices.enumerateDevices();
        const match = devices.find(
          (d) => d.kind === "videoinput" && d.deviceId === trackSettings.deviceId
        );
        setActiveCameraLabel(
          match?.label || videoTrack.label || "Unknown camera"
        );
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await new Promise((resolve) => {
          videoRef.current.onloadeddata = resolve;
        });
      }
    } catch (e) {
      console.error("Camera error:", e);
      setError("Cannot access camera. Please allow camera permission.");
    }
  }, []);

  const drawSkeleton = useCallback((poseLandmarks, canvas, video) => {
    const ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!poseLandmarks || poseLandmarks.length === 0) return;

    const drawingUtils = new DrawingUtils(ctx);
    for (const lm of poseLandmarks) {
      drawingUtils.drawLandmarks(lm, {
        radius: 3,
        color: "#FF9933",
        fillColor: "#FF993380",
      });
      drawingUtils.drawConnectors(lm, PoseLandmarker.POSE_CONNECTIONS, {
        color: "#80002080",
        lineWidth: 2,
      });
    }
  }, []);

  const startDetection = useCallback(() => {
    detectingRef.current = true;
    setIsDetecting(true);
    lastTimeRef.current = -1;

    const detect = () => {
      if (!detectingRef.current) return;

      const video = videoRef.current;
      const landmarker = landmarkerRef.current;

      if (video && landmarker && video.readyState >= 2) {
        const now = performance.now();
        if (now !== lastTimeRef.current) {
          lastTimeRef.current = now;
          try {
            const result = landmarker.detectForVideo(video, now);
            if (result.landmarks && result.landmarks.length > 0) {
              setLandmarks(result.landmarks[0]);
            } else {
              setLandmarks(null);
            }

            if (canvasRef.current) {
              drawSkeleton(result.landmarks, canvasRef.current, video);
            }
          } catch {
            // frame skip on occasional detection failure
          }
        }
      }

      rafRef.current = requestAnimationFrame(detect);
    };

    rafRef.current = requestAnimationFrame(detect);
  }, [drawSkeleton]);

  const stopDetection = useCallback(() => {
    detectingRef.current = false;
    setIsDetecting(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    stopDetection();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, [stopDetection]);

  useEffect(() => {
    return () => {
      stopCamera();
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
      }
    };
  }, [stopCamera]);

  return {
    videoRef,
    canvasRef,
    landmarks,
    isLoading,
    error,
    isDetecting,
    activeCameraLabel,
    initModel,
    startCamera,
    startDetection,
    stopDetection,
    stopCamera,
  };
}
