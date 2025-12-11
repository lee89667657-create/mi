import type { Landmark } from "@/lib/mediapipe/types";
import { POSE_LANDMARKS } from "@/lib/mediapipe/types";
import type { PostureAnalysisResult, Severity } from "@/types/database";
import {
  calculateHorizontalTilt,
  calculateDistance,
  getSeverityFromAngle,
  getScoreFromSeverity,
  isLandmarkVisible,
  calculateMidpoint,
} from "./utils";

export function analyzeBackPosture(
  landmarks: Landmark[]
): PostureAnalysisResult[] {
  const results: PostureAnalysisResult[] = [];

  const leftShoulder = landmarks[POSE_LANDMARKS.LEFT_SHOULDER];
  const rightShoulder = landmarks[POSE_LANDMARKS.RIGHT_SHOULDER];
  const leftHip = landmarks[POSE_LANDMARKS.LEFT_HIP];
  const rightHip = landmarks[POSE_LANDMARKS.RIGHT_HIP];
  const nose = landmarks[POSE_LANDMARKS.NOSE];

  // 1. Spine Deviation Analysis (척추 측만)
  if (
    isLandmarkVisible(leftShoulder) &&
    isLandmarkVisible(rightShoulder) &&
    isLandmarkVisible(leftHip) &&
    isLandmarkVisible(rightHip)
  ) {
    const shoulderMid = calculateMidpoint(leftShoulder, rightShoulder);
    const hipMid = calculateMidpoint(leftHip, rightHip);

    // Calculate spine deviation from vertical line
    const spineDeviation = (shoulderMid.x - hipMid.x) * 100;
    const severity = getSeverityFromAngle(spineDeviation, {
      mild: 2,
      moderate: 4,
      severe: 6,
    });

    results.push({
      type: "spine_deviation",
      score: getScoreFromSeverity(severity),
      severity,
      angle: spineDeviation,
      description: getSpineDeviationDescription(severity, spineDeviation),
    });
  }

  // 2. Shoulder Rotation Analysis (어깨 회전/비대칭)
  if (isLandmarkVisible(leftShoulder) && isLandmarkVisible(rightShoulder)) {
    // Using Z coordinate to detect rotation
    const zDiff = (leftShoulder.z - rightShoulder.z) * 100;
    const severity = getSeverityFromAngle(zDiff, {
      mild: 3,
      moderate: 6,
      severe: 10,
    });

    results.push({
      type: "shoulder_rotation",
      score: getScoreFromSeverity(severity),
      severity,
      angle: zDiff,
      description: getShoulderRotationDescription(severity, zDiff),
    });
  }

  // 3. Hip Rotation Analysis (골반 회전)
  if (isLandmarkVisible(leftHip) && isLandmarkVisible(rightHip)) {
    const hipZDiff = (leftHip.z - rightHip.z) * 100;
    const severity = getSeverityFromAngle(hipZDiff, {
      mild: 3,
      moderate: 6,
      severe: 10,
    });

    results.push({
      type: "hip_rotation",
      score: getScoreFromSeverity(severity),
      severity,
      angle: hipZDiff,
      description: getHipRotationDescription(severity, hipZDiff),
    });
  }

  // 4. Shoulder-Hip Alignment (어깨-골반 정렬)
  if (
    isLandmarkVisible(leftShoulder) &&
    isLandmarkVisible(rightShoulder) &&
    isLandmarkVisible(leftHip) &&
    isLandmarkVisible(rightHip)
  ) {
    const shoulderTilt = calculateHorizontalTilt(leftShoulder, rightShoulder);
    const hipTilt = calculateHorizontalTilt(leftHip, rightHip);
    const alignmentDiff = shoulderTilt - hipTilt;

    const severity = getSeverityFromAngle(alignmentDiff, {
      mild: 3,
      moderate: 6,
      severe: 10,
    });

    results.push({
      type: "shoulder_hip_alignment",
      score: getScoreFromSeverity(severity),
      severity,
      angle: alignmentDiff,
      description: getAlignmentDescription(severity, alignmentDiff),
    });
  }

  // 5. Head Tilt (머리 기울기)
  if (
    isLandmarkVisible(nose) &&
    isLandmarkVisible(leftShoulder) &&
    isLandmarkVisible(rightShoulder)
  ) {
    const shoulderMid = calculateMidpoint(leftShoulder, rightShoulder);
    const headTilt = (nose.x - shoulderMid.x) * 100;

    const severity = getSeverityFromAngle(headTilt, {
      mild: 2,
      moderate: 4,
      severe: 6,
    });

    results.push({
      type: "head_tilt",
      score: getScoreFromSeverity(severity),
      severity,
      angle: headTilt,
      description: getHeadTiltDescription(severity, headTilt),
    });
  }

  return results;
}

function getSpineDeviationDescription(
  severity: Severity,
  deviation: number
): string {
  if (severity === "normal") {
    return "척추가 정중선에 잘 정렬되어 있습니다.";
  }

  const side = deviation > 0 ? "오른쪽" : "왼쪽";

  switch (severity) {
    case "mild":
      return `척추가 ${side}으로 약간 기울어져 있습니다. 코어 강화 운동이 도움됩니다.`;
    case "moderate":
      return `척추 측만 경향이 관찰됩니다 (${side} 방향). 전문가 평가를 권장합니다.`;
    case "severe":
      return `뚜렷한 척추 측만이 관찰됩니다. 전문의 상담을 권장합니다.`;
    default:
      return "";
  }
}

function getShoulderRotationDescription(
  severity: Severity,
  zDiff: number
): string {
  if (severity === "normal") {
    return "어깨가 균형있게 정렬되어 있습니다.";
  }

  const side = zDiff > 0 ? "왼쪽 어깨가 앞으로" : "오른쪽 어깨가 앞으로";

  switch (severity) {
    case "mild":
      return `${side} 약간 나와 있습니다. 어깨 스트레칭이 도움됩니다.`;
    case "moderate":
      return `어깨 회전이 눈에 띕니다 (${side}). 자세 교정 운동을 권장합니다.`;
    case "severe":
      return `심한 어깨 비대칭입니다. 전문가 상담을 권장합니다.`;
    default:
      return "";
  }
}

function getHipRotationDescription(severity: Severity, zDiff: number): string {
  if (severity === "normal") {
    return "골반이 균형있게 정렬되어 있습니다.";
  }

  const side = zDiff > 0 ? "왼쪽 골반이 앞으로" : "오른쪽 골반이 앞으로";

  switch (severity) {
    case "mild":
      return `${side} 약간 나와 있습니다. 골반 스트레칭이 도움됩니다.`;
    case "moderate":
      return `골반 회전이 눈에 띕니다 (${side}). 골반 교정 운동을 권장합니다.`;
    case "severe":
      return `심한 골반 비대칭입니다. 전문가 상담을 권장합니다.`;
    default:
      return "";
  }
}

function getAlignmentDescription(severity: Severity, diff: number): string {
  if (severity === "normal") {
    return "어깨와 골반이 잘 정렬되어 있습니다.";
  }

  switch (severity) {
    case "mild":
      return "어깨와 골반 사이 경미한 비정렬이 있습니다. 전신 스트레칭이 도움됩니다.";
    case "moderate":
      return "어깨-골반 정렬 불균형이 관찰됩니다. 교정 운동을 권장합니다.";
    case "severe":
      return "심한 어깨-골반 비정렬입니다. 전문가 상담을 권장합니다.";
    default:
      return "";
  }
}

function getHeadTiltDescription(severity: Severity, tilt: number): string {
  if (severity === "normal") {
    return "머리가 정중선에 잘 위치해 있습니다.";
  }

  const side = tilt > 0 ? "오른쪽" : "왼쪽";

  switch (severity) {
    case "mild":
      return `머리가 ${side}으로 약간 기울어져 있습니다. 목 스트레칭이 도움됩니다.`;
    case "moderate":
      return `머리 기울기가 눈에 띕니다 (${side}). 목 근력 강화 운동을 권장합니다.`;
    case "severe":
      return `심한 머리 기울기입니다. 전문가 상담을 권장합니다.`;
    default:
      return "";
  }
}
