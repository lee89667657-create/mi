import type { Landmark } from "@/lib/mediapipe/types";
import { POSE_LANDMARKS } from "@/lib/mediapipe/types";
import type { PostureAnalysisResult, Severity } from "@/types/database";
import {
  calculateAngle,
  calculateVerticalAngle,
  getSeverityFromAngle,
  getScoreFromSeverity,
  isLandmarkVisible,
} from "./utils";

export function analyzeSidePosture(
  landmarks: Landmark[]
): PostureAnalysisResult[] {
  const results: PostureAnalysisResult[] = [];

  const ear =
    landmarks[POSE_LANDMARKS.LEFT_EAR] || landmarks[POSE_LANDMARKS.RIGHT_EAR];
  const shoulder =
    landmarks[POSE_LANDMARKS.LEFT_SHOULDER] ||
    landmarks[POSE_LANDMARKS.RIGHT_SHOULDER];
  const hip =
    landmarks[POSE_LANDMARKS.LEFT_HIP] || landmarks[POSE_LANDMARKS.RIGHT_HIP];
  const knee =
    landmarks[POSE_LANDMARKS.LEFT_KNEE] || landmarks[POSE_LANDMARKS.RIGHT_KNEE];
  const ankle =
    landmarks[POSE_LANDMARKS.LEFT_ANKLE] ||
    landmarks[POSE_LANDMARKS.RIGHT_ANKLE];

  // 1. Forward Head Posture (FHP) Analysis
  if (isLandmarkVisible(ear) && isLandmarkVisible(shoulder)) {
    // Calculate horizontal displacement of ear relative to shoulder
    const fhpAngle = (ear.x - shoulder.x) * 100; // Positive = forward
    const severity = getSeverityFromAngle(fhpAngle, {
      mild: 3,
      moderate: 6,
      severe: 10,
    });

    results.push({
      type: "forward_head",
      score: getScoreFromSeverity(severity),
      severity,
      angle: fhpAngle,
      description: getFHPDescription(severity, fhpAngle),
    });
  }

  // 2. Rounded Shoulders Analysis
  if (isLandmarkVisible(shoulder) && isLandmarkVisible(hip)) {
    // Calculate shoulder position relative to hip
    const shoulderForward = (shoulder.x - hip.x) * 100;
    const severity = getSeverityFromAngle(shoulderForward, {
      mild: 2,
      moderate: 5,
      severe: 8,
    });

    results.push({
      type: "rounded_shoulder",
      score: getScoreFromSeverity(severity),
      severity,
      angle: shoulderForward,
      description: getRoundedShoulderDescription(severity),
    });
  }

  // 3. Pelvic Tilt Analysis (Anterior/Posterior)
  if (
    isLandmarkVisible(shoulder) &&
    isLandmarkVisible(hip) &&
    isLandmarkVisible(knee)
  ) {
    const hipAngle = calculateAngle(shoulder, hip, knee);
    const pelvicTilt = hipAngle - 180; // Deviation from neutral

    let severity: Severity = "normal";
    let type = "pelvic_tilt";

    if (Math.abs(pelvicTilt) < 5) {
      severity = "normal";
    } else if (pelvicTilt > 0) {
      // Anterior pelvic tilt
      severity = getSeverityFromAngle(pelvicTilt, {
        mild: 10,
        moderate: 15,
        severe: 20,
      });
      type = "anterior_pelvic_tilt";
    } else {
      // Posterior pelvic tilt
      severity = getSeverityFromAngle(pelvicTilt, {
        mild: 10,
        moderate: 15,
        severe: 20,
      });
      type = "posterior_pelvic_tilt";
    }

    results.push({
      type,
      score: getScoreFromSeverity(severity),
      severity,
      angle: pelvicTilt,
      description: getPelvicTiltDescription(severity, pelvicTilt),
    });
  }

  // 4. Spinal Curvature Analysis
  if (
    isLandmarkVisible(ear) &&
    isLandmarkVisible(shoulder) &&
    isLandmarkVisible(hip)
  ) {
    // Simplified spine curvature check
    const upperSpineAngle = calculateVerticalAngle(ear, shoulder);
    const lowerSpineAngle = calculateVerticalAngle(shoulder, hip);
    const curvatureDiff = upperSpineAngle - lowerSpineAngle;

    const severity = getSeverityFromAngle(curvatureDiff, {
      mild: 5,
      moderate: 10,
      severe: 15,
    });

    let spineType = "normal_spine";
    if (curvatureDiff > 5) {
      spineType = "kyphosis";
    } else if (curvatureDiff < -5) {
      spineType = "lordosis";
    }

    results.push({
      type: spineType,
      score: getScoreFromSeverity(severity),
      severity,
      angle: curvatureDiff,
      description: getSpineDescription(severity, curvatureDiff),
    });
  }

  // 5. Knee Hyperextension Analysis
  if (
    isLandmarkVisible(hip) &&
    isLandmarkVisible(knee) &&
    isLandmarkVisible(ankle)
  ) {
    const kneeAngle = calculateAngle(hip, knee, ankle);
    const hyperextension = kneeAngle - 180;

    const severity = getSeverityFromAngle(hyperextension, {
      mild: 5,
      moderate: 10,
      severe: 15,
    });

    results.push({
      type: "knee_hyperextension",
      score: getScoreFromSeverity(severity),
      severity,
      angle: hyperextension,
      description: getKneeHyperextensionDescription(severity, hyperextension),
    });
  }

  return results;
}

function getFHPDescription(severity: Severity, angle: number): string {
  if (severity === "normal") {
    return "머리가 어깨 위에 잘 정렬되어 있습니다.";
  }

  switch (severity) {
    case "mild":
      return "경미한 거북목 경향이 있습니다. 목 스트레칭과 자세 교정이 도움됩니다.";
    case "moderate":
      return "거북목이 눈에 띕니다. 적극적인 목 강화 운동과 자세 개선이 필요합니다.";
    case "severe":
      return "심한 거북목입니다. 전문가 상담과 체계적인 교정 프로그램을 권장합니다.";
    default:
      return "";
  }
}

function getRoundedShoulderDescription(severity: Severity): string {
  if (severity === "normal") {
    return "어깨 위치가 정상 범위입니다.";
  }

  switch (severity) {
    case "mild":
      return "어깨가 약간 앞으로 말려 있습니다. 가슴 스트레칭과 등 강화 운동이 도움됩니다.";
    case "moderate":
      return "둥근 어깨(라운드 숄더)가 관찰됩니다. 흉추 가동성 운동과 자세 교정이 필요합니다.";
    case "severe":
      return "심한 둥근 어깨입니다. 전문가 상담을 권장합니다.";
    default:
      return "";
  }
}

function getPelvicTiltDescription(severity: Severity, angle: number): string {
  if (severity === "normal") {
    return "골반이 중립 위치에 있습니다.";
  }

  const type = angle > 0 ? "전방 경사 (배 나온 자세)" : "후방 경사 (납작 허리)";

  switch (severity) {
    case "mild":
      return `골반이 약간 ${type}되어 있습니다. 골반 스트레칭이 도움됩니다.`;
    case "moderate":
      return `골반 ${type}가 눈에 띕니다. 코어 강화와 골반 교정 운동이 필요합니다.`;
    case "severe":
      return `심한 골반 ${type}입니다. 전문가 상담을 권장합니다.`;
    default:
      return "";
  }
}

function getSpineDescription(severity: Severity, angle: number): string {
  if (severity === "normal") {
    return "척추 곡선이 정상 범위입니다.";
  }

  const type = angle > 0 ? "과도한 흉추 후만 (굽은 등)" : "과도한 요추 전만";

  switch (severity) {
    case "mild":
      return `경미한 ${type}이 관찰됩니다. 척추 스트레칭이 도움됩니다.`;
    case "moderate":
      return `${type}이 눈에 띕니다. 척추 강화 운동을 권장합니다.`;
    case "severe":
      return `심한 ${type}입니다. 전문가 상담을 권장합니다.`;
    default:
      return "";
  }
}

function getKneeHyperextensionDescription(
  severity: Severity,
  angle: number
): string {
  if (severity === "normal" || angle <= 0) {
    return "무릎 정렬이 정상입니다.";
  }

  switch (severity) {
    case "mild":
      return "무릎이 약간 과신전되어 있습니다. 무릎 주변 근육 강화가 도움됩니다.";
    case "moderate":
      return "무릎 과신전이 눈에 띕니다. 하체 근력 운동을 권장합니다.";
    case "severe":
      return "심한 무릎 과신전입니다. 전문가 상담을 권장합니다.";
    default:
      return "";
  }
}
