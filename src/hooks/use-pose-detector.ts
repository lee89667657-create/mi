"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  initializePoseDetector,
  detectPoseFromImage,
  closePoseDetector,
} from "@/lib/mediapipe/pose-detector";
import type { PoseResult } from "@/lib/mediapipe/types";

interface UsePoseDetectorReturn {
  isLoading: boolean;
  error: string | null;
  detectPose: (
    imageElement: HTMLImageElement | HTMLCanvasElement
  ) => Promise<PoseResult | null>;
  cleanup: () => void;
}

export function usePoseDetector(): UsePoseDetectorReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isInitialized = useRef(false);

  const initialize = useCallback(async () => {
    if (isInitialized.current) return;

    setIsLoading(true);
    setError(null);

    try {
      await initializePoseDetector();
      isInitialized.current = true;
    } catch (err) {
      console.error("Failed to initialize pose detector:", err);
      setError("포즈 감지기 초기화에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const detectPose = useCallback(
    async (
      imageElement: HTMLImageElement | HTMLCanvasElement
    ): Promise<PoseResult | null> => {
      if (!isInitialized.current) {
        await initialize();
      }

      try {
        setIsLoading(true);
        const result = await detectPoseFromImage(imageElement);
        return result;
      } catch (err) {
        console.error("Pose detection error:", err);
        setError("포즈 감지에 실패했습니다.");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [initialize]
  );

  const cleanup = useCallback(() => {
    closePoseDetector();
    isInitialized.current = false;
  }, []);

  useEffect(() => {
    initialize();

    return () => {
      cleanup();
    };
  }, [initialize, cleanup]);

  return {
    isLoading,
    error,
    detectPose,
    cleanup,
  };
}
