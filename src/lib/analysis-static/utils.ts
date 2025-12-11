import type { Landmark } from "@/lib/mediapipe/types";
import type { Severity } from "@/types/database";

export function calculateAngle(
  p1: Landmark,
  p2: Landmark,
  p3: Landmark
): number {
  const radians =
    Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p1.y - p2.y, p1.x - p2.x);
  let angle = Math.abs((radians * 180) / Math.PI);
  if (angle > 180) {
    angle = 360 - angle;
  }
  return angle;
}

export function calculateDistance(p1: Landmark, p2: Landmark): number {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

export function calculateMidpoint(p1: Landmark, p2: Landmark): Landmark {
  return {
    x: (p1.x + p2.x) / 2,
    y: (p1.y + p2.y) / 2,
    z: (p1.z + p2.z) / 2,
    visibility: Math.min(p1.visibility || 0, p2.visibility || 0),
  };
}

export function calculateVerticalAngle(p1: Landmark, p2: Landmark): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.atan2(dx, dy) * (180 / Math.PI);
}

export function calculateHorizontalTilt(p1: Landmark, p2: Landmark): number {
  const dy = p2.y - p1.y;
  const dx = p2.x - p1.x;
  return Math.atan2(dy, dx) * (180 / Math.PI);
}

export function getSeverityFromAngle(
  angle: number,
  thresholds: { mild: number; moderate: number; severe: number }
): Severity {
  const absAngle = Math.abs(angle);
  if (absAngle < thresholds.mild) return "normal";
  if (absAngle < thresholds.moderate) return "mild";
  if (absAngle < thresholds.severe) return "moderate";
  return "severe";
}

export function getScoreFromSeverity(severity: Severity): number {
  switch (severity) {
    case "normal":
      return 100;
    case "mild":
      return 75;
    case "moderate":
      return 50;
    case "severe":
      return 25;
    default:
      return 0;
  }
}

export function getSeverityColor(severity: Severity): string {
  switch (severity) {
    case "normal":
      return "#22c55e"; // green
    case "mild":
      return "#f59e0b"; // amber
    case "moderate":
      return "#f97316"; // orange
    case "severe":
      return "#ef4444"; // red
    default:
      return "#6b7280"; // gray
  }
}

export function isLandmarkVisible(landmark: Landmark, threshold = 0.5): boolean {
  return (landmark.visibility || 0) >= threshold;
}
