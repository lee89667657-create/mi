"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Camera } from "lucide-react";
import { PoseLandmarker } from "@mediapipe/tasks-vision";
import { initializePoseDetectorForVideo, detectPoseFromVideo } from "@/lib/mediapipe/pose-detector";
import type { Landmark } from "@/lib/mediapipe/types";

interface AutoCaptureProps {
  type: "front" | "side" | "back";
  onCapture: (imageData: string, landmarks: Landmark[]) => void;
  guideOverlay?: React.ReactNode;
}

type CaptureState = "initializing" | "waiting" | "detecting" | "countdown" | "captured" | "error";

const STABILITY_THRESHOLD = 0.02; // Maximum movement to be considered stable
const STABILITY_FRAMES = 10; // Number of stable frames required
const COUNTDOWN_SECONDS = 3;
const FPS = 10;

export function AutoCapture({ type, onCapture, guideOverlay }: AutoCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectorRef = useRef<PoseLandmarker | null>(null);
  const lastTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);
  const previousLandmarksRef = useRef<Landmark[] | null>(null);
  const stableFrameCountRef = useRef<number>(0);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [captureState, setCaptureState] = useState<CaptureState>("initializing");
  const [countdown, setCountdown] = useState<number>(COUNTDOWN_SECONDS);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("카메라 초기화 중...");
  const [currentLandmarks, setCurrentLandmarks] = useState<Landmark[] | null>(null);

  // Initialize camera
  const startCamera = useCallback(async () => {
    try {
      setError(null);
      setCaptureState("initializing");
      setStatusMessage("카메라 초기화 중...");

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
        audio: false,
      });

      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }

      // Initialize pose detector
      setStatusMessage("AI 모델 로딩 중...");
      detectorRef.current = await initializePoseDetectorForVideo();

      setCaptureState("waiting");
      setStatusMessage("전신이 보이도록 서주세요");
    } catch (err) {
      console.error("Camera error:", err);
      setError("카메라에 접근할 수 없습니다. 브라우저 설정에서 카메라 권한을 허용해주세요.");
      setCaptureState("error");
    }
  }, []);

  // Calculate landmark movement
  const calculateMovement = useCallback((current: Landmark[], previous: Landmark[]): number => {
    let totalMovement = 0;
    let validPoints = 0;

    for (let i = 0; i < current.length; i++) {
      if ((current[i].visibility || 0) > 0.5 && (previous[i].visibility || 0) > 0.5) {
        const dx = current[i].x - previous[i].x;
        const dy = current[i].y - previous[i].y;
        totalMovement += Math.sqrt(dx * dx + dy * dy);
        validPoints++;
      }
    }

    return validPoints > 0 ? totalMovement / validPoints : 1;
  }, []);

  // Check if pose is valid for the capture type
  const isPoseValid = useCallback((landmarks: Landmark[]): boolean => {
    // Check key landmarks visibility
    const keyIndices = {
      front: [11, 12, 23, 24, 25, 26], // shoulders, hips, knees
      side: [11, 23, 25, 27], // shoulder, hip, knee, ankle (one side)
      back: [11, 12, 23, 24], // shoulders, hips
    };

    const indices = keyIndices[type];
    let visibleCount = 0;

    for (const idx of indices) {
      if (landmarks[idx] && (landmarks[idx].visibility || 0) > 0.5) {
        visibleCount++;
      }
    }

    return visibleCount >= indices.length * 0.7;
  }, [type]);

  // Capture image
  const captureImage = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !currentLandmarks) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Flip horizontally for selfie mode
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL("image/jpeg", 0.9);
    setCaptureState("captured");
    onCapture(imageData, currentLandmarks);
  }, [currentLandmarks, onCapture]);

  // Main detection loop
  const detectLoop = useCallback((now: number) => {
    if (!detectorRef.current || !videoRef.current || captureState === "captured" || captureState === "error") {
      return;
    }

    const video = videoRef.current;

    if (video.readyState < 2) {
      animationFrameRef.current = requestAnimationFrame(detectLoop);
      return;
    }

    // FPS limiting
    if (now - lastTimeRef.current > 1000 / FPS) {
      try {
        const result = detectPoseFromVideo(detectorRef.current, video, now);

        if (result?.landmarks) {
          setCurrentLandmarks(result.landmarks);

          if (captureState === "waiting" || captureState === "detecting") {
            if (isPoseValid(result.landmarks)) {
              setCaptureState("detecting");
              setStatusMessage("자세를 유지하세요...");

              if (previousLandmarksRef.current) {
                const movement = calculateMovement(result.landmarks, previousLandmarksRef.current);

                if (movement < STABILITY_THRESHOLD) {
                  stableFrameCountRef.current++;

                  if (stableFrameCountRef.current >= STABILITY_FRAMES) {
                    // Start countdown
                    setCaptureState("countdown");
                    setStatusMessage("촬영 준비!");
                  }
                } else {
                  stableFrameCountRef.current = Math.max(0, stableFrameCountRef.current - 2);
                }
              }

              previousLandmarksRef.current = result.landmarks;
            } else {
              setCaptureState("waiting");
              setStatusMessage("전신이 보이도록 서주세요");
              stableFrameCountRef.current = 0;
            }
          }
        } else {
          setCaptureState("waiting");
          setStatusMessage("전신이 보이도록 서주세요");
          stableFrameCountRef.current = 0;
        }

        lastTimeRef.current = now;
      } catch (err) {
        console.error("Detection error:", err);
      }
    }

    animationFrameRef.current = requestAnimationFrame(detectLoop);
  }, [captureState, isPoseValid, calculateMovement]);

  // Handle countdown
  useEffect(() => {
    if (captureState !== "countdown") return;

    if (countdown <= 0) {
      captureImage();
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [captureState, countdown, captureImage]);

  // Start detection loop
  useEffect(() => {
    if (captureState === "waiting" || captureState === "detecting") {
      animationFrameRef.current = requestAnimationFrame(detectLoop);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [captureState, detectLoop]);

  // Initialize on mount
  useEffect(() => {
    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (detectorRef.current) {
        detectorRef.current.close();
      }
    };
  }, []);

  const getTypeLabel = () => {
    switch (type) {
      case "front": return "정면";
      case "side": return "측면";
      case "back": return "후면";
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto overflow-hidden">
      <div className="p-4 border-b">
        <h2 className="text-xl font-semibold">{getTypeLabel()} 자세 촬영</h2>
        <p className="text-sm text-muted-foreground mt-1">
          카메라에서 1.5~2m 떨어져서 전신이 보이도록 서세요
        </p>
      </div>

      <div className="relative aspect-[4/3] bg-black">
        {error ? (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <Alert variant="destructive" className="max-w-md">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-contain scale-x-[-1]"
            />

            {/* Guide overlay */}
            {guideOverlay && captureState !== "captured" && (
              <div className="absolute inset-0 pointer-events-none">
                {guideOverlay}
              </div>
            )}

            {/* Status overlay */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Top status bar */}
              <div className="absolute top-4 left-4 right-4">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium
                  ${captureState === "detecting" ? "bg-rehab-warning text-black" :
                    captureState === "countdown" ? "bg-rehab-success text-white" :
                    "bg-black/70 text-white"}`}>
                  {captureState === "initializing" && (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      {statusMessage}
                    </>
                  )}
                  {(captureState === "waiting" || captureState === "detecting") && (
                    <>
                      <Camera className="w-4 h-4" />
                      {statusMessage}
                    </>
                  )}
                  {captureState === "countdown" && (
                    <>
                      <Camera className="w-4 h-4" />
                      촬영 준비!
                    </>
                  )}
                </div>
              </div>

              {/* Countdown overlay */}
              {captureState === "countdown" && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-32 rounded-full bg-rehab-primary/90 flex items-center justify-center animate-pulse">
                    <span className="text-6xl font-bold text-white">
                      {countdown > 0 ? countdown : "📸"}
                    </span>
                  </div>
                </div>
              )}

              {/* Stability progress */}
              {captureState === "detecting" && (
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="bg-black/70 rounded-lg p-3">
                    <div className="flex justify-between text-white text-sm mb-1">
                      <span>자세 안정화</span>
                      <span>{Math.min(100, Math.round((stableFrameCountRef.current / STABILITY_FRAMES) * 100))}%</span>
                    </div>
                    <div className="h-2 bg-white/30 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-rehab-success transition-all duration-300"
                        style={{ width: `${Math.min(100, (stableFrameCountRef.current / STABILITY_FRAMES) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <div className="p-4 bg-muted/50">
        <div className="text-sm text-muted-foreground">
          <p className="font-medium mb-2">촬영 안내</p>
          <ul className="space-y-1">
            <li>• 밝은 조명 아래에서 촬영하세요</li>
            <li>• 자세를 유지하면 자동으로 촬영됩니다</li>
            <li>• 움직이지 않고 3초간 유지해주세요</li>
          </ul>
        </div>
      </div>
    </Card>
  );
}
