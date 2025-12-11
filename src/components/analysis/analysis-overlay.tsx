"use client";

import type { PostureAnalysisResult, Severity } from "@/types/database";
import { getSeverityColor } from "@/lib/analysis-static/utils";

interface AnalysisOverlayProps {
  results: PostureAnalysisResult[];
  viewType: "front" | "side" | "back";
}

export function AnalysisOverlay({ results, viewType }: AnalysisOverlayProps) {
  // Position markers based on view type and analysis results
  const getMarkerPosition = (type: string): { x: number; y: number } | null => {
    const positions: Record<string, Record<string, { x: number; y: number }>> = {
      front: {
        shoulder_level: { x: 50, y: 25 },
        pelvis_level: { x: 50, y: 50 },
        trunk_alignment: { x: 50, y: 40 },
        knee_alignment: { x: 50, y: 75 },
      },
      side: {
        forward_head: { x: 50, y: 15 },
        rounded_shoulder: { x: 45, y: 28 },
        anterior_pelvic_tilt: { x: 50, y: 50 },
        posterior_pelvic_tilt: { x: 50, y: 50 },
        pelvic_tilt: { x: 50, y: 50 },
        kyphosis: { x: 45, y: 35 },
        lordosis: { x: 55, y: 45 },
        normal_spine: { x: 50, y: 40 },
        knee_hyperextension: { x: 50, y: 70 },
      },
      back: {
        spine_deviation: { x: 50, y: 40 },
        shoulder_rotation: { x: 50, y: 25 },
        hip_rotation: { x: 50, y: 55 },
        shoulder_hip_alignment: { x: 50, y: 45 },
        head_tilt: { x: 50, y: 12 },
      },
    };

    return positions[viewType]?.[type] || null;
  };

  const getSeverityLabel = (severity: Severity): string => {
    switch (severity) {
      case "normal":
        return "정상";
      case "mild":
        return "경미";
      case "moderate":
        return "중등도";
      case "severe":
        return "심각";
    }
  };

  const issueResults = results.filter((r) => r.severity !== "normal");

  return (
    <svg
      viewBox="0 0 100 100"
      className="absolute inset-0 w-full h-full pointer-events-none"
      preserveAspectRatio="xMidYMid meet"
    >
      {issueResults.map((result, index) => {
        const position = getMarkerPosition(result.type);
        if (!position) return null;

        const color = getSeverityColor(result.severity);

        return (
          <g key={index}>
            {/* Pulsing circle indicator */}
            <circle
              cx={position.x}
              cy={position.y}
              r="3"
              fill={color}
              className="animate-pulse"
            />

            {/* Outer ring */}
            <circle
              cx={position.x}
              cy={position.y}
              r="4.5"
              fill="none"
              stroke={color}
              strokeWidth="0.5"
              opacity="0.6"
            />

            {/* Label line */}
            <line
              x1={position.x + 4}
              y1={position.y}
              x2={position.x + 12}
              y2={position.y - 3}
              stroke={color}
              strokeWidth="0.3"
            />

            {/* Label background */}
            <rect
              x={position.x + 12}
              y={position.y - 6}
              width="20"
              height="5"
              rx="1"
              fill={color}
              opacity="0.9"
            />

            {/* Label text */}
            <text
              x={position.x + 22}
              y={position.y - 2.5}
              textAnchor="middle"
              fill="white"
              fontSize="2.5"
              fontWeight="500"
            >
              {getSeverityLabel(result.severity)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
