"use client";

import { useRef, useEffect } from "react";
import type { Landmark } from "@/lib/mediapipe/types";
import { SKELETON_CONNECTIONS, POSE_LANDMARKS } from "@/lib/mediapipe/types";
import type { PostureAnalysisResult } from "@/types/database";
import { getSeverityColor } from "@/lib/analysis-static/utils";

interface SkeletonCanvasProps {
  imageUrl: string;
  landmarks: Landmark[];
  analysisResults?: PostureAnalysisResult[];
  width?: number;
  height?: number;
}

export function SkeletonCanvas({
  imageUrl,
  landmarks,
  analysisResults = [],
  width = 640,
  height = 480,
}: SkeletonCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Load and draw image
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageRef.current = img;

      // Set canvas size to match image aspect ratio
      const aspectRatio = img.width / img.height;
      let canvasWidth = width;
      let canvasHeight = height;

      if (aspectRatio > width / height) {
        canvasHeight = width / aspectRatio;
      } else {
        canvasWidth = height * aspectRatio;
      }

      canvas.width = canvasWidth;
      canvas.height = canvasHeight;

      // Draw image
      ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);

      // Draw skeleton
      drawSkeleton(ctx, landmarks, canvasWidth, canvasHeight, analysisResults);
    };
    img.src = imageUrl;
  }, [imageUrl, landmarks, analysisResults, width, height]);

  return (
    <canvas
      ref={canvasRef}
      className="max-w-full h-auto rounded-lg shadow-md"
    />
  );
}

function drawSkeleton(
  ctx: CanvasRenderingContext2D,
  landmarks: Landmark[],
  width: number,
  height: number,
  analysisResults: PostureAnalysisResult[]
) {
  // Get severity colors for different body parts
  const getColorForConnection = (start: number, end: number): string => {
    // Map connections to analysis types
    const shoulderLandmarks = [POSE_LANDMARKS.LEFT_SHOULDER, POSE_LANDMARKS.RIGHT_SHOULDER] as number[];
    const hipLandmarks = [POSE_LANDMARKS.LEFT_HIP, POSE_LANDMARKS.RIGHT_HIP] as number[];
    const kneeLandmarks = [POSE_LANDMARKS.LEFT_KNEE, POSE_LANDMARKS.RIGHT_KNEE] as number[];

    const isShoulder = shoulderLandmarks.includes(start) || shoulderLandmarks.includes(end);
    const isHip = hipLandmarks.includes(start) || hipLandmarks.includes(end);
    const isKnee = kneeLandmarks.includes(start) || kneeLandmarks.includes(end);

    // Find relevant analysis result
    for (const result of analysisResults) {
      if (isShoulder && result.type.includes("shoulder")) {
        return getSeverityColor(result.severity);
      }
      if (isHip && (result.type.includes("pelvis") || result.type.includes("hip"))) {
        return getSeverityColor(result.severity);
      }
      if (isKnee && result.type.includes("knee")) {
        return getSeverityColor(result.severity);
      }
    }

    return "#0ea5e9"; // Default color (rehab-primary)
  };

  // Draw connections (bones)
  SKELETON_CONNECTIONS.forEach(([startIdx, endIdx]) => {
    const start = landmarks[startIdx];
    const end = landmarks[endIdx];

    if (
      !start ||
      !end ||
      (start.visibility || 0) < 0.3 ||
      (end.visibility || 0) < 0.3
    ) {
      return;
    }

    const color = getColorForConnection(startIdx, endIdx);

    ctx.beginPath();
    ctx.moveTo(start.x * width, start.y * height);
    ctx.lineTo(end.x * width, end.y * height);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.stroke();
  });

  // Draw joints (landmarks)
  landmarks.forEach((landmark, index) => {
    if ((landmark.visibility || 0) < 0.3) return;

    const x = landmark.x * width;
    const y = landmark.y * height;

    // Determine joint color based on analysis
    let color = "#0ea5e9";
    const shoulderIdx = [POSE_LANDMARKS.LEFT_SHOULDER, POSE_LANDMARKS.RIGHT_SHOULDER] as number[];
    const hipIdx = [POSE_LANDMARKS.LEFT_HIP, POSE_LANDMARKS.RIGHT_HIP] as number[];
    const kneeIdx = [POSE_LANDMARKS.LEFT_KNEE, POSE_LANDMARKS.RIGHT_KNEE] as number[];

    for (const result of analysisResults) {
      if (result.severity !== "normal") {
        // Check if this landmark is relevant to the analysis
        if (
          (result.type.includes("shoulder") && shoulderIdx.includes(index)) ||
          (result.type.includes("hip") && hipIdx.includes(index)) ||
          (result.type.includes("knee") && kneeIdx.includes(index))
        ) {
          color = getSeverityColor(result.severity);
          break;
        }
      }
    }

    // Draw outer circle (white border)
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, 2 * Math.PI);
    ctx.fillStyle = "white";
    ctx.fill();

    // Draw inner circle (colored)
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  });
}
