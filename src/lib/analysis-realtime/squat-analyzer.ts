import type { Landmark } from "@/lib/mediapipe/types";
import { POSE_LANDMARKS } from "@/lib/mediapipe/types";
import { calculateAngle, isLandmarkVisible } from "@/lib/analysis-static/utils";

export interface SquatState {
  phase: "standing" | "descending" | "bottom" | "ascending";
  kneeAngle: number;
  hipAngle: number;
  ankleAngle: number;
  depth: number; // 0-100, 100 = full depth
  isGoodForm: boolean;
  feedback: string[];
}

export interface SquatAnalysisResult {
  repCount: number;
  currentState: SquatState;
  averageDepth: number;
  kneeAlignmentScore: number;
  hipHingeScore: number;
  ankleFlexionScore: number;
  overallScore: number;
  feedback: string[];
}

const SQUAT_THRESHOLDS = {
  STANDING_KNEE_ANGLE: 160, // Nearly straight leg
  BOTTOM_KNEE_ANGLE: 90, // Deep squat position
  MIN_DEPTH_FOR_REP: 70, // Minimum depth percentage to count as rep
  KNEE_FORWARD_MAX: 15, // Max degrees knee can go past toes
  HIP_HINGE_MIN: 45, // Minimum hip hinge angle
};

export class SquatAnalyzer {
  private repCount = 0;
  private previousPhase: SquatState["phase"] = "standing";
  private reachedBottom = false;
  private depthHistory: number[] = [];
  private kneeAlignmentScores: number[] = [];
  private hipHingeScores: number[] = [];
  private ankleFlexionScores: number[] = [];
  private currentFeedback: string[] = [];

  reset() {
    this.repCount = 0;
    this.previousPhase = "standing";
    this.reachedBottom = false;
    this.depthHistory = [];
    this.kneeAlignmentScores = [];
    this.hipHingeScores = [];
    this.ankleFlexionScores = [];
    this.currentFeedback = [];
  }

  analyze(landmarks: Landmark[]): SquatAnalysisResult {
    const currentState = this.analyzeCurrentState(landmarks);

    // Track phase transitions for rep counting
    if (currentState.phase === "bottom") {
      this.reachedBottom = true;
    }

    if (
      this.previousPhase !== "standing" &&
      currentState.phase === "standing" &&
      this.reachedBottom
    ) {
      // Completed a rep
      if (currentState.depth >= SQUAT_THRESHOLDS.MIN_DEPTH_FOR_REP) {
        this.repCount++;
        this.depthHistory.push(currentState.depth);
        this.kneeAlignmentScores.push(this.calculateKneeAlignmentScore(landmarks));
        this.hipHingeScores.push(this.calculateHipHingeScore(landmarks));
        this.ankleFlexionScores.push(this.calculateAnkleFlexionScore(landmarks));
      }
      this.reachedBottom = false;
    }

    this.previousPhase = currentState.phase;

    // Calculate averages
    const averageDepth =
      this.depthHistory.length > 0
        ? this.depthHistory.reduce((a, b) => a + b, 0) / this.depthHistory.length
        : 0;

    const kneeAlignmentScore =
      this.kneeAlignmentScores.length > 0
        ? this.kneeAlignmentScores.reduce((a, b) => a + b, 0) /
          this.kneeAlignmentScores.length
        : 100;

    const hipHingeScore =
      this.hipHingeScores.length > 0
        ? this.hipHingeScores.reduce((a, b) => a + b, 0) /
          this.hipHingeScores.length
        : 100;

    const ankleFlexionScore =
      this.ankleFlexionScores.length > 0
        ? this.ankleFlexionScores.reduce((a, b) => a + b, 0) /
          this.ankleFlexionScores.length
        : 100;

    const overallScore = Math.round(
      (kneeAlignmentScore + hipHingeScore + ankleFlexionScore) / 3
    );

    return {
      repCount: this.repCount,
      currentState,
      averageDepth: Math.round(averageDepth),
      kneeAlignmentScore: Math.round(kneeAlignmentScore),
      hipHingeScore: Math.round(hipHingeScore),
      ankleFlexionScore: Math.round(ankleFlexionScore),
      overallScore,
      feedback: this.currentFeedback,
    };
  }

  private analyzeCurrentState(landmarks: Landmark[]): SquatState {
    this.currentFeedback = [];

    const hip =
      landmarks[POSE_LANDMARKS.LEFT_HIP] || landmarks[POSE_LANDMARKS.RIGHT_HIP];
    const knee =
      landmarks[POSE_LANDMARKS.LEFT_KNEE] || landmarks[POSE_LANDMARKS.RIGHT_KNEE];
    const ankle =
      landmarks[POSE_LANDMARKS.LEFT_ANKLE] ||
      landmarks[POSE_LANDMARKS.RIGHT_ANKLE];
    const shoulder =
      landmarks[POSE_LANDMARKS.LEFT_SHOULDER] ||
      landmarks[POSE_LANDMARKS.RIGHT_SHOULDER];

    // Default state
    let state: SquatState = {
      phase: "standing",
      kneeAngle: 180,
      hipAngle: 180,
      ankleAngle: 90,
      depth: 0,
      isGoodForm: true,
      feedback: [],
    };

    if (
      !isLandmarkVisible(hip) ||
      !isLandmarkVisible(knee) ||
      !isLandmarkVisible(ankle)
    ) {
      this.currentFeedback.push("전신이 카메라에 보이도록 서주세요");
      state.feedback = this.currentFeedback;
      return state;
    }

    // Calculate angles
    const kneeAngle = calculateAngle(hip, knee, ankle);
    const hipAngle = isLandmarkVisible(shoulder)
      ? calculateAngle(shoulder, hip, knee)
      : 180;
    const ankleAngle = calculateAngle(knee, ankle, {
      x: ankle.x,
      y: ankle.y + 0.1,
      z: ankle.z,
    });

    // Calculate depth (0 = standing, 100 = full depth)
    const depth = Math.min(
      100,
      Math.max(
        0,
        ((SQUAT_THRESHOLDS.STANDING_KNEE_ANGLE - kneeAngle) /
          (SQUAT_THRESHOLDS.STANDING_KNEE_ANGLE -
            SQUAT_THRESHOLDS.BOTTOM_KNEE_ANGLE)) *
          100
      )
    );

    // Determine phase
    let phase: SquatState["phase"] = "standing";
    if (kneeAngle > SQUAT_THRESHOLDS.STANDING_KNEE_ANGLE - 10) {
      phase = "standing";
    } else if (kneeAngle <= SQUAT_THRESHOLDS.BOTTOM_KNEE_ANGLE + 10) {
      phase = "bottom";
    } else if (depth > this.getLastDepth()) {
      phase = "descending";
    } else {
      phase = "ascending";
    }

    // Form feedback
    let isGoodForm = true;

    // Check knee tracking
    if (this.isKneesCavingIn(landmarks)) {
      this.currentFeedback.push("무릎이 안쪽으로 모이고 있어요. 발끝 방향으로 밀어주세요.");
      isGoodForm = false;
    }

    // Check depth
    if (phase === "ascending" && depth < SQUAT_THRESHOLDS.MIN_DEPTH_FOR_REP) {
      this.currentFeedback.push("조금 더 깊이 내려가세요.");
    }

    // Check hip hinge
    if (phase !== "standing" && hipAngle > 150) {
      this.currentFeedback.push("엉덩이를 뒤로 더 빼주세요.");
      isGoodForm = false;
    }

    // Check forward lean
    if (isLandmarkVisible(shoulder) && shoulder.x > hip.x + 0.1) {
      this.currentFeedback.push("상체가 너무 앞으로 기울어져 있어요.");
      isGoodForm = false;
    }

    // Positive feedback
    if (isGoodForm && phase === "bottom") {
      this.currentFeedback.push("좋은 자세입니다!");
    }

    state = {
      phase,
      kneeAngle: Math.round(kneeAngle),
      hipAngle: Math.round(hipAngle),
      ankleAngle: Math.round(ankleAngle),
      depth: Math.round(depth),
      isGoodForm,
      feedback: this.currentFeedback,
    };

    return state;
  }

  private getLastDepth(): number {
    return this.depthHistory.length > 0
      ? this.depthHistory[this.depthHistory.length - 1]
      : 0;
  }

  private isKneesCavingIn(landmarks: Landmark[]): boolean {
    const leftKnee = landmarks[POSE_LANDMARKS.LEFT_KNEE];
    const rightKnee = landmarks[POSE_LANDMARKS.RIGHT_KNEE];
    const leftAnkle = landmarks[POSE_LANDMARKS.LEFT_ANKLE];
    const rightAnkle = landmarks[POSE_LANDMARKS.RIGHT_ANKLE];
    const leftHip = landmarks[POSE_LANDMARKS.LEFT_HIP];
    const rightHip = landmarks[POSE_LANDMARKS.RIGHT_HIP];

    if (
      !isLandmarkVisible(leftKnee) ||
      !isLandmarkVisible(rightKnee) ||
      !isLandmarkVisible(leftAnkle) ||
      !isLandmarkVisible(rightAnkle)
    ) {
      return false;
    }

    // Check if knees are inside the line from hip to ankle
    const kneeDistance = Math.abs(leftKnee.x - rightKnee.x);
    const hipDistance = Math.abs(leftHip.x - rightHip.x);
    const ankleDistance = Math.abs(leftAnkle.x - rightAnkle.x);

    return kneeDistance < (hipDistance + ankleDistance) / 2 - 0.05;
  }

  private calculateKneeAlignmentScore(landmarks: Landmark[]): number {
    if (this.isKneesCavingIn(landmarks)) {
      return 60;
    }
    return 100;
  }

  private calculateHipHingeScore(landmarks: Landmark[]): number {
    const hip =
      landmarks[POSE_LANDMARKS.LEFT_HIP] || landmarks[POSE_LANDMARKS.RIGHT_HIP];
    const knee =
      landmarks[POSE_LANDMARKS.LEFT_KNEE] || landmarks[POSE_LANDMARKS.RIGHT_KNEE];
    const shoulder =
      landmarks[POSE_LANDMARKS.LEFT_SHOULDER] ||
      landmarks[POSE_LANDMARKS.RIGHT_SHOULDER];

    if (!isLandmarkVisible(hip) || !isLandmarkVisible(knee)) {
      return 100;
    }

    const hipAngle = isLandmarkVisible(shoulder)
      ? calculateAngle(shoulder, hip, knee)
      : 180;

    if (hipAngle < SQUAT_THRESHOLDS.HIP_HINGE_MIN) {
      return 100;
    }

    return Math.max(60, 100 - (hipAngle - SQUAT_THRESHOLDS.HIP_HINGE_MIN));
  }

  private calculateAnkleFlexionScore(landmarks: Landmark[]): number {
    const knee =
      landmarks[POSE_LANDMARKS.LEFT_KNEE] || landmarks[POSE_LANDMARKS.RIGHT_KNEE];
    const ankle =
      landmarks[POSE_LANDMARKS.LEFT_ANKLE] ||
      landmarks[POSE_LANDMARKS.RIGHT_ANKLE];

    if (!isLandmarkVisible(knee) || !isLandmarkVisible(ankle)) {
      return 100;
    }

    // Check if knee goes too far forward past ankle
    const kneeForward = (knee.x - ankle.x) * 100;

    if (kneeForward > SQUAT_THRESHOLDS.KNEE_FORWARD_MAX) {
      return Math.max(60, 100 - (kneeForward - SQUAT_THRESHOLDS.KNEE_FORWARD_MAX) * 2);
    }

    return 100;
  }
}
