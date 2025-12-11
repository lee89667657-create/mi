import type { Landmark } from "@/lib/mediapipe/types";
import type {
  PostureAnalysisResult,
  StaticAnalysisData,
  PostureType,
} from "@/types/database";
import { analyzeFrontPosture } from "./front";
import { analyzeSidePosture } from "./side";
import { analyzeBackPosture } from "./back";

export interface AnalysisInput {
  frontLandmarks?: Landmark[];
  sideLandmarks?: Landmark[];
  backLandmarks?: Landmark[];
}

export function analyzeAllPostures(input: AnalysisInput): StaticAnalysisData {
  const frontResults = input.frontLandmarks
    ? analyzeFrontPosture(input.frontLandmarks)
    : [];
  const sideResults = input.sideLandmarks
    ? analyzeSidePosture(input.sideLandmarks)
    : [];
  const backResults = input.backLandmarks
    ? analyzeBackPosture(input.backLandmarks)
    : [];

  const allResults = [...frontResults, ...sideResults, ...backResults];

  // Calculate overall score
  const overallScore =
    allResults.length > 0
      ? Math.round(
          allResults.reduce((sum, r) => sum + r.score, 0) / allResults.length
        )
      : 0;

  // Determine posture types
  const postureTypes = determinePostureTypes(allResults);

  return {
    front: frontResults,
    side: sideResults,
    back: backResults,
    overallScore,
    postureTypes,
    timestamp: new Date().toISOString(),
  };
}

function determinePostureTypes(
  results: PostureAnalysisResult[]
): PostureType[] {
  const types: PostureType[] = [];

  // Map analysis types to posture types
  const typeMapping: Record<string, PostureType> = {
    forward_head: "forward_head",
    rounded_shoulder: "rounded_shoulder",
    anterior_pelvic_tilt: "anterior_pelvic_tilt",
    posterior_pelvic_tilt: "posterior_pelvic_tilt",
    kyphosis: "kyphosis",
    lordosis: "lordosis",
    spine_deviation: "scoliosis",
    knee_alignment: "knee_valgus",
  };

  results.forEach((result) => {
    if (result.severity !== "normal" && typeMapping[result.type]) {
      const postureType = typeMapping[result.type];
      if (!types.includes(postureType)) {
        types.push(postureType);
      }
    }
  });

  // If no issues found, add 'normal'
  if (types.length === 0) {
    types.push("normal");
  }

  return types;
}

export { analyzeFrontPosture } from "./front";
export { analyzeSidePosture } from "./side";
export { analyzeBackPosture } from "./back";
export * from "./utils";
