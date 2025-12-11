import type { Landmark } from "@/lib/mediapipe/types";
import { POSE_LANDMARKS } from "@/lib/mediapipe/types";
import type { PostureAnalysisResult, Severity } from "@/types/database";
import {
  calculateHorizontalTilt,
  getSeverityFromAngle,
  getScoreFromSeverity,
  isLandmarkVisible,
} from "./utils";

export function analyzeFrontPosture(
  landmarks: Landmark[]
): PostureAnalysisResult[] {
  const results: PostureAnalysisResult[] = [];

  // Check landmark visibility
  const leftShoulder = landmarks[POSE_LANDMARKS.LEFT_SHOULDER];
  const rightShoulder = landmarks[POSE_LANDMARKS.RIGHT_SHOULDER];
  const leftHip = landmarks[POSE_LANDMARKS.LEFT_HIP];
  const rightHip = landmarks[POSE_LANDMARKS.RIGHT_HIP];
  const leftKnee = landmarks[POSE_LANDMARKS.LEFT_KNEE];
  const rightKnee = landmarks[POSE_LANDMARKS.RIGHT_KNEE];
  const leftAnkle = landmarks[POSE_LANDMARKS.LEFT_ANKLE];
  const rightAnkle = landmarks[POSE_LANDMARKS.RIGHT_ANKLE];

  // 1. Shoulder Level Analysis (어깨 수평)
  if (isLandmarkVisible(leftShoulder) && isLandmarkVisible(rightShoulder)) {
    const shoulderTilt = calculateHorizontalTilt(leftShoulder, rightShoulder);
    const severity = getSeverityFromAngle(shoulderTilt, {
      mild: 2,
      moderate: 4,
      severe: 6,
    });

    results.push({
      type: "shoulder_level",
      score: getScoreFromSeverity(severity),
      severity,
      angle: shoulderTilt,
      description: getShoulderDescription(severity, shoulderTilt),
    });
  }

  // 2. Pelvis Level Analysis (골반 수평)
  if (isLandmarkVisible(leftHip) && isLandmarkVisible(rightHip)) {
    const pelvisTilt = calculateHorizontalTilt(leftHip, rightHip);
    const severity = getSeverityFromAngle(pelvisTilt, {
      mild: 2,
      moderate: 4,
      severe: 6,
    });

    results.push({
      type: "pelvis_level",
      score: getScoreFromSeverity(severity),
      severity,
      angle: pelvisTilt,
      description: getPelvisDescription(severity, pelvisTilt),
    });
  }

  // 3. Trunk Alignment (몸통 정렬)
  if (
    isLandmarkVisible(leftShoulder) &&
    isLandmarkVisible(rightShoulder) &&
    isLandmarkVisible(leftHip) &&
    isLandmarkVisible(rightHip)
  ) {
    const shoulderMidX = (leftShoulder.x + rightShoulder.x) / 2;
    const hipMidX = (leftHip.x + rightHip.x) / 2;
    const deviation = (shoulderMidX - hipMidX) * 100; // Convert to percentage
    const severity = getSeverityFromAngle(deviation, {
      mild: 2,
      moderate: 4,
      severe: 6,
    });

    results.push({
      type: "trunk_alignment",
      score: getScoreFromSeverity(severity),
      severity,
      angle: deviation,
      description: getTrunkDescription(severity, deviation),
    });
  }

  // 4. Knee Alignment (무릎 정렬 - Valgus/Varus)
  if (
    isLandmarkVisible(leftHip) &&
    isLandmarkVisible(leftKnee) &&
    isLandmarkVisible(leftAnkle) &&
    isLandmarkVisible(rightHip) &&
    isLandmarkVisible(rightKnee) &&
    isLandmarkVisible(rightAnkle)
  ) {
    const leftKneeDeviation = calculateKneeDeviation(
      leftHip,
      leftKnee,
      leftAnkle
    );
    const rightKneeDeviation = calculateKneeDeviation(
      rightHip,
      rightKnee,
      rightAnkle
    );
    const avgDeviation = (leftKneeDeviation + rightKneeDeviation) / 2;

    const severity = getSeverityFromAngle(avgDeviation, {
      mild: 3,
      moderate: 6,
      severe: 10,
    });

    results.push({
      type: "knee_alignment",
      score: getScoreFromSeverity(severity),
      severity,
      angle: avgDeviation,
      description: getKneeDescription(severity, avgDeviation),
    });
  }

  return results;
}

function calculateKneeDeviation(
  hip: Landmark,
  knee: Landmark,
  ankle: Landmark
): number {
  // Calculate expected knee position (on line between hip and ankle)
  const expectedKneeX = (hip.x + ankle.x) / 2;
  const deviation = (knee.x - expectedKneeX) * 100;
  return deviation;
}

function getShoulderDescription(severity: Severity, angle: number): string {
  if (severity === "normal") {
    return "어깨가 수평으로 잘 정렬되어 있습니다.";
  }

  const side = angle > 0 ? "오른쪽" : "왼쪽";
  const degree = Math.abs(angle).toFixed(1);

  switch (severity) {
    case "mild":
      return `${side} 어깨가 약간 올라가 있습니다 (${degree}°). 가벼운 스트레칭이 도움될 수 있습니다.`;
    case "moderate":
      return `${side} 어깨가 눈에 띄게 올라가 있습니다 (${degree}°). 어깨 균형 운동을 권장합니다.`;
    case "severe":
      return `${side} 어깨가 상당히 올라가 있습니다 (${degree}°). 전문가 상담을 권장합니다.`;
    default:
      return "";
  }
}

function getPelvisDescription(severity: Severity, angle: number): string {
  if (severity === "normal") {
    return "골반이 수평으로 잘 정렬되어 있습니다.";
  }

  const side = angle > 0 ? "오른쪽" : "왼쪽";
  const degree = Math.abs(angle).toFixed(1);

  switch (severity) {
    case "mild":
      return `${side} 골반이 약간 올라가 있습니다 (${degree}°). 골반 스트레칭이 도움될 수 있습니다.`;
    case "moderate":
      return `${side} 골반이 눈에 띄게 올라가 있습니다 (${degree}°). 골반 교정 운동을 권장합니다.`;
    case "severe":
      return `${side} 골반이 상당히 기울어져 있습니다 (${degree}°). 전문가 상담을 권장합니다.`;
    default:
      return "";
  }
}

function getTrunkDescription(severity: Severity, deviation: number): string {
  if (severity === "normal") {
    return "상체가 골반 위에 잘 정렬되어 있습니다.";
  }

  const side = deviation > 0 ? "오른쪽" : "왼쪽";

  switch (severity) {
    case "mild":
      return `상체가 ${side}으로 약간 기울어져 있습니다. 코어 강화 운동이 도움될 수 있습니다.`;
    case "moderate":
      return `상체가 ${side}으로 눈에 띄게 기울어져 있습니다. 자세 교정 운동을 권장합니다.`;
    case "severe":
      return `상체가 ${side}으로 상당히 기울어져 있습니다. 전문가 상담을 권장합니다.`;
    default:
      return "";
  }
}

function getKneeDescription(severity: Severity, deviation: number): string {
  if (severity === "normal") {
    return "무릎이 잘 정렬되어 있습니다.";
  }

  const type = deviation > 0 ? "외반슬(X다리)" : "내반슬(O다리)";

  switch (severity) {
    case "mild":
      return `경미한 ${type} 경향이 있습니다. 하체 스트레칭이 도움될 수 있습니다.`;
    case "moderate":
      return `${type} 경향이 눈에 띕니다. 하체 균형 운동을 권장합니다.`;
    case "severe":
      return `뚜렷한 ${type}이 관찰됩니다. 전문가 상담을 권장합니다.`;
    default:
      return "";
  }
}
