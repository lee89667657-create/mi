"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { PoseLandmarker } from "@mediapipe/tasks-vision";
import {
  initializePoseDetectorForVideo,
  detectPoseFromVideo,
} from "@/lib/mediapipe/pose-detector";
import { SquatAnalyzer, SquatAnalysisResult } from "@/lib/analysis-realtime/squat-analyzer";

interface UseSquatAnalysisReturn {
  isLoading: boolean;
  isAnalyzing: boolean;
  error: string | null;
  result: SquatAnalysisResult | null;
  startAnalysis: (videoElement: HTMLVideoElement) => void;
  stopAnalysis: () => void;
  resetAnalysis: () => void;
}

export function useSquatAnalysis(): UseSquatAnalysisReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SquatAnalysisResult | null>(null);

  const detectorRef = useRef<PoseLandmarker | null>(null);
  const analyzerRef = useRef<SquatAnalyzer>(new SquatAnalyzer());
  const animationFrameRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastTimeRef = useRef<number>(0);
  const FPS = 10;

  const initializeDetector = useCallback(async () => {
    if (detectorRef.current) return;

    setIsLoading(true);
    setError(null);

    try {
      detectorRef.current = await initializePoseDetectorForVideo();
    } catch (err) {
      console.error("Failed to initialize pose detector:", err);
      setError("포즈 감지기 초기화에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const analyzeFrame = useCallback((now: number) => {
    if (!detectorRef.current || !videoRef.current || !isAnalyzing) {
      return;
    }

    const video = videoRef.current;

    if (video.readyState < 2) {
      animationFrameRef.current = requestAnimationFrame(analyzeFrame);
      return;
    }

    // FPS limiting - only process at specified FPS
    if (now - lastTimeRef.current > 1000 / FPS) {
      try {
        const poseResult = detectPoseFromVideo(
          detectorRef.current,
          video,
          now
        );

        if (poseResult?.landmarks) {
          const analysisResult = analyzerRef.current.analyze(poseResult.landmarks);
          setResult(analysisResult);
        }

        lastTimeRef.current = now;
      } catch (err) {
        console.error("Frame analysis error:", err);
      }
    }

    animationFrameRef.current = requestAnimationFrame(analyzeFrame);
  }, [isAnalyzing]);

  const startAnalysis = useCallback(
    async (videoElement: HTMLVideoElement) => {
      videoRef.current = videoElement;

      if (!detectorRef.current) {
        await initializeDetector();
      }

      setIsAnalyzing(true);
      lastTimeRef.current = 0;
      animationFrameRef.current = requestAnimationFrame(analyzeFrame);
    },
    [initializeDetector, analyzeFrame]
  );

  const stopAnalysis = useCallback(() => {
    setIsAnalyzing(false);

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);

  const resetAnalysis = useCallback(() => {
    analyzerRef.current.reset();
    setResult(null);
  }, []);

  useEffect(() => {
    if (isAnalyzing) {
      animationFrameRef.current = requestAnimationFrame(analyzeFrame);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isAnalyzing, analyzeFrame]);

  useEffect(() => {
    return () => {
      stopAnalysis();
      if (detectorRef.current) {
        detectorRef.current.close();
        detectorRef.current = null;
      }
    };
  }, [stopAnalysis]);

  return {
    isLoading,
    isAnalyzing,
    error,
    result,
    startAnalysis,
    stopAnalysis,
    resetAnalysis,
  };
}
